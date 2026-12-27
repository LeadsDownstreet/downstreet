// Downstreet Pro portal, part 4: phone app. Home screen install (manifest, icons, offline page),
// big job cards and one-tap Accept. Keep this file free of backticks.
import {esc, redirect, logEvent, today} from './worker.js';

const BLUE = '#3B8CFF', INK = '#1E2226';

const PW = {
  en: {accept: 'Accept job', accepted: 'Accepted', acceptedOn: 'You accepted this job. Call the homeowner soon.', call: 'Call {name}', update: 'Update', view: 'Open',
    a2hsH: 'Put Downstreet Pro on your home screen', a2hsP: 'It opens like an app. On iPhone: tap Share in Safari, then Add to Home Screen. On Android: tap the ⋮ menu in Chrome, then Install app or Add to Home screen.',
    offH: 'You’re offline', offP: 'Downstreet Pro needs a connection to load your jobs. Check your signal and try again.', retry: 'Try again'},
  es: {accept: 'Aceptar trabajo', accepted: 'Aceptado', acceptedOn: 'Usted aceptó este trabajo. Llame pronto al cliente.', call: 'Llamar a {name}', update: 'Actualizar', view: 'Abrir',
    a2hsH: 'Ponga Downstreet Pro en su pantalla de inicio', a2hsP: 'Se abre como una app. En iPhone: toque Compartir en Safari y luego Agregar a inicio. En Android: toque el menú ⋮ de Chrome y luego Instalar app o Agregar a pantalla principal.',
    offH: 'No tiene conexión', offP: 'Downstreet Pro necesita conexión para cargar sus trabajos. Revise su señal e intente de nuevo.', retry: 'Intentar de nuevo'}
};

// Extra styles: bigger touch targets on phones, and the install hint only on phones outside the installed app.
export const PHONE_CSS = '.jobacts{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.a2hs{display:none}' +
  '@media (max-width:640px){header{padding:10px 14px;gap:6px}header nav{width:100%;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 -4px}header nav::-webkit-scrollbar{display:none}header nav a,header nav button{min-height:44px;display:inline-flex;align-items:center;white-space:nowrap;flex:none}' +
  'main{padding:20px 14px 56px;gap:18px}.card{padding:16px;border-radius:16px}h1{font-size:30px}.lede{font-size:16px}.kpis{grid-template-columns:1fr 1fr;gap:10px}.kpi{padding:12px}.kpi b{font-size:24px;word-break:break-word}' +
  '.btn.sm{min-height:44px;padding:8px 14px;font-size:15px}.due-row .btn,.due-row>div{width:100%}.due-row .btn{min-height:50px;font-size:17px}.big{font-size:36px}' +
  'main form .btn:not(.sm){width:100%}main input:not([type=radio]):not([type=checkbox]),main select,main textarea{width:100%;font-size:16px}.radios label{flex:1 1 140px;min-height:48px}' +
  '.stack-sm thead{display:none}.stack-sm,.stack-sm tbody,.stack-sm tr{display:block}.stack-sm tr{border-top:1px solid var(--line);padding:10px 0}.stack-sm td{display:inline-block;border:0;padding:2px 10px 2px 0}.stack-sm td.r{text-align:left}' +
  '.job{padding:18px}.job h2{font-size:22px!important}.jobacts .btn{flex:1 1 140px;min-height:52px;font-size:17px}.a2hs{display:flex}}' +
  '@media (display-mode:standalone){.a2hs{display:none!important}}';

export const HEAD_TAGS = '<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="' + BLUE + '">' +
  '<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon-180.png">' +
  '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="DS Pro">';
export const SW_REGISTER = '<script>if("serviceWorker" in navigator){navigator.serviceWorker.register("/sw.js").catch(function(){});}</script>';

// ---------- icons, drawn in code so there's no image file to keep ----------
// A white door on Downstreet blue, kept inside the middle 60% so phones can crop it to any shape.
function doorPixel(x, y, n) {
  const u = x / n, v = y / n;
  const inDoor = u >= 0.34 && u <= 0.66 && v >= 0.22 && v <= 0.78;
  const knob = Math.pow(u - 0.585, 2) + Math.pow(v - 0.52, 2) < Math.pow(0.028, 2);
  const step = u >= 0.28 && u <= 0.72 && v > 0.78 && v <= 0.81;
  if (knob) { return [59, 140, 255]; }
  if (inDoor || step) { return [255, 255, 255]; }
  return [59, 140, 255];
}
const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) { c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; } t.push(c >>> 0); } return t; })();
function crc32(bytes) { let c = 0xFFFFFFFF; for (let i = 0; i < bytes.length; i++) { c = CRC[(c ^ bytes[i]) & 255] ^ (c >>> 8); } return (c ^ 0xFFFFFFFF) >>> 0; }
function u32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
function chunk(type, data) {
  const tb = Array.from(type).map(ch => ch.charCodeAt(0)), body = new Uint8Array(tb.length + data.length);
  body.set(tb, 0); body.set(data, tb.length);
  const out = new Uint8Array(12 + data.length);
  out.set(u32(data.length), 0); out.set(body, 4); out.set(u32(crc32(body)), 8 + data.length);
  return out;
}
async function zlib(raw) {
  const cs = new CompressionStream('deflate'), w = cs.writable.getWriter();
  w.write(raw); w.close();
  return new Uint8Array(await new Response(cs.readable).arrayBuffer());
}
const PNG_CACHE = {};
async function iconPng(n) {
  if (PNG_CACHE[n]) { return PNG_CACHE[n]; }
  const raw = new Uint8Array(n * (n * 3 + 1));
  for (let y = 0; y < n; y++) {
    raw[y * (n * 3 + 1)] = 0;
    for (let x = 0; x < n; x++) { const px = doorPixel(x + 0.5, y + 0.5, n), o = y * (n * 3 + 1) + 1 + x * 3; raw[o] = px[0]; raw[o + 1] = px[1]; raw[o + 2] = px[2]; }
  }
  const ihdr = new Uint8Array([].concat(u32(n), u32(n), [8, 2, 0, 0, 0]));
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', await zlib(raw)), chunk('IEND', new Uint8Array(0))];
  const total = parts.reduce((a, p) => a + p.length, 0), png = new Uint8Array(total);
  let off = 0; parts.forEach(p => { png.set(p, off); off += p.length; });
  PNG_CACHE[n] = png;
  return png;
}
const ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="' + BLUE + '"/><rect x="34" y="22" width="32" height="56" fill="#fff"/><rect x="28" y="78" width="44" height="3" fill="#fff"/><circle cx="58.5" cy="52" r="2.8" fill="' + BLUE + '"/></svg>';

const MANIFEST = JSON.stringify({
  name: 'Downstreet Pro', short_name: 'DS Pro', description: 'Your Downstreet jobs and invoices.',
  start_url: '/jobs?source=app', scope: '/', display: 'standalone', background_color: '#F5F3EE', theme_color: BLUE,
  icons: [
    {src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any'},
    {src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any'},
    {src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'},
    {src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any'}
  ]
});

// The service worker keeps only the offline page and the icons. Job pages are never stored on the phone.
const SW = [
  "const C = 'ds-pro-v1', KEEP = ['/offline', '/icon-192.png', '/icon.svg'];",
  "self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(KEEP)).then(() => self.skipWaiting())); });",
  "self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });",
  "self.addEventListener('fetch', e => {",
  "  if (e.request.mode !== 'navigate') { return; }",
  "  e.respondWith(fetch(e.request).catch(() => caches.match('/offline')));",
  "});"
].join('\n');

function offlinePage(lang) {
  const w = PW[lang] || PW.en;
  return '<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Downstreet Pro</title><meta name="theme-color" content="' + BLUE + '">' +
    '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F5F3EE;color:' + INK + ';font-family:system-ui,sans-serif;padding:24px;text-align:center}' +
    'div{max-width:420px;display:flex;flex-direction:column;gap:14px;align-items:center}h1{margin:0;font-size:28px}a{background:' + BLUE + ';color:' + INK + ';padding:14px 22px;border-radius:12px;font-weight:700;text-decoration:none}</style></head>' +
    '<body><div>' + ICON_SVG.replace('<svg ', '<svg width="72" height="72" ') + '<h1>' + w.offH + '</h1><p>' + w.offP + '</p><a href="/jobs">' + w.retry + '</a></div></body></html>';
}

// Public files the phone asks for before anyone signs in.
export async function phonePublic(req, p) {
  const cache = {'Cache-Control': 'public, max-age=86400'};
  if (p === '/manifest.webmanifest') { return new Response(MANIFEST, {headers: Object.assign({'Content-Type': 'application/manifest+json'}, cache)}); }
  if (p === '/sw.js') { return new Response(SW, {headers: {'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache', 'Service-Worker-Allowed': '/'}}); }
  if (p === '/icon.svg') { return new Response(ICON_SVG, {headers: Object.assign({'Content-Type': 'image/svg+xml'}, cache)}); }
  const m = p.match(/^\/icon-(180|192|512)\.png$/);
  if (m) { return new Response(await iconPng(Number(m[1])), {headers: Object.assign({'Content-Type': 'image/png'}, cache)}); }
  if (p === '/offline') {
    const lang = /(?:^|;\s*)ds_l=es/.test(req.headers.get('Cookie') || '') ? 'es' : 'en';
    return new Response(offlinePage(lang), {headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache'}});
  }
  return null;
}

// The install hint on My jobs. It shows only on phones, and not inside the installed app.
export function installHint(lang) {
  const w = PW[lang] || PW.en;
  return '<div class="card a2hs" style="flex-direction:column;gap:6px"><b>' + w.a2hsH + '</b><span class="muted">' + w.a2hsP + '</span></div>';
}

// The buttons on a job card. A new job gets a big Accept button; an accepted one gets a big Call button.
export function jobActions(j, lang, csrfToken, showContact) {
  const w = PW[lang] || PW.en, open = ['New', 'Booked', 'Quoted'].indexOf(j.status) >= 0;
  let b = '<div class="jobacts">';
  if (j.status === 'New' && !j.accepted_at) {
    b += '<form method="post" action="/jobs/' + j.id + '/accept" class="inline" style="flex:1 1 140px;display:flex"><input type="hidden" name="csrf" value="' + esc(csrfToken) + '"><button class="btn" style="flex:1">' + w.accept + '</button></form>';
  } else if (showContact && j.homeowner_phone) {
    b += '<a class="btn" href="tel:' + esc(String(j.homeowner_phone).replace(/[^0-9+]/g, '')) + '">' + esc(w.call.replace('{name}', (j.homeowner_name || '').split(' ')[0] || '')) + '</a>';
  }
  b += '<a class="btn ghost" href="/jobs/' + j.id + '">' + (open ? w.update : w.view) + '</a></div>';
  return b;
}
export function acceptedChip(j, lang) {
  return j.status === 'New' && j.accepted_at ? '<span class="chip Won">' + (PW[lang] || PW.en).accepted + '</span>' : '';
}

// Signed-in routes: one-tap Accept.
export async function phoneRoute(ctx, p, M, form) {
  const m = p.match(/^\/jobs\/(\d+)\/accept$/);
  if (!m || M !== 'POST' || !ctx.me) { return null; }
  const id = Number(m[1]), env = ctx.env;
  const r = await env.DB.prepare("UPDATE jobs SET accepted_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND contractor_id = ? AND status = 'New' AND accepted_at IS NULL").bind(today(), id, ctx.me.id).run();
  if (r.meta.changes) { await logEvent(env, {contractor_id: ctx.me.id, job_id: id, actor: ctx.me.email, kind: 'job_accepted'}); }
  return redirect('/jobs?m=accepted#job-' + id);
}
export function acceptedFlash(lang) { return (PW[lang] || PW.en).acceptedOn; }
