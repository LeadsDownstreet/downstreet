// Downstreet Pro portal: encryption at rest and keyed hashing. Keep this file free of backticks.
//
// Secrets (Worker secrets, never in the code or the repo):
//   DATA_KEY  32 random bytes as 64 hex characters. Encrypts homeowner contact details, job details,
//             contractor phone numbers and queued sign-in emails with AES-256-GCM before they reach D1.
//   HASH_KEY  any long random string. Sign-in codes are stored as HMAC-SHA-256(HASH_KEY, salt + code),
//             so a copy of the database alone can't be used to try all million codes offline.
// Without DATA_KEY new values are stored as plain text (the demo still works); values already
// encrypted stay readable only while the same DATA_KEY is set. Never change DATA_KEY once real data
// is stored, or that data can't be read back.
//
// How it works: secureDB(env) wraps the D1 binding. Every INSERT or UPDATE on a table below has the
// listed columns encrypted on the way in, and every value read back that starts with "enc1:" is
// decrypted on the way out, so the rest of the app keeps reading and writing plain values.
// Encrypted columns can't be searched or sorted in SQL; search them in JS after reading.

export const ENCRYPTED = {
  jobs: ['homeowner_name', 'homeowner_phone', 'homeowner_email', 'address', 'details'],
  quotes: ['name', 'phone', 'email', 'address', 'details'],
  contractors: ['phone'],
  outbox: ['to_email', 'subject', 'body'],
  admin_factors: ['secret'],
  extensions: ['reason'],
  admin_todos: ['text'],
  ratings: ['comment'],
  chat_reports: ['note'],
  messages: ['body']
};
const PREFIX = 'enc1:';
const enc = new TextEncoder(), dec = new TextDecoder();
const hex = buf => Array.from(new Uint8Array(buf)).map(x => x.toString(16).padStart(2, '0')).join('');
function b64(bytes) { let s = ''; for (let i = 0; i < bytes.length; i++) { s += String.fromCharCode(bytes[i]); } return btoa(s); }
function unb64(s) { const bin = atob(s), out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) { out[i] = bin.charCodeAt(i); } return out; }

// ---------- keys (cached per Worker instance) ----------
const keyCache = new Map();
async function cached(name, raw, make) {
  const id = name + ':' + raw;
  if (!keyCache.has(id)) { keyCache.set(id, make()); }
  return keyCache.get(id);
}
function dataKeyOk(env) { return typeof env.DATA_KEY === 'string' && /^[0-9a-fA-F]{64}$/.test(env.DATA_KEY); }
async function dataKey(env) {
  const bytes = new Uint8Array(env.DATA_KEY.match(/../g).map(h => parseInt(h, 16)));
  return cached('aes', env.DATA_KEY, () => crypto.subtle.importKey('raw', bytes, {name: 'AES-GCM'}, false, ['encrypt', 'decrypt']));
}
async function hmacKey(secret) {
  return cached('hmac', secret, () => crypto.subtle.importKey('raw', enc.encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']));
}

// ---------- values ----------
export async function seal(env, v) {
  if (v == null || v === '' || typeof v !== 'string' || !dataKeyOk(env) || v.indexOf(PREFIX) === 0) { return v; }
  const iv = new Uint8Array(12); crypto.getRandomValues(iv);
  const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv: iv}, await dataKey(env), enc.encode(v)));
  const out = new Uint8Array(12 + ct.length); out.set(iv, 0); out.set(ct, 12);
  return PREFIX + b64(out);
}
export async function unseal(env, v) {
  if (typeof v !== 'string' || v.indexOf(PREFIX) !== 0) { return v; }
  if (!dataKeyOk(env)) { return '[locked]'; }
  try {
    const raw = unb64(v.slice(PREFIX.length));
    return dec.decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: raw.slice(0, 12)}, await dataKey(env), raw.slice(12)));
  } catch (e) { return '[locked]'; }
}
async function unsealRow(env, row) {
  if (!row || typeof row !== 'object') { return row; }
  for (const k of Object.keys(row)) { if (typeof row[k] === 'string' && row[k].indexOf(PREFIX) === 0) { row[k] = await unseal(env, row[k]); } }
  return row;
}

// ---------- keyed hashes and safe compares ----------
export async function keyedHash(env, s) {
  if (!env.HASH_KEY) { return hex(await crypto.subtle.digest('SHA-256', enc.encode(s))); }
  return 'h1:' + hex(await crypto.subtle.sign('HMAC', await hmacKey(env.HASH_KEY), enc.encode(s)));
}
// Checks a code against a stored hash, whichever kind it is (so codes made before HASH_KEY was set still work).
export async function hashMatches(env, s, stored) {
  if (typeof stored !== 'string') { return false; }
  const got = stored.indexOf('h1:') === 0 ? await keyedHash(env, s) : hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
  return safeEqual(got, stored);
}
export function safeEqual(a, b) {
  a = String(a); b = String(b);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) { diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); }
  return diff === 0;
}

// ---------- which bound values to encrypt ----------
function splitTop(s) {
  const out = []; let depth = 0, q = false, cur = '';
  for (const ch of s) {
    if (ch === "'") { q = !q; }
    if (!q && ch === '(') { depth++; }
    if (!q && ch === ')') { depth--; }
    if (!q && depth === 0 && ch === ',') { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map(x => x.trim());
}
function countQ(s) { return (s.replace(/'[^']*'/g, '').match(/\?/g) || []).length; }
// Returns the positions of bound parameters that belong to encrypted columns.
export function sealedParams(sql) {
  const s = sql.replace(/\s+/g, ' ').trim();
  let m = s.match(/^INSERT (?:OR \w+ )?INTO (\w+) ?\(([^)]*)\) ?VALUES ?\((.*)\)(?: ON CONFLICT.*)?$/i);
  if (m && ENCRYPTED[m[1].toLowerCase()]) {
    const cols = m[2].split(',').map(x => x.trim().toLowerCase()), vals = splitTop(m[3]), want = ENCRYPTED[m[1].toLowerCase()], pos = [];
    let n = 0;
    vals.forEach((v, i) => { const k = countQ(v); if (k === 1 && v === '?' && want.indexOf(cols[i]) >= 0) { pos.push(n); } n += k; });
    return pos;
  }
  m = s.match(/^UPDATE (\w+) SET (.*?)( WHERE .*)?$/i);
  if (m && ENCRYPTED[m[1].toLowerCase()]) {
    const want = ENCRYPTED[m[1].toLowerCase()], pos = [];
    let n = 0;
    splitTop(m[2]).forEach(item => { const mm = item.match(/^(\w+) ?= ?\?$/); if (mm && want.indexOf(mm[1].toLowerCase()) >= 0) { pos.push(n); } n += countQ(item); });
    return pos;
  }
  return [];
}

// ---------- the D1 wrapper ----------
class Stmt {
  constructor(db, env, sql, args) { this.db = db; this.env = env; this.sql = sql; this.args = args || []; }
  bind(...args) { return new Stmt(this.db, this.env, this.sql, args); }
  async real() {
    const pos = sealedParams(this.sql), args = this.args.slice();
    for (const i of pos) { args[i] = await seal(this.env, args[i]); }
    const st = this.db.prepare(this.sql);
    return args.length ? st.bind(...args) : st;
  }
  async first(col) {
    const st = await this.real();
    if (col) { return unseal(this.env, await st.first(col)); }
    return unsealRow(this.env, await st.first());
  }
  async all() {
    const r = await (await this.real()).all();
    if (r && r.results) { for (const row of r.results) { await unsealRow(this.env, row); } }
    return r;
  }
  async run() { return (await this.real()).run(); }
  async raw(opts) {
    const rows = await (await this.real()).raw(opts);
    for (const row of rows) { for (let i = 0; i < row.length; i++) { row[i] = await unseal(this.env, row[i]); } }
    return rows;
  }
}
export function secureDB(env) {
  const db = env.DB;
  if (!db || db.__secure) { return env; }
  const wrapped = {
    __secure: true,
    prepare: sql => new Stmt(db, env, sql),
    batch: async list => {
      const real = [];
      for (const st of list) { real.push(st instanceof Stmt ? await st.real() : st); }
      const res = await db.batch(real);
      for (const r of res || []) { if (r && r.results) { for (const row of r.results) { await unsealRow(env, row); } } }
      return res;
    },
    exec: sql => db.exec(sql),
    dump: () => db.dump()
  };
  return Object.assign(Object.create(Object.getPrototypeOf(env)), env, {DB: wrapped});
}

// Encrypts values that were stored before DATA_KEY was set. Safe to run more than once.
export async function encryptExisting(env) {
  if (!dataKeyOk(env)) { return 0; }
  let n = 0;
  for (const table of ['jobs', 'quotes', 'contractors']) {
    const cols = ENCRYPTED[table];
    const where = cols.map(c => '(' + c + " IS NOT NULL AND " + c + " <> '' AND " + c + " NOT LIKE 'enc1:%')").join(' OR ');
    const rows = (await env.DB.prepare('SELECT id, ' + cols.join(', ') + ' FROM ' + table + ' WHERE ' + where).all()).results;
    for (const r of rows) {
      await env.DB.prepare('UPDATE ' + table + ' SET ' + cols.map(c => c + ' = ?').join(', ') + ' WHERE id = ?').bind(...cols.map(c => r[c]), r.id).run();
      n++;
    }
  }
  return n;
}
export async function plainCount(env) {
  if (!dataKeyOk(env)) { return 0; }
  const rs = await Promise.all(['jobs', 'quotes', 'contractors'].map(table => {
    const where = ENCRYPTED[table].map(c => '(' + c + " IS NOT NULL AND " + c + " <> '' AND " + c + " NOT LIKE 'enc1:%')").join(' OR ');
    return env.DB.prepare('SELECT COUNT(*) n FROM ' + table + ' WHERE ' + where).first();
  }));
  return rs.reduce((n, r) => n + ((r && r.n) || 0), 0);
}
