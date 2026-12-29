// Downstreet Pro portal: contractor sign-in, job listings and invoice payment.
// Cloudflare Worker + D1. No build step. Keep this file free of backticks.
//
// Bindings: DB (D1).
// Vars: DEMO_MODE ('1' shows sign-in codes on screen for @example.com accounts),
//       MAILER_URL (Apps Script mailer web app),
//       MAIL_FROM (only with Resend), SITE_URL (the public Pro site).
// Secrets (optional): STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, RESEND_API_KEY,
//       DATA_KEY and HASH_KEY (encryption at rest and keyed code hashes, see secure.js).

import {hubRoute, syncRoute, profileBanner, giveJobsPanel} from './hub.js';
import {mfaRoute} from './admin2fa.js';
import {secureDB, keyedHash, hashMatches, safeEqual, encryptExisting, plainCount} from './secure.js';
import {dueNotice, dueWhen, invChip, duesRoute, newDueDate} from './dues.js';
import {extRoute, extensionBox, adminAlerts} from './extensions.js';
import {ratingLine} from './ratings.js';
import {todoRoute, todoState, todoOverlay, todoButton, showTodo} from './todo.js';
import {feeCalc} from './calc.js';
import {homeRoute, chatRoute, msgCounts, chatLink, setHomeowner} from './chat.js';
import {PHONE_CSS, HEAD_TAGS, SW_REGISTER, phonePublic, phoneRoute, installHint, jobActions, acceptedChip, acceptedFlash} from './phone.js';

const FEE_CAP = 1000000; // $10,000 in cents
const CODE_MIN = 10, SESSION_DAYS = 30, ADMIN_SESSION_HOURS = 12, LINK_DAYS = 7;
const STATUSES = ['New', 'Booked', 'Quoted', 'Won', 'Lost', 'Bad lead'];
const BAD_REASONS = ['Wrong number', 'Duplicate', 'Outside my area', 'Not my trade', 'Not a real job'];
const enc = new TextEncoder();

// ---------- helpers ----------
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const hex = buf => Array.from(new Uint8Array(buf)).map(x => x.toString(16).padStart(2, '0')).join('');
async function sha(s) { return hex(await crypto.subtle.digest('SHA-256', enc.encode(s))); }
function rand(n) { const a = new Uint8Array(n || 32); crypto.getRandomValues(a); return hex(a); }
function code6() { const a = new Uint32Array(1); do { crypto.getRandomValues(a); } while (a[0] >= 4294000000); return String(a[0] % 1000000).padStart(6, '0'); } // no modulo bias
function now() { return Math.floor(Date.now() / 1000); }
function fee(c) { c = Math.max(0, Math.round(Number(c) || 0)); return Math.round(0.2 * Math.min(c, FEE_CAP) + 0.1 * Math.max(c - FEE_CAP, 0)); }
function cents(v) { const n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.]/g, '')); return isFinite(n) && n > 0 ? Math.round(n * 100) : 0; }
function money(c) { c = Number(c) || 0; return '$' + (c / 100).toLocaleString('en-US', {minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2}); }
function today() { return new Date().toLocaleDateString('en-CA', {timeZone: 'America/Chicago'}); }
function addDays(iso, n) { const d = new Date(iso + 'T12:00:00Z'); if (isNaN(d)) { return ''; } d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function isDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(new Date(s + 'T12:00:00Z')); }
function fmtDate(iso, lang) { if (!iso) { return ''; } const d = new Date(String(iso).slice(0, 10) + 'T12:00:00Z'); if (isNaN(d)) { return esc(iso); } return d.toLocaleDateString(lang === 'es' ? 'es-US' : 'en-US', {month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'}); }
function invNo(id) { return 'INV-' + (1000 + Number(id)); }
// Emails over 254 characters are refused, not cut short, and only plain ASCII is allowed, so a lookalike
// letter (like the Kelvin sign that lowercases to k) can never match someone else's account.
function normEmail(e) { e = String(e || '').trim(); return e.length > 254 || /[^\x21-\x7e]/.test(e) ? '' : e.toLowerCase(); }
function validEmail(e) { return typeof e === 'string' && e.length <= 254 && /^[\x21-\x3f\x41-\x7e]+@[\x21-\x2d\x2f-\x3f\x41-\x7e]+(\.[\x21-\x2d\x2f-\x3f\x41-\x7e]+)+$/.test(e); }
function clip(s, n) { return String(s == null ? '' : s).trim().slice(0, n || 200); }
function telHref(p) { return 'tel:' + String(p || '').replace(/[^0-9+]/g, ''); }
function tpl(s, v) { return s.replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? '' : String(v[k]))); }
function cookie(req, name) { const m = (req.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)')); return m ? decodeURIComponent(m[1]) : ''; }
function safeBack(p) { return typeof p === 'string' && p.charAt(0) === '/' && p.charAt(1) !== '/' && p.charAt(1) !== '\\' ? p : '/'; }

// ---------- words (English / Spanish) ----------
const W = {
  en: {
    portal: 'Pro portal', jobs: 'My jobs', invoices: 'Invoices', admin: 'Admin', signout: 'Sign out', other: 'Español',
    signin: 'Sign in', signinH: 'Sign in to your jobs', signinP: 'Enter the email Downstreet has on file for you. We’ll email you a 6-digit code. No password needed.',
    email: 'Email', sendCode: 'Email me a code', codeH: 'Check your email', codeP: 'If {email} is on file, a 6-digit code is on its way. It works for 10 minutes.',
    code: '6-digit code', verify: 'Sign in', wrongCode: 'That code didn’t work. Check it and try again, or ask for a new one.', expired: 'That code has expired or was used too many times. Ask for a new one.',
    newCode: 'Send a new code', tooMany: 'Too many codes asked for. Wait an hour, or ask Downstreet for a sign-in link.',
    badEmail: 'Enter a valid email.', demoCode: 'Demo account: your code is {code}. Real accounts get it by email.',
    mailOff: 'Email sign-in isn’t switched on yet. Ask Downstreet to text you a sign-in link.', notPro: 'Not a Downstreet pro yet?', apply: 'Apply on the Pro site',
    linkH: 'Sign in as {name}', linkP: 'This link signs you in on this device. It works once.', linkGo: 'Continue', linkBad: 'This sign-in link has expired or was already used. Ask Downstreet for a new one, or sign in with your email.',
    hi: 'Hi, {name}', hiP: 'Every job we’ve sent you, where it stands, and what you owe on jobs you’ve been paid for.',
    kNew: 'New', kNewS: 'Call these first', kOpen: 'In progress', kOpenS: 'Booked or quoted', kWon: 'Selected this month', kWonS: '{amt} collected', kDue: 'Fees due', kDueS: 'Due by {date}', kDueNone: 'Nothing owed',
    oweBar: 'You have {n} open invoice(s) for {amt}.', payNow: 'Pay now', noJobs: 'No jobs yet. When we send you a homeowner, it shows up here.',
    lead: 'Lead', job: 'Job', where: 'Where', status: 'Status', sent: 'Sent', next: 'Next step', collected: 'Collected', feeH: 'Fee', homeowner: 'Homeowner', details: 'Details', update: 'Update', view: 'Open',
    st_New: 'New', st_Booked: 'Booked', st_Quoted: 'Quoted', st_Won: 'Selected', 'st_Lost': 'Not selected', pk_Won: 'Selected and paid', 'pk_Bad lead': 'Bad lead', 'st_Bad lead': 'Credited', st_Paid: 'Fee paid',
    back: 'Back to my jobs', updH: 'Update this job', updP: 'Tell us where it stands. If the homeowner selected you and paid you, we figure the fee from what you collected.',
    nextStep: 'Next step (optional)', nextPh: 'Visit Thu 5:30 PM', amount: 'Amount you collected', collectedOn: 'Date you were paid', reason: 'What was wrong with the lead?',
    save: 'Save update', pickStatus: 'Pick what happened with the job.', needAmt: 'Add the amount you collected so we can figure the fee.', needReason: 'Pick what was wrong with the lead.',
    savedWon: 'Saved as Selected. The fee is {fee}, due by {date}. You can pay it on the invoice.', saved: 'Saved. Thanks for keeping us posted.', savedBad: 'Credited. It won’t count against you.',
    locked: 'This job is closed. If something’s wrong, call or text Downstreet at (817) 221-8227 and we’ll fix it.', feeRule: 'Fees are figured per job: 20% of the first $10,000 collected and 10% of anything above.',
    r_Wrong_number: 'Wrong number', r_Duplicate: 'Duplicate', r_Outside: 'Outside my area', r_Trade: 'Not my trade', r_Fake: 'Not a real job',
    invH: 'Your invoices', invNone: 'No invoices yet.', invoice: 'Invoice', amountH: 'Amount', due: 'Due', i_open: 'Open', i_zelle_sent: 'Zelle sent', i_paid: 'Paid', i_void: 'Canceled', i_processing: 'Processing',
    payH: 'Pay {no}', payFor: 'Referral fee for {lead}, {job}', payCard: 'Pay by card or bank', payCardP: 'Secure checkout by Stripe. Apple Pay and Google Pay work too.', cardOff: 'Card and bank payments aren’t switched on yet. We’ll email you as soon as you can pay here.',
    testMode: 'Test mode: no real money moves. Use Stripe’s test card: 4242 four times, any future date and any CVC.',
    zelleH: 'Pay by Zelle', zelleP: 'Send {amt} by Zelle to {to}. Put {no} in the memo.', zelleAsk: 'Ask Downstreet for the Zelle details', zelleBtn: 'I sent it by Zelle', zelleSent: 'Thanks. We’ll mark it paid as soon as the Zelle arrives.',
    paidMsg: 'Paid {date}. Thank you!', paidNow: 'Payment received. Thank you!', procMsg: 'Your bank payment is processing. It usually clears in a few business days.', voidMsg: 'This invoice was canceled.',
    notFound: 'We couldn’t find that page.', expiredSession: 'Please sign in again.', tryAgain: 'Something went wrong. Please try again.'
  },
  es: {
    portal: 'Portal de pros', jobs: 'Mis trabajos', invoices: 'Facturas', admin: 'Admin', signout: 'Salir', other: 'English',
    signin: 'Entrar', signinH: 'Entre a sus trabajos', signinP: 'Escriba el correo que Downstreet tiene registrado. Le enviaremos un código de 6 dígitos. No necesita contraseña.',
    email: 'Correo', sendCode: 'Enviarme un código', codeH: 'Revise su correo', codeP: 'Si {email} está registrado, le llegará un código de 6 dígitos. Sirve por 10 minutos.',
    code: 'Código de 6 dígitos', verify: 'Entrar', wrongCode: 'Ese código no funcionó. Revíselo e intente de nuevo, o pida uno nuevo.', expired: 'Ese código venció o se intentó demasiadas veces. Pida uno nuevo.',
    newCode: 'Enviar un código nuevo', tooMany: 'Pidió demasiados códigos. Espere una hora o pida a Downstreet un enlace para entrar.',
    badEmail: 'Escriba un correo válido.', demoCode: 'Cuenta de demostración: su código es {code}. Las cuentas reales lo reciben por correo.',
    mailOff: 'La entrada por correo todavía no está activada. Pida a Downstreet que le mande un enlace para entrar.', notPro: '¿Todavía no es pro de Downstreet?', apply: 'Solicite en el sitio de pros',
    linkH: 'Entrar como {name}', linkP: 'Este enlace abre su cuenta en este aparato. Sirve una sola vez.', linkGo: 'Continuar', linkBad: 'Este enlace venció o ya se usó. Pida uno nuevo a Downstreet o entre con su correo.',
    hi: 'Hola, {name}', hiP: 'Cada trabajo que le mandamos, cómo va y lo que debe de los trabajos que ya le pagaron.',
    kNew: 'Nuevos', kNewS: 'Llame primero a estos', kOpen: 'En curso', kOpenS: 'Agendados o cotizados', kWon: 'Seleccionados este mes', kWonS: '{amt} cobrados', kDue: 'Cuotas por pagar', kDueS: 'Vence el {date}', kDueNone: 'No debe nada',
    oweBar: 'Tiene {n} factura(s) abierta(s) por {amt}.', payNow: 'Pagar ahora', noJobs: 'Todavía no hay trabajos. Cuando le mandemos un cliente, aparecerá aquí.',
    lead: 'Cliente', job: 'Trabajo', where: 'Dónde', status: 'Estado', sent: 'Enviado', next: 'Siguiente paso', collected: 'Cobrado', feeH: 'Cuota', homeowner: 'Dueño de casa', details: 'Detalles', update: 'Actualizar', view: 'Abrir',
    st_New: 'Nuevo', st_Booked: 'Agendado', st_Quoted: 'Cotizado', st_Won: 'Seleccionado', 'st_Lost': 'No seleccionado', pk_Won: 'Seleccionado y pagado', 'pk_Bad lead': 'Cliente malo', 'st_Bad lead': 'Acreditado', st_Paid: 'Cuota pagada',
    back: 'Volver a mis trabajos', updH: 'Actualizar este trabajo', updP: 'Díganos cómo va. Si el cliente lo seleccionó y le pagó, calculamos la cuota con lo que cobró.',
    nextStep: 'Siguiente paso (opcional)', nextPh: 'Visita jue 5:30 PM', amount: 'Cantidad que cobró', collectedOn: 'Fecha en que le pagaron', reason: '¿Qué estuvo mal con el cliente?',
    save: 'Guardar', pickStatus: 'Elija qué pasó con el trabajo.', needAmt: 'Ponga la cantidad que cobró para calcular la cuota.', needReason: 'Elija qué estuvo mal con el cliente.',
    savedWon: 'Guardado como Seleccionado. La cuota es {fee} y vence el {date}. Puede pagarla en la factura.', saved: 'Guardado. Gracias por mantenernos al tanto.', savedBad: 'Acreditado. No cuenta en su contra.',
    locked: 'Este trabajo está cerrado. Si algo está mal, llame o mande mensaje a Downstreet al (817) 221-8227 y lo arreglamos.', feeRule: 'Las cuotas son por trabajo: 20% de los primeros $10,000 cobrados y 10% de lo que pase de eso.',
    r_Wrong_number: 'Número equivocado', r_Duplicate: 'Repetido', r_Outside: 'Fuera de mi zona', r_Trade: 'No es mi oficio', r_Fake: 'No era un trabajo real',
    invH: 'Sus facturas', invNone: 'Todavía no hay facturas.', invoice: 'Factura', amountH: 'Cantidad', due: 'Vence', i_open: 'Abierta', i_zelle_sent: 'Zelle enviado', i_paid: 'Pagada', i_void: 'Cancelada', i_processing: 'En proceso',
    payH: 'Pagar {no}', payFor: 'Cuota por {lead}, {job}', payCard: 'Pagar con tarjeta o banco', payCardP: 'Pago seguro con Stripe. También acepta Apple Pay y Google Pay.', cardOff: 'Los pagos con tarjeta o banco todavía no están activados. Le avisaremos por correo en cuanto pueda pagar aquí.',
    testMode: 'Modo de prueba: no se mueve dinero real. Use la tarjeta de prueba de Stripe: 4242 cuatro veces, cualquier fecha futura y cualquier CVC.',
    zelleH: 'Pagar por Zelle', zelleP: 'Mande {amt} por Zelle a {to}. Ponga {no} en la nota.', zelleAsk: 'Pida a Downstreet los datos de Zelle', zelleBtn: 'Ya lo mandé por Zelle', zelleSent: 'Gracias. La marcaremos pagada en cuanto llegue el Zelle.',
    paidMsg: 'Pagada el {date}. ¡Gracias!', paidNow: 'Pago recibido. ¡Gracias!', procMsg: 'Su pago bancario está en proceso. Normalmente se completa en unos días hábiles.', voidMsg: 'Esta factura fue cancelada.',
    notFound: 'No encontramos esa página.', expiredSession: 'Por favor entre de nuevo.', tryAgain: 'Algo salió mal. Intente de nuevo.'
  }
};
const REASON_KEYS = {'Wrong number': 'r_Wrong_number', 'Duplicate': 'r_Duplicate', 'Outside my area': 'r_Outside', 'Not my trade': 'r_Trade', 'Not a real job': 'r_Fake'};

// ---------- page shell ----------
const CSS = [
  ':root{--bg:#F5F3EE;--surface:#fff;--surface-2:#F1EEE6;--line:#E1DDD3;--line-strong:#BDB9AE;--text:#1E2226;--body:#45484C;--muted:#5E5A4E;--accent:#3B8CFF;--accent-text:#1D5FD1;color-scheme:light dark}',
  '@media (prefers-color-scheme:dark){:root{--bg:#111417;--surface:#1A1E22;--surface-2:#22272C;--line:#2A3036;--line-strong:#454C53;--text:#F5F3EE;--body:#C9C6BE;--muted:#A39F94;--accent-text:#3B8CFF}}',
  '*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.5 Inter,system-ui,sans-serif}',
  'a{color:var(--accent-text)}h1,h2{font-family:"Bricolage Grotesque",Inter,sans-serif;font-weight:800;letter-spacing:-.02em;line-height:1.05;margin:0}',
  'h1{font-size:clamp(32px,5vw,52px)}h2{font-size:24px}p{margin:0}',
  'header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px clamp(16px,4vw,40px);border-bottom:1px solid var(--line);background:var(--surface)}',
  '.brand{display:flex;align-items:center;gap:8px;font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:20px;text-decoration:none;color:var(--text)}',
  '.brand .logo{flex:none;display:block}.brand .door{transform-box:fill-box;transform-origin:left center;transition:transform .35s ease}.brand:hover .door,.brand:focus-visible .door{transform:scaleX(.3)}@media (prefers-reduced-motion:reduce){.brand .door{transition:none}}',
  '.tag{font-family:Overpass,Inter,sans-serif;font-size:11px;letter-spacing:.14em;background:var(--accent);color:#1E2226;padding:3px 7px;border-radius:5px}',
  'nav{display:flex;gap:4px;flex-wrap:wrap;align-items:center}nav a,nav button{padding:8px 12px;border-radius:8px;text-decoration:none;color:var(--body);font:inherit;font-weight:600;font-size:15px;background:none;border:0;cursor:pointer}',
  'nav a.on{background:var(--surface-2);color:var(--text)}main{max-width:1100px;margin:0 auto;padding:clamp(24px,4vw,48px) clamp(16px,4vw,40px) 64px;display:flex;flex-direction:column;gap:22px}',
  '.eyebrow{font-family:Overpass,Inter,sans-serif;font-weight:800;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}',
  '.lede{color:var(--body);font-size:18px;max-width:640px}.muted{color:var(--muted);font-size:14px}',
  '.card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:18px 20px}',
  '.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}.kpi{border-radius:16px;padding:14px 16px;background:var(--surface);border:1px solid var(--line)}',
  '.kpi b{display:block;font-family:"Bricolage Grotesque",sans-serif;font-size:32px;font-weight:800}.kpi span{font-size:13px;color:var(--body)}.kpi.hot{background:var(--accent);color:#1E2226;border-color:var(--accent)}.kpi.hot span{color:#1E2226}',
  '.bar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--accent);color:#1E2226;border-radius:14px;padding:12px 16px;font-weight:600}',
  '.jobs{display:grid;gap:12px}.job{display:grid;gap:8px}.job .top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center}',
  '.chip{display:inline-flex;align-items:center;min-height:26px;padding:2px 10px;border-radius:999px;font-size:13px;font-weight:700;white-space:nowrap;border:1.5px solid var(--line-strong)}',
  '.chip.New,.chip.open{background:var(--accent);color:#1E2226;border-color:var(--accent)}.chip.Won,.chip.zelle_sent,.chip.processing{background:var(--text);color:var(--bg);border-color:var(--text)}',
  '.chip.Quoted{border-style:dashed}.chip.Paid,.chip.paid{background:var(--surface-2);border-color:var(--surface-2)}.chip.Lost,.chip.Bad,.chip.void{color:var(--muted);border-color:var(--line)}',
  '.meta{display:flex;gap:6px 18px;flex-wrap:wrap;color:var(--body);font-size:15px}.meta b{color:var(--text)}',
  'table{width:100%;border-collapse:collapse;font-size:15px}th{text-align:left;font-family:Overpass,Inter,sans-serif;font-size:11.5px;letter-spacing:.12em;color:var(--muted);padding:10px 8px;text-transform:uppercase}',
  'td{border-top:1px solid var(--line);padding:10px 8px;vertical-align:top}.scroll{overflow-x:auto}.r{text-align:right}',
  'form.stack{display:flex;flex-direction:column;gap:14px;max-width:520px}label{display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:15px}',
  'input,select,textarea{min-height:46px;border:1px solid var(--line-strong);border-radius:10px;padding:9px 12px;font:inherit;font-weight:400;background:var(--surface);color:var(--text)}textarea{min-height:80px}',
  '.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}',
  '.btn{min-height:46px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 20px;border-radius:8px;border:0;background:var(--accent);color:#1E2226;font:inherit;font-weight:700;cursor:pointer;text-decoration:none;white-space:nowrap}',
  '.btn.ghost{background:transparent;color:var(--text);border:1.5px solid var(--line-strong)}.btn.sm{min-height:36px;padding:6px 12px;font-size:14px}.btn.danger{background:transparent;color:#C2410C;border:1.5px solid #C2410C}',
  '.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.radios{display:flex;gap:8px;flex-wrap:wrap}.radios label{flex-direction:row;align-items:center;gap:8px;border:1.5px solid var(--line-strong);border-radius:8px;padding:8px 12px;font-weight:600}',
  '.radios input{min-height:0}.note{border-radius:12px;padding:12px 14px;border:1.5px solid var(--accent);font-weight:600}.note.err{border-color:#C2410C}.note.demo{border-style:dashed}',
  '.big{font-family:"Bricolage Grotesque",sans-serif;font-size:44px;font-weight:800}.code{font:600 15px ui-monospace,monospace;word-break:break-all;background:var(--surface-2);padding:10px;border-radius:8px}',
  '.inline{display:inline}footer{max-width:1100px;margin:0 auto;padding:0 clamp(16px,4vw,40px) 40px;color:var(--muted);font-size:13px}'
].join('');

// The Downstreet house, the same shape as on the public sites. The door and path take the accent color
// (blue here, green on the admin site), and the door swings open when you point at the logo.
const LOGO = '<svg class="logo" viewBox="0 0 100 100" width="30" height="30" aria-hidden="true"><path d="M50 6 L89 36 V72 H11 V36 Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><path d="M40 42 H60 V72 H40 Z" fill="var(--bg)"/><path class="door" d="M40 42 H60 V72 H40 Z" fill="var(--accent)"/><path d="M42 79 H58 L68 98 H32 Z" fill="var(--accent)"/></svg>';
// The admin site's look: green in place of the pro site's blue, so staff always know where they are.
const ADMIN_CSS = ':root{--accent:#22C55E;--accent-text:#15803D}@media (prefers-color-scheme:dark){:root{--accent-text:#4ADE80}}';

function shell(ctx, title, body, active) {
  const t = ctx.t, me = ctx.me, path = ctx.url.pathname;
  let nav = '';
  if (me) {
    nav += '<a href="/jobs" class="' + (active === 'jobs' ? 'on' : '') + '">' + t.jobs + '</a>';
    nav += '<a href="/invoices" class="' + (active === 'invoices' ? 'on' : '') + '">' + t.invoices + '</a>';
    nav += '<a href="/profile" class="' + (active === 'profile' ? 'on' : '') + '">' + (ctx.lang === 'es' ? 'Mi perfil' : 'My profile') + '</a>';
    if (me.is_admin && ctx.mode !== 'pro') { nav += '<a href="/admin" class="' + (active === 'admin' ? 'on' : '') + '">' + t.admin + '</a>'; }
  }
  if (me && ctx.mode === 'admin') { nav = '<a href="/admin" class="on">Admin</a>'; }
  nav += '<a href="/lang?to=' + (ctx.lang === 'es' ? 'en' : 'es') + '&back=' + encodeURIComponent(path) + '" lang="' + (ctx.lang === 'es' ? 'en' : 'es') + '">' + t.other + '</a>';
  if (me) { nav += '<form method="post" action="/signout" class="inline"><input type="hidden" name="csrf" value="' + esc(me.csrf) + '"><button>' + t.signout + '</button></form>'; }
  return '<!doctype html><html lang="' + ctx.lang + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + HEAD_TAGS +
    '<meta name="robots" content="noindex"><title>' + esc(title) + (ctx.mode === 'admin' ? ' · Downstreet Admin' : ' · Downstreet Pro') + '</title>' +
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Inter:wght@400;600;700&family=Overpass:wght@800&display=swap">' +
    '<style>' + CSS + PHONE_CSS + (ctx.mode === 'admin' ? ADMIN_CSS : '') + '</style></head><body><header><a class="brand" href="/">' + LOGO + 'Downstreet <span class="tag">' + (ctx.mode === 'admin' ? 'ADMIN' : 'PRO') + '</span></a><nav>' + nav + '</nav></header>' +
    '<main>' + body + '</main><footer>' + (ctx.env.DEMO_MODE === '1' ? (ctx.lang === 'es' ? 'Modo de demostración. ' : 'Demo mode. ') : '') + (ctx.stripeTest ? (ctx.lang === 'es' ? 'Stripe en modo de prueba. ' : 'Stripe test mode. ') : '') + (siteMode(ctx.env) === 'admin' ? 'Downstreet Admin' : 'Downstreet Pro') + ' · Fort Worth</footer>' + SW_REGISTER + '</body></html>';
}

const SEC_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'unsafe-inline'; img-src 'self' data:; form-action 'self' https://checkout.stripe.com https://invoice.stripe.com https://buy.stripe.com; frame-ancestors 'none'; base-uri 'none'"
};
function html(s, status, extra) { return new Response(s, {status: status || 200, headers: Object.assign({}, SEC_HEADERS, extra || {})}); }
function redirect(to, extra) { return new Response(null, {status: 303, headers: Object.assign({Location: to, 'Cache-Control': 'no-store'}, extra || {})}); }
function json(o, status) { return new Response(JSON.stringify(o), {status: status || 200, headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow'}}); }
function note(msg, kind) { return msg ? '<p class="note ' + (kind || '') + '" role="' + (kind === 'err' ? 'alert' : 'status') + '">' + msg + '</p>' : ''; }

// ---------- sessions ----------
async function loadSession(req, env) {
  const tok = cookie(req, 'ds_s');
  if (!tok || !/^[a-f0-9]{64}$/.test(tok)) { return null; }
  const row = await env.DB.prepare('SELECT c.*, s.csrf, s.token_hash, s.mfa_at, s.ua_hash FROM sessions s JOIN contractors c ON c.id = s.contractor_id WHERE s.token_hash = ? AND s.expires_at > ? AND c.active = 1')
    .bind(await sha(tok), now()).first();
  if (row && /@example\.com$/.test(row.email) && !(await demoAllowed(env))) { return null; }
  return row || null;
}
// Demo accounts (@example.com) only work while DEMO_MODE is on and no real contractor or website
// request is stored yet, so a forgotten DEMO_MODE can never let strangers into real data.
async function demoAllowed(env) {
  if (env.DEMO_MODE !== '1') { return false; }
  const r = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM contractors WHERE is_admin = 0 AND email NOT LIKE '%@example.com') + (SELECT COUNT(*) FROM quotes WHERE (source LIKE 'website%' OR source LIKE 'sheet%') AND COALESCE(lead_id, '') NOT LIKE 'DEMO-%') n").first();
  return !(r && r.n);
}
async function startSession(env, contractorId, back, req) {
  const tok = rand(32), who = await env.DB.prepare('SELECT is_admin FROM contractors WHERE id = ?').bind(contractorId).first();
  const life = who && who.is_admin ? ADMIN_SESSION_HOURS * 3600 : SESSION_DAYS * 86400; // admins sign in again every 12 hours
  // Admin sessions remember the browser that signed in (see admin2fa.js) and start at the second sign-in step.
  const ua = who && who.is_admin && req ? await sha((req.headers.get('User-Agent') || '').slice(0, 300)) : null;
  await env.DB.prepare('INSERT INTO sessions (token_hash, contractor_id, csrf, expires_at, created_at, ua_hash) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(await sha(tok), contractorId, rand(16), now() + life, now(), ua).run();
  await env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now()).run();
  return redirect(back || '/', {'Set-Cookie': 'ds_s=' + tok + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + life});
}
async function logEvent(env, e) {
  await env.DB.prepare('INSERT INTO events (contractor_id, job_id, invoice_id, actor, kind, detail) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(e.contractor_id || null, e.job_id || null, e.invoice_id || null, e.actor || null, e.kind, e.detail || null).run();
}

// ---------- email ----------
function mailReady(env) { return !!(env.RESEND_API_KEY || env.MAILER_URL); }
async function sendMail(env, to, subject, body) {
  if (env.RESEND_API_KEY && env.MAIL_FROM) {
    const r = await fetch('https://api.resend.com/emails', {method: 'POST', headers: {Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json'},
      body: JSON.stringify({from: env.MAIL_FROM, to: [to], subject: subject, text: body})});
    return r.ok;
  }
  if (env.MAILER_URL) {
    // The mailer only gets an id. It fetches the message back from this portal's own address,
    // which is written into the mailer, so nobody else can make it send mail.
    const id = rand(24);
    await env.DB.prepare('DELETE FROM outbox WHERE created_at < ?').bind(now() - 600).run();
    await env.DB.prepare('INSERT INTO outbox (id, to_email, subject, body, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, to, subject, body, now()).run();
    try {
      const r = await fetch(env.MAILER_URL, {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: JSON.stringify({id: id}), redirect: 'follow'});
      const txt = await r.text();
      return r.ok && txt.indexOf('"ok":true') >= 0;
    } catch (e) { console.error('mailer', e); return false; }
  }
  return false;
}

// ---------- Stripe ----------
async function stripe(env, method, path, params) {
  const body = params ? new URLSearchParams(params).toString() : undefined;
  const r = await fetch('https://api.stripe.com/v1/' + path, {method: method,
    headers: {Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded'}, body: body});
  const j = await r.json();
  if (!r.ok) { throw new Error('Stripe ' + path + ': ' + (j.error && j.error.message)); }
  return j;
}
async function settleSession(env, s, actor) {
  const invId = Number(s.metadata && s.metadata.invoice_id);
  if (!invId) { return null; }
  const inv = await env.DB.prepare('SELECT * FROM invoices WHERE id = ?').bind(invId).first();
  if (!inv || inv.status === 'paid' || inv.status === 'void') { return inv; }
  if (s.amount_total !== inv.amount_cents || s.currency !== 'usd') { return inv; }
  if (s.payment_status === 'paid') {
    await env.DB.prepare("UPDATE invoices SET status = 'paid', method = 'stripe', stripe_session = ?, paid_at = ? WHERE id = ?").bind(s.id, today(), invId).run();
    await logEvent(env, {contractor_id: inv.contractor_id, job_id: inv.job_id, invoice_id: invId, actor: actor, kind: 'invoice_paid', detail: 'Stripe ' + s.id});
    inv.status = 'paid';
  } else if (s.status === 'complete') {
    await env.DB.prepare("UPDATE invoices SET status = 'processing', method = 'stripe', stripe_session = ? WHERE id = ?").bind(s.id, invId).run();
    inv.status = 'processing';
  }
  return inv;
}
async function verifyStripeSig(env, payload, header) {
  const parts = Object.create(null); String(header || '').split(',').forEach(p => { const i = p.indexOf('='); const k = p.slice(0, i); (parts[k] = parts[k] || []).push(p.slice(i + 1)); });
  const ts = parts.t && parts.t[0]; if (!ts || Math.abs(now() - Number(ts)) > 300) { return false; }
  const key = await crypto.subtle.importKey('raw', enc.encode(env.STRIPE_WEBHOOK_SECRET), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const sig = hex(await crypto.subtle.sign('HMAC', key, enc.encode(ts + '.' + payload)));
  return (parts.v1 || []).some(v => safeEqual(v, sig));
}

// ---------- data ----------
function displayStatus(j) { return j.inv_status === 'paid' ? 'Paid' : j.status; }
async function myJobs(env, cid) {
  return (await env.DB.prepare('SELECT j.*, i.id AS inv_id, i.status AS inv_status, i.amount_cents AS inv_amount, i.due_on AS inv_due FROM jobs j LEFT JOIN invoices i ON i.job_id = j.id WHERE j.contractor_id = ? ORDER BY CASE j.status WHEN \'New\' THEN 0 WHEN \'Booked\' THEN 1 WHEN \'Quoted\' THEN 2 WHEN \'Won\' THEN 3 ELSE 4 END, j.id DESC').bind(cid).all()).results;
}
async function ensureInvoice(env, job, actor) {
  if (job.status !== 'Won' || !job.amount_cents) { return null; }
  // The fee is due 7 days after the invoice is made (Dec 25 decision). Changing the amount later keeps the date.
  const amt = fee(job.amount_cents), due = newDueDate();
  const inv = await env.DB.prepare('SELECT * FROM invoices WHERE job_id = ?').bind(job.id).first();
  if (!inv) {
    const r = await env.DB.prepare("INSERT INTO invoices (contractor_id, job_id, amount_cents, status, due_on) VALUES (?, ?, ?, 'open', ?)").bind(job.contractor_id, job.id, amt, due).run();
    const id = r.meta.last_row_id;
    await logEvent(env, {contractor_id: job.contractor_id, job_id: job.id, invoice_id: id, actor: actor, kind: 'invoice_created', detail: invNo(id) + ' ' + money(amt)});
    return {id: id, amount_cents: amt, due_on: due};
  }
  if (inv.status === 'open' && (inv.amount_cents !== amt || inv.contractor_id !== job.contractor_id)) {
    await env.DB.prepare('UPDATE invoices SET amount_cents = ?, contractor_id = ?, stripe_session = NULL WHERE id = ?').bind(amt, job.contractor_id, inv.id).run();
    inv.amount_cents = amt;
  }
  return inv;
}

// ---------- contractor pages ----------
function chip(t, st) { return '<span class="chip ' + esc(String(st).split(' ')[0]) + '">' + esc(t['st_' + st] || t['i_' + st] || st) + '</span>'; }
function showContact(j) { return ['New', 'Booked', 'Quoted', 'Won'].indexOf(j.status) >= 0 && j.inv_status !== 'paid'; }

async function pageJobs(ctx) {
  const t = ctx.t, me = ctx.me, L = ctx.lang, env = ctx.env;
  const jobs = await myJobs(env, me.id), mc = await msgCounts(env, me.id);
  const open = (await env.DB.prepare("SELECT COUNT(*) n, COALESCE(SUM(amount_cents),0) s, MIN(due_on) d FROM invoices WHERE contractor_id = ? AND status IN ('open','zelle_sent','processing')").bind(me.id).first());
  const month = today().slice(0, 7);
  const won = jobs.filter(j => j.status === 'Won' && (j.collected_on || '').slice(0, 7) === month);
  const kp = [
    ['', t.kNew, jobs.filter(j => j.status === 'New').length, t.kNewS],
    ['', t.kOpen, jobs.filter(j => j.status === 'Booked' || j.status === 'Quoted').length, t.kOpenS],
    ['', t.kWon, won.length, tpl(t.kWonS, {amt: money(won.reduce((a, j) => a + (j.amount_cents || 0), 0))})],
    ['hot', t.kDue, money(open.s), open.n ? tpl(t.kDueS, {date: fmtDate(open.d, L)}) : t.kDueNone]
  ];
  let b = '<div style="display:flex;flex-direction:column;gap:12px"><p class="eyebrow">' + t.portal + '</p><h1>' + esc(tpl(t.hi, {name: (me.name || '').split(' ')[0]})) + '</h1><p class="lede">' + t.hiP + '</p></div>';
  b += note(ctx.flash) + profileBanner(ctx);
  b += '<div class="kpis">' + kp.map(k => '<div class="kpi ' + k[0] + '"><span>' + k[1] + '</span><b>' + k[2] + '</b><span>' + k[3] + '</span></div>').join('') + '</div>';
  b += await dueNotice(ctx) + installHint(L);
  if (!jobs.length) { b += '<div class="card"><p>' + t.noJobs + '</p></div>'; }
  b += '<div class="jobs">' + jobs.map(j => {
    const st = displayStatus(j);
    let m = '<div class="meta"><span>' + esc([j.city, j.zip].filter(Boolean).join(' ')) + '</span><span>' + t.sent + ' ' + fmtDate(j.sent_on, L) + '</span>';
    if (j.next_step && ['New', 'Booked', 'Quoted'].indexOf(j.status) >= 0) { m += '<span>' + t.next + ': <b>' + esc(j.next_step) + '</b></span>'; }
    if (j.amount_cents) { m += '<span>' + t.collected + ': <b>' + money(j.amount_cents) + '</b></span>'; }
    if (j.inv_id) { m += '<span>' + t.feeH + ': <b>' + money(j.inv_amount) + '</b></span>'; }
    m += '</div>';
    let c = '';
    if (showContact(j) && (j.homeowner_name || j.homeowner_phone)) {
      c = '<div class="meta"><span>' + t.homeowner + ': <b>' + esc(j.homeowner_name) + '</b></span>' + (j.homeowner_phone ? '<a href="' + esc(telHref(j.homeowner_phone)) + '">' + esc(j.homeowner_phone) + '</a>' : '') + (j.address ? '<span>' + esc(j.address) + '</span>' : '') + '</div>';
    }
    return '<article class="card job" id="job-' + j.id + '"><div class="top"><div class="row"><b>' + esc(j.lead_id || '#' + j.id) + '</b>' + chip(t, st) + acceptedChip(j, L) + '</div></div>' +
      '<h2 style="font-size:20px">' + esc(j.title) + '</h2>' + m + c + jobActions(j, L, me.csrf, showContact(j)) + chatLink(j, L, mc) + '</article>';
  }).join('') + '</div>' + feeCalc(L, ctx.url.searchParams.get('amt'));
  return html(shell(ctx, t.jobs, b, 'jobs'));
}

async function pageJob(ctx, id, msg, err, f) {
  // f: the form the pro just sent, so a mistake keeps what they picked and typed.
  const fv = k => (f ? String(f.get(k) || '') : '');
  const t = ctx.t, me = ctx.me, L = ctx.lang, env = ctx.env;
  const j = await env.DB.prepare('SELECT j.*, i.id AS inv_id, i.status AS inv_status, i.amount_cents AS inv_amount, i.due_on AS inv_due FROM jobs j LEFT JOIN invoices i ON i.job_id = j.id WHERE j.id = ? AND j.contractor_id = ?').bind(id, me.id).first();
  if (!j) { return notFound(ctx); }
  const st = displayStatus(j), editable = ['New', 'Booked', 'Quoted'].indexOf(j.status) >= 0;
  let b = '<p><a href="/jobs">← ' + t.back + '</a></p><div class="row"><span class="eyebrow">' + esc(j.lead_id || '#' + j.id) + '</span>' + chip(t, st) + '</div><h1>' + esc(j.title) + '</h1>';
  b += note(msg) + note(err, 'err') + chatLink(j, L, null);
  b += '<div class="card job"><div class="meta"><span>' + t.where + ': <b>' + esc([j.address, j.city, j.zip].filter(Boolean).join(', ')) + '</b></span><span>' + t.sent + ' ' + fmtDate(j.sent_on, L) + '</span>' + (j.trade ? '<span>' + esc(j.trade) + '</span>' : '') + '</div>';
  if (showContact(j)) { b += '<div class="meta"><span>' + t.homeowner + ': <b>' + esc(j.homeowner_name) + '</b></span>' + (j.homeowner_phone ? '<a href="' + esc(telHref(j.homeowner_phone)) + '">' + esc(j.homeowner_phone) + '</a>' : '') + '</div>'; }
  if (j.details) { b += '<p style="color:var(--body)"><b>' + t.details + ':</b> ' + esc(j.details) + '</p>'; }
  if (j.amount_cents) { b += '<div class="meta"><span>' + t.collected + ': <b>' + money(j.amount_cents) + '</b> (' + fmtDate(j.collected_on, L) + ')</span>' + (j.inv_id ? '<span>' + t.feeH + ': <b>' + money(j.inv_amount) + '</b></span><a href="/invoices/' + j.inv_id + '">' + invNo(j.inv_id) + '</a>' : '') + '</div>'; }
  b += '</div>';
  if (editable) {
    const radios = ['Booked', 'Quoted', 'Won', 'Lost', 'Bad lead'].map(s => '<label><input type="radio" name="status" value="' + s + '"' + ((f ? fv('status') === s : j.status === s) ? ' checked' : '') + '> ' + esc(t['pk_' + s] || t['st_' + s]) + '</label>').join('');
    const reasons = BAD_REASONS.map(r => '<option value="' + esc(r) + '"' + (fv('reason') === r ? ' selected' : '') + '>' + esc(t[REASON_KEYS[r]]) + '</option>').join('');
    b += '<form method="post" class="card stack" style="max-width:none"><h2>' + t.updH + '</h2><p class="muted">' + t.updP + '</p>' +
      '<input type="hidden" name="csrf" value="' + esc(me.csrf) + '"><div class="radios" role="radiogroup">' + radios + '</div>' +
      '<label>' + t.nextStep + '<input name="next_step" maxlength="120" placeholder="' + esc(t.nextPh) + '" value="' + esc(f ? fv('next_step') : (j.next_step || '')) + '"></label>' +
      '<div class="grid2"><label>' + t.amount + '<input name="amount" inputmode="decimal" placeholder="$0" value="' + esc(fv('amount').slice(0, 20)) + '"></label><label>' + t.collectedOn + '<input type="date" name="collected_on" max="' + addDays(today(), 1) + '" value="' + (isDate(fv('collected_on')) ? fv('collected_on') : '') + '"></label></div>' +
      '<label>' + t.reason + '<select name="reason"><option value=""></option>' + reasons + '</select></label>' +
      '<div><button class="btn">' + t.save + '</button></div><p class="muted">' + t.feeRule + '</p></form>';
  } else if (st !== 'Paid' && j.status !== 'Won') {
    b += '<p class="muted">' + t.locked + '</p>';
  } else if (j.status === 'Won' && j.inv_id && j.inv_status !== 'paid' && j.inv_status !== 'void') {
    b += '<div><a class="btn" href="/invoices/' + j.inv_id + '">' + t.payNow + ' · ' + money(j.inv_amount) + '</a></div>';
  }
  return html(shell(ctx, j.title, b, 'jobs'));
}

async function postJob(ctx, id, f) {
  const t = ctx.t, me = ctx.me, env = ctx.env;
  const j = await env.DB.prepare('SELECT * FROM jobs WHERE id = ? AND contractor_id = ?').bind(id, me.id).first();
  if (!j) { return notFound(ctx); }
  if (['New', 'Booked', 'Quoted'].indexOf(j.status) < 0) { return pageJob(ctx, id, '', t.locked); }
  const s = f.get('status');
  if (['Booked', 'Quoted', 'Won', 'Lost', 'Bad lead'].indexOf(s) < 0) { return pageJob(ctx, id, '', t.pickStatus, f); }
  const next = clip(f.get('next_step'), 120);
  if (s === 'Won') {
    const a = cents(f.get('amount')); let d = f.get('collected_on');
    if (!a) { return pageJob(ctx, id, '', t.needAmt, f); }
    if (!isDate(d) || d > addDays(today(), 1)) { d = today(); }
    await env.DB.prepare("UPDATE jobs SET status = 'Won', amount_cents = ?, collected_on = ?, next_step = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?").bind(a, d, id).run();
    await logEvent(env, {contractor_id: me.id, job_id: id, actor: me.email, kind: 'reported', detail: 'Selected ' + money(a) + ' on ' + d});
    const inv = await ensureInvoice(env, Object.assign({}, j, {status: 'Won', amount_cents: a, collected_on: d}), me.email);
    return redirect('/jobs/' + id + '?m=won&f=' + inv.amount_cents + '&d=' + inv.due_on);
  }
  if (s === 'Bad lead') {
    const r = f.get('reason');
    if (BAD_REASONS.indexOf(r) < 0) { return pageJob(ctx, id, '', t.needReason, f); }
    await env.DB.prepare("UPDATE jobs SET status = 'Bad lead', bad_reason = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").bind(r, id).run();
    await logEvent(env, {contractor_id: me.id, job_id: id, actor: me.email, kind: 'reported', detail: 'Bad lead: ' + r});
    return redirect('/jobs/' + id + '?m=bad');
  }
  await env.DB.prepare('UPDATE jobs SET status = ?, next_step = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(s, s === 'Lost' ? null : (next || null), id).run();
  await logEvent(env, {contractor_id: me.id, job_id: id, actor: me.email, kind: 'reported', detail: s + (next ? ' (' + next + ')' : '')});
  return redirect('/jobs/' + id + '?m=ok');
}

async function pageInvoices(ctx) {
  const t = ctx.t, me = ctx.me, L = ctx.lang;
  const rows = (await ctx.env.DB.prepare('SELECT i.*, j.lead_id, j.title FROM invoices i LEFT JOIN jobs j ON j.id = i.job_id WHERE i.contractor_id = ? ORDER BY CASE i.status WHEN \'open\' THEN 0 WHEN \'zelle_sent\' THEN 1 WHEN \'processing\' THEN 2 ELSE 3 END, i.id DESC').bind(me.id).all()).results;
  let b = '<div style="display:flex;flex-direction:column;gap:12px"><p class="eyebrow">' + t.portal + '</p><h1>' + t.invH + '</h1></div>';
  b += await dueNotice(ctx);
  if (!rows.length) { b += '<div class="card"><p>' + t.invNone + '</p></div>'; }
  else {
    b += '<div class="card scroll"><table class="stack-sm"><thead><tr><th>' + t.invoice + '</th><th>' + t.job + '</th><th>' + t.status + '</th><th>' + t.due + '</th><th class="r">' + t.amountH + '</th><th></th></tr></thead><tbody>' +
      rows.map(i => '<tr><td><b>' + invNo(i.id) + '</b></td><td>' + esc((i.lead_id ? i.lead_id + ' · ' : '') + (i.title || '')) + '</td><td>' + invChip(t, i, L) + '</td><td>' + (i.status === 'paid' ? fmtDate(i.paid_at, L) : fmtDate(i.due_on, L)) + '</td><td class="r"><b>' + money(i.amount_cents) + '</b></td><td class="r"><a class="btn ' + (i.status === 'open' ? '' : 'ghost ') + 'sm" href="/invoices/' + i.id + '">' + (i.status === 'open' ? t.payNow : t.view) + '</a></td></tr>').join('') +
      '</tbody></table></div>';
  }
  b += '<p class="muted">' + t.feeRule + '</p>';
  return html(shell(ctx, t.invoices, b, 'invoices'));
}

async function pageInvoice(ctx, id, msg, err) {
  const t = ctx.t, me = ctx.me, L = ctx.lang, env = ctx.env;
  const i = await env.DB.prepare('SELECT i.*, j.lead_id, j.title FROM invoices i LEFT JOIN jobs j ON j.id = i.job_id WHERE i.id = ? AND i.contractor_id = ?').bind(id, me.id).first();
  if (!i) { return notFound(ctx); }
  const no = invNo(i.id);
  let b = '<p><a href="/invoices">← ' + t.invoices + '</a></p><div class="row"><span class="eyebrow">' + no + '</span>' + invChip(t, i, L) + '</div><h1>' + esc(tpl(t.payH, {no: no})) + '</h1>';
  b += '<p class="lede">' + esc(tpl(t.payFor, {lead: i.lead_id || '', job: i.title || ''})) + '</p>';
  b += note(msg) + note(err, 'err');
  b += '<div class="card"><div class="big">' + money(i.amount_cents) + '</div><p class="muted">' + (i.status === 'paid' ? tpl(t.paidMsg, {date: fmtDate(i.paid_at, L)}) : t.due + ' ' + fmtDate(i.due_on, L) + dueWhen(i, L)) + '</p></div>';
  if (i.status === 'open' || i.status === 'zelle_sent') {
    const cardOn = !!(env.STRIPE_SECRET_KEY || i.stripe_url);
    b += '<div class="card" style="display:flex;flex-direction:column;gap:10px"><h2>' + t.payCard + '</h2><p class="muted">' + t.payCardP + '</p>' +
      (cardOn ? '<form method="post" action="/invoices/' + i.id + '/stripe"><input type="hidden" name="csrf" value="' + esc(me.csrf) + '"><button class="btn">' + t.payCard + ' · ' + money(i.amount_cents) + '</button></form>' + (ctx.stripeTest ? '<p class="note demo">' + t.testMode + '</p>' : '') : '<p>' + t.cardOff + '</p>') + '</div>';
    if (i.status === 'zelle_sent') { b += note(t.zelleSent); }
    b += await extensionBox(ctx, i);
  } else if (i.status === 'processing') { b += note(t.procMsg); }
  else if (i.status === 'void') { b += note(t.voidMsg); }
  return html(shell(ctx, no, b, 'invoices'));
}

async function postStripe(ctx, id) {
  const t = ctx.t, me = ctx.me, env = ctx.env;
  const i = await env.DB.prepare('SELECT i.*, j.lead_id, j.title FROM invoices i LEFT JOIN jobs j ON j.id = i.job_id WHERE i.id = ? AND i.contractor_id = ?').bind(id, me.id).first();
  if (!i) { return notFound(ctx); }
  if (i.status !== 'open' && i.status !== 'zelle_sent') { return redirect('/invoices/' + id); }
  if (!env.STRIPE_SECRET_KEY) { return i.stripe_url && /^https:\/\/(checkout|invoice|buy)\.stripe\.com\//.test(i.stripe_url) ? redirect(i.stripe_url) : pageInvoice(ctx, id, '', t.cardOff); }
  try {
    const s = await stripe(env, 'POST', 'checkout/sessions', {
      mode: 'payment', customer_email: me.email, client_reference_id: String(i.id), locale: ctx.lang === 'es' ? 'es' : 'en',
      'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][unit_amount]': String(i.amount_cents),
      'line_items[0][price_data][product_data][name]': 'Downstreet referral fee ' + invNo(i.id) + (i.lead_id ? ' (' + i.lead_id + ')' : ''),
      'metadata[invoice_id]': String(i.id), 'payment_intent_data[metadata][invoice_id]': String(i.id),
      success_url: ctx.url.origin + '/pay/done?session_id={CHECKOUT_SESSION_ID}', cancel_url: ctx.url.origin + '/invoices/' + i.id
    });
    await env.DB.prepare('UPDATE invoices SET stripe_session = ? WHERE id = ?').bind(s.id, i.id).run();
    return redirect(s.url);
  } catch (e) { console.error(e); return pageInvoice(ctx, id, '', t.tryAgain); }
}

// ---------- admin ----------
function adminNav(active) {
  return '<div class="row">' + [['/admin', 'Overview'], ['/admin/quotes', 'Quote requests'], ['/admin/contractors', 'Contractors'], ['/admin/jobs', 'Jobs'], ['/admin/invoices', 'Invoices'], ['/admin/sync', 'Sheet backup'], ['/admin/chats', 'Chats'], ['/admin/extensions', 'More time'], ['/admin/2fa/setup', 'Sign-in security']]
    .map(a => '<a class="btn ' + (a[0] === active ? '' : 'ghost ') + 'sm" href="' + a[0] + '">' + a[1] + '</a>').join('') + '</div>';
}
function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(label) + '</option>'; }
function hidden(me) { return '<input type="hidden" name="csrf" value="' + esc(me.csrf) + '">'; }

async function adminOverview(ctx) {
  const env = ctx.env;
  // The page's parts don't depend on each other, so they load side by side, and the numbers come in one batch.
  const [k, st, alerts, give, plainLeft] = await Promise.all([
    env.DB.batch([
      env.DB.prepare('SELECT COUNT(*) n, SUM(available) av FROM contractors WHERE active = 1 AND is_admin = 0'),
      env.DB.prepare("SELECT n FROM counters WHERE k = 'quotes_new'"),
      env.DB.prepare("SELECT SUM(status='New') n, SUM(status IN ('Booked','Quoted')) o, SUM(status='Won') w, COUNT(*) a FROM jobs"),
      env.DB.prepare("SELECT COALESCE(SUM(CASE WHEN status IN ('open','zelle_sent','processing') THEN amount_cents END),0) owed, COALESCE(SUM(CASE WHEN status='paid' THEN amount_cents END),0) paid, SUM(status='zelle_sent') z FROM invoices"),
      env.DB.prepare('SELECT e.*, j.lead_id FROM events e LEFT JOIN jobs j ON j.id = e.job_id ORDER BY e.id DESC LIMIT 15')]),
    todoState(ctx), adminAlerts(env), giveJobsPanel(ctx), plainCount(env)]);
  const c = k[0].results[0] || {}, nq = k[1].results[0] || {n: 0}, j = k[2].results[0] || {}, i = k[3].results[0] || {}, ev = k[4].results;
  let b = (showTodo(ctx) ? todoOverlay(ctx, st) : '') + '<p class="eyebrow">Admin</p><h1>Downstreet Pro portal</h1>' + adminNav('/admin') + todoButton(st) + note(ctx.flash);
  b += alerts;
  b += give;
  b += '<div class="kpis">' + [['hot', 'Quote requests to match', nq.n, '<a href="/admin/quotes" style="color:#1E2226">Match them</a>'], ['', 'Active pros', c.n, (c.av || 0) + ' available now'], ['', 'New jobs', j.n || 0, 'Not yet worked'], ['', 'In progress', j.o || 0, 'Booked or quoted'], ['', 'Selected', j.w || 0, 'All time'],
    ['', 'Fees owed', money(i.owed), (i.z ? i.z + ' Zelle to confirm' : 'Not paid yet')], ['', 'Fees paid', money(i.paid), 'All time']]
    .map(k => '<div class="kpi ' + k[0] + '"><span>' + k[1] + '</span><b>' + k[2] + '</b><span>' + k[3] + '</span></div>').join('') + '</div>';
  if (plainLeft) { b += '<form method="post" action="/admin/encrypt" class="card row">' + hidden(ctx.me) + '<span>' + plainLeft + ' older record(s) are stored without encryption.</span><button class="btn sm">Encrypt them now</button></form>'; }
  if (!mailReady(env)) { b += note('Email sign-in codes are off until the mailer is connected. Until then, use “Make sign-in link” on a contractor and text it to them.' + (env.DEMO_MODE === '1' ? ' Demo accounts (@example.com) see their code on screen.' : ''), 'demo'); }
  b += '<div class="card scroll"><h2>Recent activity</h2><table><tbody>' + (ev.map(e => '<tr><td class="muted">' + esc(e.at) + ' UTC</td><td>' + esc(e.actor || '') + '</td><td>' + esc(e.kind.replace(/_/g, ' ')) + (e.lead_id ? ' · ' + esc(e.lead_id) : '') + '</td><td>' + esc(e.detail || '') + '</td></tr>').join('') || '<tr><td>No activity yet.</td></tr>') + '</tbody></table></div>';
  return html(shell(ctx, 'Admin', b, 'admin'));
}

async function adminContractors(ctx, msg, err) {
  const env = ctx.env, me = ctx.me;
  const rows = (await env.DB.prepare("SELECT c.*, (SELECT COUNT(*) FROM jobs WHERE contractor_id = c.id) jobs, (SELECT COALESCE(SUM(amount_cents),0) FROM invoices WHERE contractor_id = c.id AND status IN ('open','zelle_sent','processing')) owed FROM contractors c ORDER BY c.active DESC, c.is_admin, c.name").all()).results;
  let b = '<p class="eyebrow">Admin</p><h1>Contractors</h1>' + adminNav('/admin/contractors') + note(msg) + note(err, 'err');
  b += '<div class="card scroll"><table><thead><tr><th>Name</th><th>Business</th><th>Email</th><th>Trade</th><th class="r">Jobs</th><th class="r">Owes</th><th></th></tr></thead><tbody>' + rows.map(c =>
    '<tr><td><b>' + esc(c.name) + '</b>' + (c.is_admin ? ' <span class="chip">admin</span>' : '') + (c.active ? '' : ' <span class="chip void">off</span>') + '</td><td>' + esc(c.business || '') + '</td><td>' + esc(c.email) + '</td><td>' + esc(c.trade || '') + '</td><td class="r">' + c.jobs + '</td><td class="r">' + money(c.owed) + '</td><td class="r"><a class="btn ghost sm" href="/admin/contractors/' + c.id + '">Edit</a></td></tr>').join('') + '</tbody></table></div>';
  b += '<form method="post" class="card stack" style="max-width:none"><h2>Add a contractor</h2><p class="muted">They sign in with this email. Nothing is sent to them until you make a sign-in link or they ask for a code.</p>' + hidden(me) +
    '<div class="grid2"><label>Name<input name="name" required maxlength="100"></label><label>Business<input name="business" maxlength="120"></label><label>Email<input name="email" type="email" required maxlength="200"></label><label>Phone<input name="phone" maxlength="40"></label><label>Trade<input name="trade" maxlength="80"></label>' +
    '<label>Language<select name="lang">' + opt('en', 'English', 'en') + opt('es', 'Español', '') + '</select></label></div><div><button class="btn">Add contractor</button></div></form>';
  return html(shell(ctx, 'Contractors', b, 'admin'));
}
function contractorFields(f) {
  return {name: clip(f.get('name'), 100), business: clip(f.get('business'), 120), email: normEmail(f.get('email')), phone: clip(f.get('phone'), 40), trade: clip(f.get('trade'), 80), lang: f.get('lang') === 'es' ? 'es' : 'en'};
}
async function adminAddContractor(ctx, f) {
  const c = contractorFields(f);
  if (!c.name || !validEmail(c.email)) { return adminContractors(ctx, '', 'Add a name and a valid email.'); }
  try {
    const r = await ctx.env.DB.prepare('INSERT INTO contractors (email, name, business, phone, trade, lang) VALUES (?, ?, ?, ?, ?, ?)').bind(c.email, c.name, c.business, c.phone, c.trade, c.lang).run();
    await logEvent(ctx.env, {contractor_id: r.meta.last_row_id, actor: ctx.me.email, kind: 'contractor_added', detail: c.name});
  } catch (e) { return adminContractors(ctx, '', 'That email is already on file.'); }
  return redirect('/admin/contractors?m=added');
}
async function adminContractor(ctx, id, msg, err, linkUrl) {
  const env = ctx.env, me = ctx.me;
  const c = await env.DB.prepare('SELECT * FROM contractors WHERE id = ?').bind(id).first();
  if (!c) { return notFound(ctx); }
  let b = '<p><a href="/admin/contractors">← Contractors</a></p><h1>' + esc(c.name) + '</h1>' + note(msg) + note(err, 'err');
  if (linkUrl) {
    b += '<div class="card stack" style="max-width:none"><h2>Sign-in link for ' + esc(c.name) + '</h2><p>Text or email this to them yourself. It signs them in once, works for ' + LINK_DAYS + ' days, and is shown only now.</p><p class="code" id="lnk">' + esc(linkUrl) + '</p>' +
      '<div><button type="button" class="btn sm" onclick="navigator.clipboard.writeText(document.getElementById(\'lnk\').textContent);this.textContent=\'Copied\'">Copy link</button></div></div>';
  }
  b += '<form method="post" class="card stack" style="max-width:none"><h2>Details</h2>' + hidden(me) +
    '<div class="grid2"><label>Name<input name="name" required maxlength="100" value="' + esc(c.name) + '"></label><label>Business<input name="business" maxlength="120" value="' + esc(c.business || '') + '"></label><label>Email<input name="email" type="email" required value="' + esc(c.email) + '"></label><label>Phone<input name="phone" value="' + esc(c.phone || '') + '"></label><label>Trade<input name="trade" value="' + esc(c.trade || '') + '"></label>' +
    '<label>Language<select name="lang">' + opt('en', 'English', c.lang) + opt('es', 'Español', c.lang) + '</select></label><label>Account<select name="active">' + opt('1', 'Active, can sign in', c.active) + opt('0', 'Turned off', c.active) + '</select></label></div>' +
    '<div><button class="btn">Save</button></div></form>';
  b += '<div class="card row"><form method="post" action="/admin/contractors/' + c.id + '/link" class="inline">' + hidden(me) + '<button class="btn ghost">Make sign-in link</button></form><a class="btn ghost" href="/admin/jobs?c=' + c.id + '">Their jobs</a><a class="btn ghost" href="/admin/jobs/new?c=' + c.id + '">Add a job for them</a></div>';
  return html(shell(ctx, c.name, b, 'admin'));
}
async function adminSaveContractor(ctx, id, f) {
  const env = ctx.env, c = contractorFields(f), active = f.get('active') === '0' ? 0 : 1;
  if (!c.name || !validEmail(c.email)) { return adminContractor(ctx, id, '', 'Add a name and a valid email.'); }
  if (Number(id) === ctx.me.id && !active) { return adminContractor(ctx, id, '', 'You can’t turn off your own account.'); }
  try { await env.DB.prepare('UPDATE contractors SET name = ?, business = ?, email = ?, phone = ?, trade = ?, lang = ?, active = ? WHERE id = ?').bind(c.name, c.business, c.email, c.phone, c.trade, c.lang, active, id).run(); }
  catch (e) { return adminContractor(ctx, id, '', 'That email belongs to another account.'); }
  if (!active) { await env.DB.prepare('DELETE FROM sessions WHERE contractor_id = ?').bind(id).run(); }
  await logEvent(env, {contractor_id: id, actor: ctx.me.email, kind: 'contractor_saved', detail: c.name + (active ? '' : ' (turned off)')});
  return redirect('/admin/contractors/' + id + '?m=saved');
}
async function adminMakeLink(ctx, id) {
  const env = ctx.env;
  const c = await env.DB.prepare('SELECT * FROM contractors WHERE id = ? AND active = 1').bind(id).first();
  if (!c) { return adminContractor(ctx, id, '', 'Turn the account on first.'); }
  const tok = rand(24);
  await env.DB.prepare('INSERT INTO links (token_hash, contractor_id, expires_at) VALUES (?, ?, ?)').bind(await sha(tok), id, now() + LINK_DAYS * 86400).run();
  await env.DB.prepare('DELETE FROM links WHERE expires_at < ? OR used = 1').bind(now()).run();
  await logEvent(env, {contractor_id: id, actor: ctx.me.email, kind: 'signin_link_made'});
  return adminContractor(ctx, id, '', '', proUrl(ctx.env, ctx.url) + '/link/' + tok);
}

async function adminJobs(ctx) {
  const env = ctx.env, cid = Number(ctx.url.searchParams.get('c')) || 0, bad = ctx.url.searchParams.get('s') === 'bad';
  // ?s=bad lists only bad-lead reports, newest first, so the to-do item opens straight onto them.
  const where = [], args = [];
  if (cid) { where.push('j.contractor_id = ?'); args.push(cid); }
  if (bad) { where.push("j.status = 'Bad lead'"); }
  const rows = (await env.DB.prepare('SELECT j.*, c.name cname, i.id inv_id, i.status inv_status, i.amount_cents inv_amount FROM jobs j JOIN contractors c ON c.id = j.contractor_id LEFT JOIN invoices i ON i.job_id = j.id' + (where.length ? ' WHERE ' + where.join(' AND ') : '') + ' ORDER BY ' + (bad ? 'j.updated_at DESC, ' : '') + 'j.id DESC LIMIT 300').bind(...args).all()).results;
  let b = '<p class="eyebrow">Admin</p><h1>Jobs</h1>' + adminNav('/admin/jobs') + note(ctx.flash);
  b += '<div class="row"><a class="btn" href="/admin/jobs/new' + (cid ? '?c=' + cid : '') + '">Add a job</a>' + (cid ? '<a href="/admin/jobs">Show all contractors</a>' : '') + (bad ? '<a href="/admin/jobs">Show all jobs</a>' : '<a href="/admin/jobs?s=bad">Bad-lead reports only</a>') + '</div>';
  b += '<div class="card scroll"><table><thead><tr><th>Lead</th><th>Job</th><th>Pro</th><th>Status</th><th>Sent</th><th class="r">Collected</th><th class="r">Fee</th><th></th></tr></thead><tbody>' + (rows.map(j =>
    '<tr><td><b>' + esc(j.lead_id || '#' + j.id) + '</b></td><td>' + esc(j.title) + '<br><span class="muted">' + esc([j.city, j.zip].filter(Boolean).join(' ')) + '</span></td><td>' + esc(j.cname) + '</td><td>' + chip(W.en, displayStatus(j)) + (j.status === 'New' && j.accepted_at ? '<br><span class="muted">Accepted ' + fmtDate(j.accepted_at, 'en') + '</span>' : '') + (j.status === 'Bad lead' && j.bad_reason ? '<br><span class="muted">' + esc(j.bad_reason) + '</span>' : '') + '</td><td>' + fmtDate(j.sent_on, 'en') + '</td><td class="r">' + (j.amount_cents ? money(j.amount_cents) : '—') + '</td><td class="r">' + (j.inv_id ? money(j.inv_amount) : '—') + '</td><td class="r"><a class="btn ghost sm" href="/admin/jobs/' + j.id + '">Edit</a></td></tr>').join('') || '<tr><td>No jobs yet.</td></tr>') + '</tbody></table></div>';
  return html(shell(ctx, 'Jobs', b, 'admin'));
}
async function adminJobForm(ctx, id, err) {
  const env = ctx.env, me = ctx.me;
  const j = id ? await env.DB.prepare('SELECT * FROM jobs WHERE id = ?').bind(id).first() : {contractor_id: Number(ctx.url.searchParams.get('c')) || 0, status: 'New', sent_on: today()};
  if (!j) { return notFound(ctx); }
  const pros = (await env.DB.prepare('SELECT id, name, business FROM contractors WHERE (active = 1 AND is_admin = 0) OR id = ? ORDER BY name').bind(j.contractor_id || 0).all()).results;
  const inv = id ? await env.DB.prepare('SELECT * FROM invoices WHERE job_id = ?').bind(id).first() : null;
  let b = '<p><a href="/admin/jobs">← Jobs</a></p><h1>' + (id ? esc(j.lead_id || 'Job #' + j.id) : 'Add a job') + '</h1>' + note(ctx.flash) + note(err, 'err') + (id ? await ratingLine(env, id) : '');
  b += '<form method="post" action="/admin/jobs' + (id ? '/' + id : '') + '" class="card stack" style="max-width:none">' + hidden(me) +
    '<div class="grid2"><label>Contractor<select name="contractor_id" required><option value=""></option>' + pros.map(p => opt(p.id, p.name + (p.business ? ' · ' + p.business : ''), j.contractor_id)).join('') + '</select></label>' +
    '<label>Lead ID (from the sheet)<input name="lead_id" maxlength="20" placeholder="DS-1001" value="' + esc(j.lead_id || '') + '"></label>' +
    '<label>Job<input name="title" required maxlength="140" placeholder="Leaning fence posts" value="' + esc(j.title || '') + '"></label><label>Trade<input name="trade" maxlength="80" value="' + esc(j.trade || '') + '"></label>' +
    '<label>Homeowner name<input name="homeowner_name" maxlength="100" value="' + esc(j.homeowner_name || '') + '"></label><label>Homeowner phone<input name="homeowner_phone" maxlength="40" value="' + esc(j.homeowner_phone || '') + '"></label>' +
    '<label>Homeowner email (lets them chat with the pro)<input name="homeowner_email" type="email" maxlength="200" value="' + esc(j.homeowner_email || '') + '"></label>' +
    '<label>Street address<input name="address" maxlength="160" value="' + esc(j.address || '') + '"></label><label>City<input name="city" maxlength="60" value="' + esc(j.city || '') + '"></label>' +
    '<label>ZIP<input name="zip" maxlength="10" value="' + esc(j.zip || '') + '"></label><label>Sent to pro on<input type="date" name="sent_on" value="' + esc(j.sent_on || '') + '"></label>' +
    '<label>Status<select name="status">' + STATUSES.map(s => opt(s, s === 'Won' ? 'Selected' : s === 'Lost' ? 'Not selected' : s, j.status)).join('') + '</select></label><label>Next step<input name="next_step" maxlength="120" value="' + esc(j.next_step || '') + '"></label>' +
    '<label>Amount collected (if selected)<input name="amount" inputmode="decimal" value="' + (j.amount_cents ? (j.amount_cents / 100) : '') + '"></label><label>Collected on<input type="date" name="collected_on" value="' + esc(j.collected_on || '') + '"></label>' +
    '<label>Bad lead reason<select name="bad_reason"><option value=""></option>' + BAD_REASONS.map(r => opt(r, r, j.bad_reason)).join('') + '</select></label></div>' +
    '<label>Details for the pro<textarea name="details" maxlength="1000">' + esc(j.details || '') + '</textarea></label>' +
    '<p class="muted">Saving a job as Selected with an amount makes its invoice (20% of the first $10,000 and 10% above), due 7 days after the invoice is made.</p><div><button class="btn">' + (id ? 'Save job' : 'Add job') + '</button></div></form>';
  if (inv) { b += '<div class="card row"><span>Invoice <b>' + invNo(inv.id) + '</b> · ' + money(inv.amount_cents) + ' · ' + esc(inv.status) + '</span><a class="btn ghost sm" href="/admin/invoices">Manage invoices</a></div>'; }
  if (id && (!inv || inv.status !== 'paid')) { b += '<form method="post" action="/admin/jobs/' + id + '/delete" onsubmit="return confirm(\'Delete this job and its unpaid invoice?\')">' + hidden(me) + '<button class="btn danger sm">Delete job</button></form>'; }
  if (id) {
    const ev = (await env.DB.prepare('SELECT * FROM events WHERE job_id = ? ORDER BY id DESC LIMIT 20').bind(id).all()).results;
    if (ev.length) { b += '<div class="card scroll"><h2>History</h2><table><tbody>' + ev.map(e => '<tr><td class="muted">' + esc(e.at) + ' UTC</td><td>' + esc(e.actor || '') + '</td><td>' + esc(e.kind.replace(/_/g, ' ')) + '</td><td>' + esc(e.detail || '') + '</td></tr>').join('') + '</tbody></table></div>'; }
  }
  return html(shell(ctx, 'Job', b, 'admin'));
}
async function adminSaveJob(ctx, id, f) {
  const env = ctx.env;
  const v = {contractor_id: Number(f.get('contractor_id')) || 0, lead_id: clip(f.get('lead_id'), 20).toUpperCase() || null, title: clip(f.get('title'), 140), trade: clip(f.get('trade'), 80),
    homeowner_name: clip(f.get('homeowner_name'), 100), homeowner_phone: clip(f.get('homeowner_phone'), 40), address: clip(f.get('address'), 160), city: clip(f.get('city'), 60), zip: clip(f.get('zip'), 10),
    sent_on: isDate(f.get('sent_on')) ? f.get('sent_on') : today(), status: STATUSES.indexOf(f.get('status')) >= 0 ? f.get('status') : 'New', next_step: clip(f.get('next_step'), 120) || null,
    amount_cents: cents(f.get('amount')) || null, collected_on: isDate(f.get('collected_on')) ? f.get('collected_on') : null, bad_reason: BAD_REASONS.indexOf(f.get('bad_reason')) >= 0 ? f.get('bad_reason') : null, details: clip(f.get('details'), 1000)};
  const pro = v.contractor_id && await env.DB.prepare('SELECT id FROM contractors WHERE id = ?').bind(v.contractor_id).first();
  if (!pro || !v.title) { return adminJobForm(ctx, id, 'Pick a contractor and name the job.'); }
  if (v.status === 'Won' && !v.amount_cents) { return adminJobForm(ctx, id, 'A selected job needs the amount collected.'); }
  if (v.status === 'Won' && !v.collected_on) { v.collected_on = today(); }
  const old = id ? await env.DB.prepare('SELECT j.*, i.status inv_status FROM jobs j LEFT JOIN invoices i ON i.job_id = j.id WHERE j.id = ?').bind(id).first() : null;
  if (id && !old) { return notFound(ctx); }
  if (old && old.inv_status === 'paid' && (v.status !== 'Won' || v.amount_cents !== old.amount_cents || v.contractor_id !== old.contractor_id)) { return adminJobForm(ctx, id, 'This job’s fee is already paid, so its status, amount and contractor are locked.'); }
  const cols = ['contractor_id', 'lead_id', 'title', 'trade', 'homeowner_name', 'homeowner_phone', 'address', 'city', 'zip', 'sent_on', 'status', 'next_step', 'amount_cents', 'collected_on', 'bad_reason', 'details'];
  try {
    if (id) {
      await env.DB.prepare('UPDATE jobs SET ' + cols.map(c => c + ' = ?').join(', ') + ', updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(...cols.map(c => v[c]), id).run();
    } else {
      const r = await env.DB.prepare('INSERT INTO jobs (' + cols.join(', ') + ') VALUES (' + cols.map(() => '?').join(', ') + ')').bind(...cols.map(c => v[c])).run();
      id = r.meta.last_row_id;
    }
  } catch (e) { return adminJobForm(ctx, old ? id : 0, 'That lead ID is already used on another job.'); }
  await setHomeowner(env, id, f.get('homeowner_email'));
  await logEvent(env, {contractor_id: v.contractor_id, job_id: id, actor: ctx.me.email, kind: old ? 'job_saved' : 'job_added', detail: (v.status === 'Won' ? 'Selected' : v.status === 'Lost' ? 'Not selected' : v.status) + (v.amount_cents ? ' ' + money(v.amount_cents) : '')});
  if (v.status === 'Won') { await ensureInvoice(env, Object.assign({id: Number(id)}, v), ctx.me.email); }
  else if (old) { await env.DB.prepare("UPDATE invoices SET status = 'void' WHERE job_id = ? AND status IN ('open','zelle_sent')").bind(id).run(); }
  return redirect('/admin/jobs/' + id + '?m=saved');
}
async function adminDeleteJob(ctx, id) {
  const env = ctx.env;
  const inv = await env.DB.prepare('SELECT * FROM invoices WHERE job_id = ?').bind(id).first();
  if (inv && inv.status === 'paid') { return adminJobForm(ctx, id, 'Paid jobs can’t be deleted.'); }
  await env.DB.batch([env.DB.prepare('DELETE FROM invoices WHERE job_id = ?').bind(id), env.DB.prepare('DELETE FROM ratings WHERE job_id = ?').bind(id), env.DB.prepare('DELETE FROM jobs WHERE id = ?').bind(id)]);
  await logEvent(env, {job_id: id, actor: ctx.me.email, kind: 'job_deleted'});
  return redirect('/admin/jobs?m=deleted');
}
async function adminInvoices(ctx, msg) {
  const env = ctx.env, me = ctx.me;
  const rows = (await env.DB.prepare("SELECT i.*, c.name cname, j.lead_id, j.title FROM invoices i JOIN contractors c ON c.id = i.contractor_id LEFT JOIN jobs j ON j.id = i.job_id ORDER BY CASE i.status WHEN 'zelle_sent' THEN 0 WHEN 'open' THEN 1 WHEN 'processing' THEN 2 ELSE 3 END, i.id DESC LIMIT 300").all()).results;
  let b = '<p class="eyebrow">Admin</p><h1>Invoices</h1>' + adminNav('/admin/invoices') + note(msg || ctx.flash);
  b += '<div class="card scroll"><table><thead><tr><th>Invoice</th><th>Pro</th><th>Job</th><th>Status</th><th>Due / paid</th><th class="r">Amount</th><th>Actions</th></tr></thead><tbody>' + (rows.map(i => {
    let act = '';
    if (i.status === 'open' || i.status === 'zelle_sent' || i.status === 'processing') {
      act = '<form method="post" action="/admin/invoices/' + i.id + '" class="row">' + hidden(me) + '<select name="method" style="min-height:36px">' + (i.status === 'zelle_sent' ? opt('zelle', 'Zelle', 'zelle') : '') + opt('stripe', 'Stripe', i.method || 'stripe') + opt('cash', 'Cash', i.method) + opt('check', 'Check', i.method) + opt('other', 'Other', i.method) + '</select><button class="btn sm" name="action" value="paid">Mark paid</button><button class="btn ghost sm" name="action" value="void">Cancel</button>' + (i.status === 'open' ? '<a class="btn ghost sm" href="/admin/invoices/' + i.id + '/reminder">Reminder</a>' : '') + '</form>';
    } else { act = '<form method="post" action="/admin/invoices/' + i.id + '">' + hidden(me) + '<button class="btn ghost sm" name="action" value="reopen">Reopen</button></form>'; }
    return '<tr><td><b>' + invNo(i.id) + '</b></td><td>' + esc(i.cname) + '</td><td>' + esc((i.lead_id ? i.lead_id + ' · ' : '') + (i.title || '')) + '</td><td>' + invChip(W.en, i, 'en') + (i.method ? '<br><span class="muted">' + esc(i.method) + '</span>' : '') + '</td><td>' + (i.status === 'paid' ? fmtDate(i.paid_at, 'en') : fmtDate(i.due_on, 'en')) + '</td><td class="r"><b>' + money(i.amount_cents) + '</b></td><td>' + act + '</td></tr>';
  }).join('') || '<tr><td>No invoices yet. They appear when a job is marked Selected.</td></tr>') + '</tbody></table></div>';
  return html(shell(ctx, 'Invoices', b, 'admin'));
}
async function adminInvoiceAction(ctx, id, f) {
  const env = ctx.env, a = f.get('action'), method = ['zelle', 'cash', 'check', 'stripe', 'other'].indexOf(f.get('method')) >= 0 ? f.get('method') : 'other';
  const inv = await env.DB.prepare('SELECT * FROM invoices WHERE id = ?').bind(id).first();
  if (!inv) { return notFound(ctx); }
  if (a === 'paid') { await env.DB.prepare("UPDATE invoices SET status = 'paid', method = ?, paid_at = ? WHERE id = ?").bind(method, today(), id).run(); }
  else if (a === 'void') { await env.DB.prepare("UPDATE invoices SET status = 'void' WHERE id = ?").bind(id).run(); }
  else if (a === 'reopen') { await env.DB.prepare("UPDATE invoices SET status = 'open', paid_at = NULL, method = NULL WHERE id = ?").bind(id).run(); }
  else { return adminInvoices(ctx); }
  await logEvent(env, {contractor_id: inv.contractor_id, job_id: inv.job_id, invoice_id: id, actor: ctx.me.email, kind: 'invoice_' + a, detail: invNo(id) + (a === 'paid' ? ' by ' + method : '')});
  return redirect('/admin/invoices?m=' + a);
}

// ---------- sign-in pages ----------
function signinPage(ctx, err) {
  const t = ctx.t, site = ctx.env.SITE_URL || 'https://downstreetleads.com/pro/';
  const adm = ctx.mode === 'admin';
  const b = '<div class="card stack" style="max-width:520px;align-self:center;width:100%;gap:16px"><p class="eyebrow">' + (adm ? 'Downstreet admin' : t.portal) + '</p><h1 style="font-size:40px">' + (adm ? 'Staff sign-in' : t.signinH) + '</h1><p style="color:var(--body)">' + (adm ? 'Enter your Downstreet staff email. We\u2019ll email you a 6-digit code, then ask for your passkey or authenticator app.' : t.signinP) + '</p>' + note(ctx.flash) + note(err, 'err') +
    '<form method="post" action="/signin" class="stack"><label>' + t.email + '<input type="email" name="email" required autocomplete="email" maxlength="200"></label><div><button class="btn">' + t.sendCode + '</button></div></form>' +
    (adm ? '</div>' : '<p class="muted">' + t.notPro + ' <a href="' + esc(ctx.lang === 'es' ? site.replace(/\/pro\/?$/, '/es/pro/') + 'recibir-clientes/' : site + 'get-leads/') + '">' + t.apply + '</a></p></div>');
  return html(shell(ctx, t.signin, b));
}
function codePage(ctx, email, err, demo) {
  const t = ctx.t;
  const b = '<div class="card stack" style="max-width:520px;align-self:center;width:100%;gap:16px"><p class="eyebrow">' + (ctx.mode === 'admin' ? 'Downstreet admin' : t.portal) + '</p><h1 style="font-size:40px">' + t.codeH + '</h1><p style="color:var(--body)">' + esc(tpl(t.codeP, {email: email})) + '</p>' +
    (demo ? '<p class="note demo">' + tpl(t.demoCode, {code: '<b>' + demo + '</b>'}) + '</p>' : '') + note(err, 'err') +
    '<form method="post" action="/signin/verify" class="stack"><input type="hidden" name="email" value="' + esc(email) + '"><label>' + t.code + '<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,7}" maxlength="7" required autofocus style="font-size:24px;letter-spacing:.3em;max-width:220px"></label><div><button class="btn">' + t.verify + '</button></div></form>' +
    '<form method="post" action="/signin"><input type="hidden" name="email" value="' + esc(email) + '"><button class="btn ghost sm">' + t.newCode + '</button></form></div>';
  return html(shell(ctx, t.codeH, b));
}
async function postSignin(ctx, f) {
  const t = ctx.t, env = ctx.env, email = normEmail(f.get('email'));
  if (!validEmail(email)) { return signinPage(ctx, t.badEmail); }
  const demoOk = /@example\.com$/.test(email) && (await demoAllowed(env));
  if (!mailReady(env) && !demoOk) { return signinPage(ctx, t.mailOff); }
  const ip = ctx.req.headers.get('CF-Connecting-IP') || '';
  await env.DB.prepare('DELETE FROM codes WHERE created_at < ?').bind(now() - 86400).run();
  let c = await env.DB.prepare('SELECT * FROM contractors WHERE email = ? AND active = 1').bind(email).first();
  if (!allowedHere(env, c)) { c = null; } // staff sign in on the admin site, pros on the pro site
  const code = code6(), salt = rand(8);
  // Every request is counted, even for unknown emails, so the page looks the same either way.
  // Count and store in one statement, so a burst of parallel requests can't slip past the hourly limit.
  const ins = await env.DB.prepare('INSERT INTO codes (email, ip, salt, code_hash, expires_at, created_at) SELECT ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM codes WHERE email = ? AND created_at > ?) < 5 AND (? = \'\' OR (SELECT COUNT(*) FROM codes WHERE ip = ? AND created_at > ?) < 15)')
    .bind(email, ip, salt, c ? await keyedHash(env, salt + code) : 'none', now() + CODE_MIN * 60, now(), email, now() - 3600, ip, ip, now() - 3600).run();
  if (!ins.meta.changes) { return codePage(ctx, email, t.tooMany); }
  if (!c) { return codePage(ctx, email); }
  if (demoOk) { return codePage(ctx, email, '', code); }
  const subject = c.lang === 'es' ? 'Su código de Downstreet Pro: ' + code : 'Your Downstreet Pro code: ' + code;
  const body = (c.lang === 'es' ? 'Hola ' + c.name + ',\n\nSu código para entrar al portal de Downstreet Pro es ' + code + '. Sirve por 10 minutos.\n\nSi usted no lo pidió, puede ignorar este correo.' :
    'Hi ' + c.name + ',\n\nYour code to sign in to the Downstreet Pro portal is ' + code + '. It works for 10 minutes.\n\nIf you didn’t ask for it, you can ignore this email.') + '\n\nDownstreet Pro\n' + ctx.url.origin;
  const ok = await sendMail(env, c.email, subject, body);
  if (!ok) { console.error('mail failed for contractor', c.id); return codePage(ctx, email, t.tryAgain); }
  return codePage(ctx, email);
}
async function postVerify(ctx, f) {
  const t = ctx.t, env = ctx.env, email = normEmail(f.get('email')), code = String(f.get('code') || '').replace(/\D/g, '');
  const row = await env.DB.prepare('SELECT * FROM codes WHERE email = ? AND used = 0 ORDER BY id DESC LIMIT 1').bind(email).first();
  if (!row || row.code_hash === 'none') { return codePage(ctx, email, t.wrongCode); }
  // Claim one of the 5 tries before checking, in one statement, so parallel guesses can't get extra tries.
  const claim = await env.DB.prepare('UPDATE codes SET tries = tries + 1 WHERE id = ? AND used = 0 AND tries < 5 AND expires_at >= ?').bind(row.id, now()).run();
  if (!claim.meta.changes) { return codePage(ctx, email, t.expired); }
  if (code.length !== 6 || !(await hashMatches(env, row.salt + code, row.code_hash))) {
    return codePage(ctx, email, row.tries + 1 >= 5 ? t.expired : t.wrongCode);
  }
  const won = await env.DB.prepare('UPDATE codes SET used = 1 WHERE id = ? AND used = 0').bind(row.id).run();
  if (!won.meta.changes) { return codePage(ctx, email, t.expired); } // the same code can't be used twice, even at the same moment
  await env.DB.prepare('UPDATE codes SET used = 1 WHERE email = ?').bind(email).run();
  const c = await env.DB.prepare('SELECT * FROM contractors WHERE email = ? AND active = 1').bind(email).first();
  if (!c) { return signinPage(ctx, t.wrongCode); }
  await logEvent(env, {contractor_id: c.id, actor: c.email, kind: 'signed_in', detail: 'email code'});
  return startSession(env, c.id, '/', ctx.req);
}
async function linkPage(ctx, tok, post) {
  const t = ctx.t, env = ctx.env;
  const row = /^[a-f0-9]{48}$/.test(tok) ? await env.DB.prepare('SELECT l.*, c.name FROM links l JOIN contractors c ON c.id = l.contractor_id WHERE l.token_hash = ? AND c.active = 1').bind(await sha(tok)).first() : null;
  if (!row || row.used || row.expires_at < now()) { return signinPage(ctx, t.linkBad); }
  if (!post) {
    // A button press, so email and text link previews can't use up the link.
    const b = '<div class="card stack" style="max-width:520px;align-self:center;width:100%;gap:16px"><p class="eyebrow">' + t.portal + '</p><h1 style="font-size:40px">' + esc(tpl(t.linkH, {name: row.name})) + '</h1><p style="color:var(--body)">' + t.linkP + '</p>' +
      '<form method="post"><input type="hidden" name="go" value="1"><button class="btn">' + t.linkGo + '</button></form></div>';
    return html(shell(ctx, t.signin, b));
  }
  const r = await env.DB.prepare('UPDATE links SET used = 1 WHERE token_hash = ? AND used = 0').bind(row.token_hash).run();
  if (!r.meta.changes) { return signinPage(ctx, t.linkBad); }
  await logEvent(env, {contractor_id: row.contractor_id, kind: 'signed_in', detail: 'sign-in link'});
  return startSession(env, row.contractor_id, '/', ctx.req);
}
// Which front door this is. The admin site (ADMIN_SITE=1) lets only admins in and shows only admin pages;
// the pro site (PRO_ONLY=1) has no admin pages and no admin sign-in. Both use the same database.
// With neither set, one site does both (used by the local tests).
function siteMode(env) { return env.ADMIN_SITE === '1' ? 'admin' : env.PRO_ONLY === '1' ? 'pro' : 'both'; }
function allowedHere(env, c) { const m = siteMode(env); return !!c && !(m === 'admin' && !c.is_admin) && !(m === 'pro' && c.is_admin); }
function proUrl(env, url) { return String(env.PRO_URL || url.origin).replace(/\/$/, ''); }
function notFound(ctx) { return html(shell(ctx, '404', '<h1>404</h1><p>' + ctx.t.notFound + '</p><p><a href="/">' + ctx.t.jobs + '</a></p>'), 404); }

// ---------- router ----------
async function route(req, env) {
  const url = new URL(req.url), p = url.pathname.replace(/\/+$/, '') || '/', M = req.method;
  if (p === '/robots.txt') { return new Response('User-agent: *\nDisallow: /\n', {headers: {'Content-Type': 'text/plain'}}); }
  if (p === '/favicon.ico') { return new Response(null, {status: 204}); }
  if (M === 'POST' && Number(req.headers.get('Content-Length') || 0) > (p === '/sync/import' ? 2000000 : 100000)) { return new Response('Too large', {status: 413}); }
  const pub = await phonePublic(req, p);
  if (pub) { return pub; }

  // Mailer pickup: the Apps Script mailer fetches one message by its id, once, within 10 minutes.
  let m = p.match(/^\/mail\/outbox\/([a-f0-9]{48})$/);
  if (m && M === 'GET') {
    const row = await env.DB.prepare('SELECT * FROM outbox WHERE id = ? AND created_at > ?').bind(m[1], now() - 600).first();
    await env.DB.prepare('DELETE FROM outbox WHERE id = ?').bind(m[1]).run();
    return row ? json({to: row.to_email, subject: row.subject, body: row.body}) : json({error: 'gone'}, 404);
  }
  if (p === '/stripe/webhook' && M === 'POST') {
    if (!env.STRIPE_WEBHOOK_SECRET) { return json({error: 'off'}, 404); }
    const payload = await req.text();
    if (!(await verifyStripeSig(env, payload, req.headers.get('Stripe-Signature')))) { return json({error: 'bad signature'}, 400); }
    const ev = JSON.parse(payload);
    if (['checkout.session.completed', 'checkout.session.async_payment_succeeded'].indexOf(ev.type) >= 0) { await settleSession(env, ev.data.object, 'stripe'); }
    if (ev.type === 'checkout.session.async_payment_failed') {
      const id = Number(ev.data.object.metadata && ev.data.object.metadata.invoice_id);
      if (id) { await env.DB.prepare("UPDATE invoices SET status = 'open' WHERE id = ? AND status = 'processing'").bind(id).run(); }
    }
    return json({received: true});
  }

  const sr = await syncRoute(req, env, p, M);
  if (sr) { return sr; }

  let me = await loadSession(req, env);
  const mode = siteMode(env);
  if (me && !allowedHere(env, me)) { me = null; }
  let lang = cookie(req, 'ds_l'); if (lang !== 'es' && lang !== 'en') { lang = me && me.lang === 'es' ? 'es' : 'en'; }
  const ctx = {req: req, env: env, url: url, me: me, lang: lang, t: W[lang], stripeTest: /^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY || '')};
  const mk = url.searchParams.get('m');
  const FL = {won: tpl(ctx.t.savedWon, {fee: money(Number(url.searchParams.get('f')) || 0), date: fmtDate(url.searchParams.get('d'), lang)}), ok: ctx.t.saved, bad: ctx.t.savedBad,
    added: 'Contractor added.', saved: 'Saved.', deleted: 'Deleted.', paid: 'Marked paid.', void: 'Invoice canceled.', reopen: 'Invoice reopened.', signedout: '', again: ctx.t.expiredSession, accepted: acceptedFlash(lang), given: 'Job sent. It’s in the pro’s portal now. Give them a call or text so they know.', takenback: 'Taken back. The request is waiting again.'};
  ctx.flash = mk && FL[mk] != null ? FL[mk] : '';
  ctx.mode = mode;
  if (mode === 'admin' && ['/', '/signin', '/signin/verify', '/signout', '/lang'].indexOf(p) < 0 && p.indexOf('/admin') !== 0) { return notFound(ctx); }
  if (mode === 'pro' && p.indexOf('/admin') === 0) { return notFound(ctx); }

  let form = null;
  if (M === 'POST') {
    const origin = req.headers.get('Origin');
    if (origin && origin !== 'null' && origin !== url.origin) { return html('Forbidden', 403); }
    try { form = await req.formData(); } catch (e) { form = new FormData(); }
  }
  if (p === '/lang') {
    const to = url.searchParams.get('to') === 'es' ? 'es' : 'en';
    if (me) { await env.DB.prepare('UPDATE contractors SET lang = ? WHERE id = ?').bind(to, me.id).run(); }
    return redirect(safeBack(url.searchParams.get('back')), {'Set-Cookie': 'ds_l=' + to + '; Path=/; Secure; SameSite=Lax; Max-Age=31536000'});
  }
  if (p === '/signin') { return M === 'POST' ? postSignin(ctx, form) : (me ? redirect('/') : signinPage(ctx)); }
  if (p === '/signin/verify' && M === 'POST') { return postVerify(ctx, form); }
  m = p.match(/^\/link\/([a-f0-9]+)$/);
  if (m) { return linkPage(ctx, m[1], M === 'POST'); }
  if (p === '/pay/done' && me) {
    const sid = url.searchParams.get('session_id') || '';
    if (env.STRIPE_SECRET_KEY && /^cs_[A-Za-z0-9_]+$/.test(sid)) {
      try {
        const s = await stripe(env, 'GET', 'checkout/sessions/' + sid);
        const inv = await env.DB.prepare('SELECT * FROM invoices WHERE id = ? AND contractor_id = ?').bind(Number(s.metadata && s.metadata.invoice_id) || 0, me.id).first();
        if (inv) { const done = await settleSession(env, s, me.email); return pageInvoice(ctx, inv.id, done && done.status === 'paid' ? ctx.t.paidNow : (done && done.status === 'processing' ? ctx.t.procMsg : '')); }
      } catch (e) { console.error(e); }
    }
    return redirect('/invoices');
  }
  const ho = await homeRoute(ctx, p, M, form);
  if (ho) { return ho; }
  if (!me) { return M === 'GET' && p !== '/' ? redirect('/signin?m=again') : (M === 'GET' ? signinPage(ctx) : redirect('/signin')); }
  if (M === 'POST' && !safeEqual(form.get('csrf') || '', me.csrf)) { return redirect('/signin?m=again'); }

  const mr = await mfaRoute(ctx, p, M, form);
  if (mr) { return mr; }
  const hr = await hubRoute(ctx, p, M, form);
  if (hr) { return hr; }
  const dr = await duesRoute(ctx, p, M);
  if (dr) { return dr; }
  const xr = await extRoute(ctx, p, M, form);
  if (xr) { return xr; }
  const pr = await phoneRoute(ctx, p, M, form);
  if (pr) { return pr; }
  const cr = await chatRoute(ctx, p, M, form);
  if (cr) { return cr; }
  const tr = await todoRoute(ctx, p, M, form);
  if (tr) { return tr; }

  if (p === '/signout' && M === 'POST') {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(me.token_hash).run();
    return redirect('/signin', {'Set-Cookie': 'ds_s=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'});
  }
  if (p === '/') { return redirect(me.is_admin ? '/admin' : '/jobs'); }
  if (p === '/jobs') { return pageJobs(ctx); }
  m = p.match(/^\/jobs\/(\d+)$/);
  if (m) {
    if (M === 'POST') { return postJob(ctx, Number(m[1]), form); }
    const msg = mk === 'won' || mk === 'ok' || mk === 'bad' ? ctx.flash : '';
    ctx.flash = ''; return pageJob(ctx, Number(m[1]), msg);
  }
  if (p === '/invoices') { return pageInvoices(ctx); }
  m = p.match(/^\/invoices\/(\d+)(?:\/(stripe|zelle))?$/);
  if (m) {
    const id = Number(m[1]);
    if (M === 'POST' && m[2] === 'stripe') { return postStripe(ctx, id); }
    if (M === 'POST' && m[2] === 'zelle') { return redirect('/invoices/' + id); }
    return pageInvoice(ctx, id);
  }

  if (p.indexOf('/admin') === 0) {
    if (!me.is_admin) { return notFound(ctx); }
    ctx.t = W.en; ctx.lang = 'en';
    if (p === '/admin') { return adminOverview(ctx); }
    if (p === '/admin/encrypt' && M === 'POST') {
      const n = await encryptExisting(env);
      await logEvent(env, {actor: me.email, kind: 'encrypted_existing', detail: n + ' records'});
      return redirect('/admin?m=saved');
    }
    if (p === '/admin/contractors') { return M === 'POST' ? adminAddContractor(ctx, form) : adminContractors(ctx, ctx.flash); }
    m = p.match(/^\/admin\/contractors\/(\d+)(\/link)?$/);
    if (m) {
      if (M === 'POST') { return m[2] ? adminMakeLink(ctx, Number(m[1])) : adminSaveContractor(ctx, Number(m[1]), form); }
      const fl = ctx.flash; return adminContractor(ctx, Number(m[1]), fl);
    }
    if (p === '/admin/jobs') { return M === 'POST' ? adminSaveJob(ctx, 0, form) : adminJobs(ctx); }
    if (p === '/admin/jobs/new') { return adminJobForm(ctx, 0); }
    m = p.match(/^\/admin\/jobs\/(\d+)(\/delete)?$/);
    if (m) {
      if (M === 'POST') { return m[2] ? adminDeleteJob(ctx, Number(m[1])) : adminSaveJob(ctx, Number(m[1]), form); }
      return adminJobForm(ctx, Number(m[1]));
    }
    if (p === '/admin/invoices') { return adminInvoices(ctx); }
    m = p.match(/^\/admin\/invoices\/(\d+)$/);
    if (m && M === 'POST') { return adminInvoiceAction(ctx, Number(m[1]), form); }
  }
  return notFound(ctx);
}

export default {
  async fetch(req, env) {
    try { return await route(req, secureDB(env)); }
    catch (e) { console.error(e && e.stack || e); return new Response('Something went wrong. Please try again.', {status: 500, headers: {'Content-Type': 'text/plain; charset=utf-8'}}); }
  }
};

export {esc, html, shell, redirect, json, note, sha, rand, now, today, clip, normEmail, validEmail, money, fmtDate, opt, hidden, adminNav, logEvent, W, LINK_DAYS, demoAllowed, sendMail, mailReady, invNo, addDays, tpl, proUrl, siteMode};
