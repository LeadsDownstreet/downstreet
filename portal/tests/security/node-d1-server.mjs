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
if (withKeys === 'stripe') {
  // Stripe test mode with a local stand-in for api.stripe.com: checkout sessions are kept in memory and read back as paid.
  env.STRIPE_WEBHOOK_SECRET = 'whsec_test'; env.STRIPE_SECRET_KEY = 'sk_test_local';
  const sessions = new Map(); let n = 0; const realFetch = globalThis.fetch;
  globalThis.fetch = async (u, o) => {
    const url = String(u);
    if (!url.startsWith('https://api.stripe.com/v1/')) { return realFetch(u, o); }
    const path = url.slice('https://api.stripe.com/v1/'.length);
    if (path === 'checkout/sessions' && o.method === 'POST') {
      const f = new URLSearchParams(o.body); const id = 'cs_test_' + (++n);
      const sess = {id, url: 'https://checkout.stripe.com/c/pay/' + id, metadata: {invoice_id: f.get('metadata[invoice_id]')}, amount_total: Number(f.get('line_items[0][price_data][unit_amount]')), currency: f.get('line_items[0][price_data][currency]'), payment_status: 'paid', status: 'complete', mode: f.get('mode')};
      sessions.set(id, sess); return new Response(JSON.stringify(sess), {status: 200});
    }
    const m = path.match(/^checkout\/sessions\/(cs_[A-Za-z0-9_]+)$/);
    if (m && sessions.has(m[1])) { return new Response(JSON.stringify(sessions.get(m[1])), {status: 200}); }
    return new Response(JSON.stringify({error: {message: 'No such session'}}), {status: 404});
  };
}
const worker = (await import(srcDir + '/index.js')).default;
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const r = new Request('http://127.0.0.1:' + port + req.url, {method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body, redirect: 'manual'});
  TRIPS = 0; const t0 = performance.now(); const out = await worker.fetch(r, env);
  const h = {}; out.headers.forEach((v, k) => { h[k] = v; }); h['x-d1-trips'] = String(TRIPS); h['x-ms'] = (performance.now() - t0).toFixed(1);
  res.writeHead(out.status, h); res.end(Buffer.from(await out.arrayBuffer()));
}).listen(Number(port), '127.0.0.1', () => console.log('up', port));
