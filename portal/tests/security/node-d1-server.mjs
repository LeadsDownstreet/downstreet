import http from 'node:http';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
const [,, srcDir, dbFile, port, withKeys] = process.argv;
const db = new DatabaseSync(dbFile);
const norm = a => a.map(v => v === undefined ? null : (typeof v === 'boolean' ? (v ? 1 : 0) : v));
const plain = r => r ? Object.assign({}, r) : null;
const LAT = Number(process.env.D1_LATENCY_MS || 0); let TRIPS = 0;
const trip = async (q) => { TRIPS++; if (process.env.D1_LOG) { console.log('SQL', String(q).slice(0, 110)); } if (LAT) { await new Promise(r => setTimeout(r, LAT)); } };
class St { constructor(sql, args) { this.sql = sql; this.args = args || []; }
  bind(...a) { return new St(this.sql, a); }
  async first(col) { await trip(this.sql); const r = plain(db.prepare(this.sql).get(...norm(this.args))); return col ? (r ? r[col] : null) : r; }
  async all() { await trip(this.sql); return {results: db.prepare(this.sql).all(...norm(this.args)).map(plain), meta: {}}; }
  async run() { await trip(this.sql); const r = db.prepare(this.sql).run(...norm(this.args)); return {meta: {last_row_id: Number(r.lastInsertRowid), changes: r.changes}}; }
  async raw() { await trip(); return db.prepare(this.sql).all(...norm(this.args)).map(r => Object.values(r)); } }
const DB = {prepare: s => new St(s), batch: async l => { await trip('BATCH ' + l.length); db.exec('BEGIN'); try { const o = []; for (const s of l) { const p = db.prepare(s.sql), a = norm(s.args); if (/^\s*(SELECT|WITH)/i.test(s.sql)) { o.push({results: p.all(...a).map(plain), meta: {}}); } else { const r = p.run(...a); o.push({results: [], meta: {last_row_id: Number(r.lastInsertRowid), changes: r.changes}}); } } db.exec('COMMIT'); return o; } catch (e) { db.exec('ROLLBACK'); throw e; } }, exec: async s => db.exec(s)};
const env = {DB, DEMO_MODE: '1', SITE_URL: 'https://downstreetleads.com/pro/'};
if (process.env.ADMIN_SITE) { env.ADMIN_SITE = '1'; env.PRO_URL = 'https://pro.example'; }
if (process.env.PRO_ONLY) { env.PRO_ONLY = '1'; }
if (withKeys === '1') { env.DATA_KEY = 'ab'.repeat(32); env.HASH_KEY = 'test-hash-key-0123456789'; }
if (withKeys === 'stripe') { env.STRIPE_WEBHOOK_SECRET = 'whsec_test'; }
const worker = (await import(srcDir + '/index.js')).default;
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const r = new Request('http://127.0.0.1:' + port + req.url, {method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body, redirect: 'manual'});
  TRIPS = 0; const t0 = performance.now(); const out = await worker.fetch(r, env);
  const h = {}; out.headers.forEach((v, k) => { h[k] = v; }); h['x-d1-trips'] = String(TRIPS); h['x-ms'] = (performance.now() - t0).toFixed(1);
  res.writeHead(out.status, h); res.end(Buffer.from(await out.arrayBuffer()));
}).listen(Number(port), '127.0.0.1', () => console.log('up', port));
