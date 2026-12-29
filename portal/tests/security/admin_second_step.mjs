import {DatabaseSync} from 'node:sqlite';
import crypto from 'node:crypto';
const [,, B, DBF] = process.argv;
const db = new DatabaseSync(DBF);
const fails = []; const check = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) fails.push(n); };
const UA = 'Mozilla/5.0 (iPhone) Test';
async function req(method, path, {cookie, form, ua} = {}) {
  const h = {Origin: B, 'User-Agent': ua || UA}; if (cookie) h.Cookie = 'ds_s=' + cookie;
  let body; if (form) { body = new URLSearchParams(form).toString(); h['Content-Type'] = 'application/x-www-form-urlencoded'; }
  const r = await fetch(B + path, {method, headers: h, body, redirect: 'manual'});
  return {status: r.status, loc: r.headers.get('location') || '', cookie: ((r.headers.get('set-cookie') || '').match(/ds_s=([a-f0-9]{64})/) || [])[1], text: await r.text()};
}
const csrf = t => (t.match(/name="csrf" value="([a-f0-9]+)"/) || [])[1];
async function demoAdmin() {
  let r = await req('POST', '/signin', {form: {email: 'demo-admin@example.com'}});
  const code = r.text.match(/your code is <b>(\d{6})<\/b>/)[1];
  r = await req('POST', '/signin/verify', {form: {email: 'demo-admin@example.com', code}});
  return r.cookie;
}
db.prepare("INSERT INTO contractors (email, name, is_admin) VALUES ('boss@downstreet.test', 'Boss', 1)").run();
const bossId = Number(db.prepare("SELECT id FROM contractors WHERE email='boss@downstreet.test'").get().id);
const demo = await demoAdmin();
check('demo admin still opens Admin with no second step', (await req('GET', '/admin', {cookie: demo})).status === 200);
async function bossSession(ua) {
  const page = await req('GET', '/admin/contractors/' + bossId, {cookie: demo});
  const r = await req('POST', '/admin/contractors/' + bossId + '/link', {cookie: demo, form: {csrf: csrf(page.text)}});
  const tok = r.text.match(/\/link\/([a-f0-9]{48})/)[1];
  const s = await req('POST', '/link/' + tok, {form: {go: '1'}, ua});
  if (s.cookie) { return s.cookie; }
  // The admin site turns sign-in links off, so start the session the way a verified email code would.
  const t = crypto.randomBytes(32).toString('hex'), h = x => crypto.createHash('sha256').update(x).digest('hex'), n = Math.floor(Date.now() / 1000);
  db.prepare('INSERT INTO sessions (token_hash, contractor_id, csrf, expires_at, created_at, ua_hash) VALUES (?, ?, ?, ?, ?, ?)').run(h(t), bossId, crypto.randomBytes(16).toString('hex'), n + 43200, n, h((ua || UA).slice(0, 300)));
  return t;
}
// first sign-in: must set up before Admin
let boss = await bossSession();
let r = await req('GET', '/admin', {cookie: boss});
check('real admin without a second step is sent to set one up', r.status === 303 && r.loc.includes('/admin/2fa/setup'));
r = await req('GET', '/admin/quotes', {cookie: boss});
check('no admin page opens before setup', r.status === 303);
r = await req('GET', '/jobs', {cookie: boss});
check('no other page opens before setup either', r.status === 303 || r.status === 404);
// authenticator app
let setup = await req('GET', '/admin/2fa/setup', {cookie: boss});
r = await req('POST', '/admin/2fa/add-app', {cookie: boss, form: {csrf: csrf(setup.text)}});
const secret = r.text.match(/secret=([A-Z2-7]+)/)[1];
const row = db.prepare("SELECT secret FROM admin_factors WHERE kind='totp'").get();
check('app secret stored encrypted', String(row.secret).startsWith('enc1:'));
function totp(sec, step) {
  const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = 0, v = 0; const out = [];
  for (const ch of sec) { v = (v << 5) | B32.indexOf(ch); bits += 5; if (bits >= 8) { out.push((v >>> (bits - 8)) & 255); bits -= 8; } }
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', Buffer.from(out)).update(msg).digest(); const o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1000000).padStart(6, '0');
}
const step = Math.floor(Date.now() / 30000);
r = await req('POST', '/admin/2fa/confirm-app', {cookie: boss, form: {csrf: csrf(setup.text), code: totp(secret, step - 1)}});
const recs = (r.text.match(/class="code">([^<]+(?:<br>[^<]+)*)<\/p>/) || [, ''])[1].split('<br>');
check('app turned on and 8 recovery codes shown once', r.text.includes('Authenticator app turned on') && recs.length === 8);
check('recovery codes stored only as hashes', db.prepare("SELECT secret FROM admin_factors WHERE kind='recovery'").all().every(x => String(x.secret).startsWith('enc1:') && !recs.some(c => String(x.secret).includes(c))));
check('Admin opens after setup', (await req('GET', '/admin', {cookie: boss})).status === 200);
const alert = db.prepare("SELECT COUNT(*) n FROM events WHERE contractor_id = ? AND kind = 'admin_signed_in'").get(bossId).n;
check('admin sign-in logged', alert >= 1);
// next sign-in: wrong codes end the session after 5
boss = await bossSession();
r = await req('GET', '/admin', {cookie: boss});
check('next sign-in asks for the second step', r.status === 303 && r.loc.startsWith('/admin/2fa'));
let page = await req('GET', '/admin/2fa', {cookie: boss});
let ended = false;
for (let k = 0; k < 6; k++) { r = await req('POST', '/admin/2fa/code', {cookie: boss, form: {csrf: csrf(page.text) || 'x', code: '000000'}}); if (r.status === 303 && r.loc.includes('/signin')) { ended = true; break; } }
check('5 wrong codes end the session', ended && (await req('GET', '/admin', {cookie: boss})).loc.includes('/signin'));
// right code works once
boss = await bossSession();
page = await req('GET', '/admin/2fa', {cookie: boss});
const good = totp(secret, step + 0 > 0 ? Math.floor(Date.now() / 30000) : 0);
r = await req('POST', '/admin/2fa/code', {cookie: boss, form: {csrf: csrf(page.text), code: good}});
check('right app code lets the admin in', r.status === 303 && r.loc === '/admin');
let boss2 = await bossSession();
page = await req('GET', '/admin/2fa', {cookie: boss2});
r = await req('POST', '/admin/2fa/code', {cookie: boss2, form: {csrf: csrf(page.text), code: good}});
check('the same app code can\u2019t be used twice', !(r.status === 303 && r.loc === '/admin'));
// passkey
const rpId = new URL(B).hostname;
const kp = await crypto.webcrypto.subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, true, ['sign', 'verify']);
const jwk = await crypto.webcrypto.subtle.exportKey('jwk', kp.publicKey);
const b64u = b => Buffer.from(b).toString('base64url');
function enc(v) {
  const head = (mt, n) => n < 24 ? [mt << 5 | n] : n < 256 ? [mt << 5 | 24, n] : [mt << 5 | 25, n >> 8, n & 255];
  if (typeof v === 'number') { return Buffer.from(v >= 0 ? head(0, v) : head(1, -1 - v)); }
  if (typeof v === 'string') { const b = Buffer.from(v); return Buffer.concat([Buffer.from(head(3, b.length)), b]); }
  if (v instanceof Uint8Array) { return Buffer.concat([Buffer.from(head(2, v.length)), Buffer.from(v)]); }
  if (v instanceof Map) { return Buffer.concat([Buffer.from(head(5, v.size)), ...[...v].flatMap(([k, x]) => [enc(k), enc(x)])]); }
}
const credId = crypto.randomBytes(16);
const rpHash = crypto.createHash('sha256').update(rpId).digest();
const cose = enc(new Map([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(jwk.x, 'base64url')], [-3, Buffer.from(jwk.y, 'base64url')]]));
setup = await req('GET', '/admin/2fa/setup', {cookie: boss});
check('admin can manage checks right after the second step', setup.status === 200 && setup.text.includes('data-mode="create"'));
const optsC = JSON.parse(setup.text.match(/data-pk="([^"]+)" data-mode="create"/)[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'"));
const authDataC = Buffer.concat([rpHash, Buffer.from([0x45, 0, 0, 0, 0]), Buffer.alloc(16), Buffer.from([0, credId.length]), credId, cose]);
const clientC = Buffer.from(JSON.stringify({type: 'webauthn.create', challenge: optsC.challenge, origin: B}));
const att = enc(new Map([['fmt', 'none'], ['attStmt', new Map()], ['authData', new Uint8Array(authDataC)]]));
r = await req('POST', '/admin/2fa/add-passkey', {cookie: boss, form: {csrf: csrf(setup.text), label: 'Test phone', out: JSON.stringify({id: b64u(credId), clientDataJSON: b64u(clientC), attestationObject: b64u(att)})}});
check('passkey added', r.text.includes('Passkey added'));
async function assertion(challenge, count, origin) {
  const authData = Buffer.concat([rpHash, Buffer.from([0x05, 0, 0, 0, count])]);
  const client = Buffer.from(JSON.stringify({type: 'webauthn.get', challenge, origin: origin || B}));
  const raw = Buffer.from(await crypto.webcrypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, kp.privateKey, Buffer.concat([authData, crypto.createHash('sha256').update(client).digest()])));
  const der = crypto.createPublicKey ? null : null;
  const toDer = x => { let v = x; while (v.length > 1 && v[0] === 0 && !(v[1] & 0x80)) v = v.slice(1); if (v[0] & 0x80) v = Buffer.concat([Buffer.from([0]), v]); return Buffer.concat([Buffer.from([2, v.length]), v]); };
  const seq = Buffer.concat([toDer(raw.slice(0, 32)), toDer(raw.slice(32))]);
  return JSON.stringify({id: b64u(credId), clientDataJSON: b64u(client), authenticatorData: b64u(authData), signature: b64u(Buffer.concat([Buffer.from([0x30, seq.length]), seq]))});
}
boss = await bossSession();
page = await req('GET', '/admin/2fa', {cookie: boss});
let opts = JSON.parse(page.text.match(/data-pk="([^"]+)" data-mode="get"/)[1].replace(/&quot;/g, '"'));
const out1 = await assertion(opts.challenge, 1);
r = await req('POST', '/admin/2fa/passkey', {cookie: boss, form: {csrf: csrf(page.text), out: out1, back: '/admin/quotes'}});
check('passkey lets the admin in', r.status === 303 && r.loc === '/admin/quotes');
boss2 = await bossSession();
page = await req('GET', '/admin/2fa', {cookie: boss2});
r = await req('POST', '/admin/2fa/passkey', {cookie: boss2, form: {csrf: csrf(page.text), out: out1}});
check('a recorded passkey answer can\u2019t be replayed', !(r.status === 303 && r.loc.startsWith('/admin') && !r.loc.startsWith('/admin/2fa')));
page = await req('GET', '/admin/2fa', {cookie: boss2});
opts = JSON.parse(page.text.match(/data-pk="([^"]+)" data-mode="get"/)[1].replace(/&quot;/g, '"'));
r = await req('POST', '/admin/2fa/passkey', {cookie: boss2, form: {csrf: csrf(page.text), out: await assertion(opts.challenge, 2, 'https://downstreet-portal.evil.example')}});
check('a passkey answer made for a fake site is refused', !(r.status === 303 && r.loc === '/admin'));
// device binding
r = await req('GET', '/admin', {cookie: boss, ua: 'Mozilla/5.0 (Windows) Thief'});
check('admin session refused in another browser', r.status === 303 && r.loc.includes('/signin'));
check('and ended for good', (await req('GET', '/admin', {cookie: boss})).loc.includes('/signin'));
// recovery code works once
boss = await bossSession();
page = await req('GET', '/admin/2fa', {cookie: boss});
r = await req('POST', '/admin/2fa/recovery', {cookie: boss, form: {csrf: csrf(page.text), code: recs[0].toLowerCase()}});
check('recovery code works', r.status === 303 && r.loc === '/admin/2fa/setup');
boss2 = await bossSession();
page = await req('GET', '/admin/2fa', {cookie: boss2});
r = await req('POST', '/admin/2fa/recovery', {cookie: boss2, form: {csrf: csrf(page.text), code: recs[0]}});
check('same recovery code refused the second time', !(r.status === 303 && r.loc === '/admin/2fa/setup'));
// fresh check before sensitive actions
db.prepare('UPDATE sessions SET mfa_at = ? WHERE contractor_id = ?').run(Math.floor(Date.now() / 1000) - 700, bossId);
page = await req('GET', '/admin/sync', {cookie: boss});
r = await req('POST', '/admin/sync/key', {cookie: boss, form: {csrf: csrf(page.text)}});
check('sync key needs a fresh second step after 10 minutes', r.status === 303 && r.loc.includes('/admin/2fa?fresh=1'));
r = await req('GET', '/admin/2fa/setup', {cookie: boss});
check('changing sign-in checks needs a fresh second step too', r.status === 303 && r.loc.includes('fresh=1'));
// reading a homeowner chat needs a fresh second step
const chatJob = Number(db.prepare("SELECT id FROM jobs WHERE lead_id='DEMO-4002'").get().id);
db.prepare('UPDATE sessions SET mfa_at = ? WHERE contractor_id = ?').run(Math.floor(Date.now() / 1000) - 700, bossId);
r = await req('GET', '/admin/chats/' + chatJob, {cookie: boss});
check('reading a chat asks for a fresh second step after 10 minutes', r.status === 303 && r.loc.includes('/admin/2fa?fresh=1'));
check('and the read is not logged before that', db.prepare("SELECT COUNT(*) n FROM events WHERE kind='chat_read' AND actor='boss@downstreet.test'").get().n === 0);
db.prepare('UPDATE sessions SET mfa_at = ? WHERE contractor_id = ?').run(Math.floor(Date.now() / 1000) - 30, bossId);
r = await req('GET', '/admin/chats/' + chatJob, {cookie: boss});
check('with a fresh check the chat opens and the read is logged', r.status === 200 && db.prepare("SELECT COUNT(*) n FROM events WHERE kind='chat_read' AND actor='boss@downstreet.test'").get().n === 1);
// hour lockout
for (let k = 0; k < 3; k++) {
  const s = await bossSession(); const pg = await req('GET', '/admin/2fa', {cookie: s});
  for (let j = 0; j < 5; j++) { await req('POST', '/admin/2fa/code', {cookie: s, form: {csrf: csrf(pg.text) || 'x', code: '111111'}}); }
}
const s9 = await bossSession();
r = await req('GET', '/admin/2fa', {cookie: s9});
check('10 wrong tries in an hour lock admin sign-in', r.status === 429);
// contractors unaffected (not on the admin site, which has no pro pages)
const adminSite = (await req('GET', '/jobs')).status === 404;
if (!adminSite) {
let p = await req('POST', '/signin', {form: {email: 'demo-pro@example.com'}});
p = await req('POST', '/signin/verify', {form: {email: 'demo-pro@example.com', code: p.text.match(/your code is <b>(\d{6})<\/b>/)[1]}});
check('pros sign in with just the code', (await req('GET', '/jobs', {cookie: p.cookie})).status === 200);
check('pros can\u2019t open the admin setup', (await req('GET', '/admin/2fa/setup', {cookie: p.cookie})).status === 404);
} else {
  const t = await bossSession(); const pg = await req('GET', '/admin/contractors', {cookie: t});
  check('admin site: no admin page without the second step', pg.status === 303 && pg.loc.startsWith('/admin/2fa'));
}
console.log('\n' + fails.length + ' failures');
