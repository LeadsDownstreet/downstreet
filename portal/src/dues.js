// Downstreet Pro portal, part 3: telling pros when an invoice is due.
// A notice on the pro's pages, an Overdue mark, and email reminders that start once the mailer is set up.
// Keep this file free of backticks.
import {endedNotice, endLapsed, xw} from './extensions.js';
import {esc, html, shell, redirect, note, hidden, money, fmtDate, today, logEvent, adminNav, sendMail, mailReady, invNo, addDays, tpl} from './worker.js';

export const DUE_DAYS = 7; // A fee is due 7 days after Downstreet's invoice (decided Dec 25).
const PORTAL = 'https://downstreet-portal.downstreetleads.workers.dev';
const RED = '#C2410C', AMBER = '#B45309';
const SOON_DAYS = 3; // 3 days or less left: the notice turns amber and asks for attention now.

const DW = {
  en: {
    one: 'You have an invoice due', many: 'You have {n} invoices due', late1: 'You have an overdue invoice', lateN: 'You have {n} overdue invoices',
    sub: 'Downstreet’s referral fee is due 7 days after we send the invoice. Pay by card or bank on the invoice.',
    left1: '1 day left', leftN: '{n} days left', today: 'Due today', late: 'Overdue by {n} days', lateOne: 'Overdue by 1 day', days1: '1 day', daysN: '{n} days', due: 'Due {date}', pay: 'Pay {amt}', overdue: 'Overdue',
    mSoon: 'Reminder: {no} for {amt} is due {date}', mToday: '{no} for {amt} is due today', mLate: '{no} for {amt} is overdue',
    mHi: 'Hi {name},', mBody1: 'Your Downstreet referral fee for {job} is {amt}. It’s due {date}.', mBodyLate: 'Your Downstreet referral fee for {job} is {amt}. It was due {date}, so it’s now {days} late.',
    soon1: 'Please pay your invoice soon', soonN: 'Please pay your {n} invoices soon', payNow: 'Pay {amt} now',
    subSoon: 'This needs your attention now. Paying on time keeps your agreement with Downstreet in good standing, and overdue fees put it at risk.',
    subLate: 'This is past due, so please pay it today. Overdue fees put your agreement with Downstreet at risk.',
    mSoonUrgent: 'Please pay soon: {no} for {amt} is due {date}',
    mPay: 'You can pay it by card or bank here:', mPaid: 'If you’ve already paid, thank you, and you can ignore this email.', mBye: 'Thanks,\nDownstreet'
  },
  es: {
    one: 'Tiene una factura por pagar', many: 'Tiene {n} facturas por pagar', late1: 'Tiene una factura vencida', lateN: 'Tiene {n} facturas vencidas',
    sub: 'La cuota de Downstreet vence 7 días después de que le mandamos la factura. Pague con tarjeta o banco en la factura.',
    left1: 'Queda 1 día', leftN: 'Quedan {n} días', today: 'Vence hoy', late: 'Vencida hace {n} días', lateOne: 'Vencida hace 1 día', days1: '1 día', daysN: '{n} días', due: 'Vence el {date}', pay: 'Pagar {amt}', overdue: 'Vencida',
    mSoon: 'Recordatorio: {no} por {amt} vence el {date}', mToday: '{no} por {amt} vence hoy', mLate: '{no} por {amt} está vencida',
    mHi: 'Hola, {name}:', mBody1: 'Su cuota de Downstreet por {job} es de {amt}. Vence el {date}.', mBodyLate: 'Su cuota de Downstreet por {job} es de {amt}. Venció el {date}, así que lleva {days} de retraso.',
    soon1: 'Por favor pague su factura pronto', soonN: 'Por favor pague sus {n} facturas pronto', payNow: 'Pagar {amt} ahora',
    subSoon: 'Esto requiere su atención ahora. Pagar a tiempo mantiene su acuerdo con Downstreet en buen estado, y las cuotas vencidas lo ponen en riesgo.',
    subLate: 'Esta factura ya venció, así que por favor páguela hoy. Las cuotas vencidas ponen en riesgo su acuerdo con Downstreet.',
    mSoonUrgent: 'Por favor pague pronto: {no} por {amt} vence el {date}',
    mPay: 'Puede pagarla con tarjeta o banco aquí:', mPaid: 'Si ya pagó, muchas gracias, y puede ignorar este correo.', mBye: 'Gracias,\nDownstreet'
  }
};

// Whole days from today (Fort Worth time) to the due date. Negative means late.
export function daysLeft(due) {
  if (!due) { return null; }
  const a = new Date(today() + 'T12:00:00Z'), b = new Date(String(due).slice(0, 10) + 'T12:00:00Z');
  if (isNaN(b)) { return null; }
  return Math.round((b - a) / 86400000);
}
export function isOverdue(i) { const d = daysLeft(i.due_on); return i.status === 'open' && d !== null && d < 0; }
export function isDueSoon(i) { const d = daysLeft(i.due_on); return i.status === 'open' && d !== null && d >= 0 && d <= SOON_DAYS; }
function whenText(d, lang) {
  const w = DW[lang] || DW.en;
  if (d === null) { return ''; }
  if (d < 0) { return d === -1 ? w.lateOne : tpl(w.late, {n: -d}); }
  if (d === 0) { return w.today; }
  return d === 1 ? w.left1 : tpl(w.leftN, {n: d});
}
// Short "· 3 days left" or "· Overdue by 2 days" for an open invoice.
export function dueWhen(i, lang) {
  if (i.status !== 'open') { return ''; }
  const d = daysLeft(i.due_on);
  if (d === null) { return ''; }
  return ' · <b' + (d < 0 ? ' style="color:' + RED + '"' : d <= SOON_DAYS ? ' style="color:' + AMBER + '"' : '') + '>' + esc(whenText(d, lang)) + '</b>';
}
// The status chip, with Overdue in place of Open once the date has passed.
export function invChip(t, i, lang) {
  if (isOverdue(i)) { return '<span class="chip" style="border-color:' + RED + ';color:' + RED + ';font-weight:700">' + esc((DW[lang] || DW.en).overdue) + '</span>'; }
  return '<span class="chip ' + esc(String(i.status).split(' ')[0]) + '">' + esc(t['i_' + i.status] || i.status) + '</span>';
}

// The notice a pro sees at the top of My jobs and Invoices while a fee is open.
export async function dueNotice(ctx) {
  const me = ctx.me, L = ctx.lang, w = DW[L] || DW.en;
  await endLapsed(ctx.env);
  const ended = await endedNotice(ctx);
  const rows = (await ctx.env.DB.prepare("SELECT i.*, j.lead_id, j.title, (SELECT status FROM extensions WHERE invoice_id = i.id) xstatus FROM invoices i LEFT JOIN jobs j ON j.id = i.job_id WHERE i.contractor_id = ? AND i.status = 'open' ORDER BY i.due_on, i.id").bind(me.id).all()).results;
  if (!rows.length) { return ended; }
  const late = rows.filter(isOverdue).length, soon = rows.filter(isDueSoon).length, urgent = late || soon;
  const head = late ? (late === 1 ? w.late1 : tpl(w.lateN, {n: late})) : soon ? (soon === 1 ? w.soon1 : tpl(w.soonN, {n: soon})) : (rows.length === 1 ? w.one : tpl(w.many, {n: rows.length}));
  const color = late ? RED : soon ? AMBER : 'var(--accent)';
  let b = ended + '<section class="card" role="' + (urgent ? 'alert' : 'status') + '" style="display:flex;flex-direction:column;gap:12px;border:2px solid ' + color + (urgent ? ';border-left-width:8px' : '') + '">' +
    '<h2 style="font-size:22px' + (urgent ? ';color:' + color : '') + '">' + esc(head) + '</h2>' +
    (urgent ? '<p style="margin:0;font-weight:600">' + esc(late ? w.subLate : w.subSoon) + '</p>' : '') +
    (rows.some(i => i.xstatus === 'approved' && (isDueSoon(i) || isOverdue(i))) ? '<p style="margin:0;font-weight:600">' + esc(xw(L).finalSoon) + '</p>' : '') + '<p class="muted">' + esc(w.sub) + '</p>';
  b += rows.map(i => {
    const d = daysLeft(i.due_on);
    return '<div class="row due-row" style="justify-content:space-between;border-top:1px solid var(--line);padding-top:12px">' +
      '<div style="display:flex;flex-direction:column;gap:4px"><span><b>' + invNo(i.id) + '</b> · ' + esc((i.lead_id ? i.lead_id + ' · ' : '') + (i.title || '')) + '</span>' +
      '<span><b style="font-size:20px">' + money(i.amount_cents) + '</b> · ' + esc(tpl(w.due, {date: fmtDate(i.due_on, L)})) + ' · <b' + (d !== null && d < 0 ? ' style="color:' + RED + '"' : d !== null && d <= SOON_DAYS ? ' style="color:' + AMBER + '"' : '') + '>' + esc(whenText(d, L)) + '</b></span></div>' +
      '<a class="btn sm" href="/invoices/' + i.id + '">' + esc(tpl(d !== null && d <= SOON_DAYS ? w.payNow : w.pay, {amt: money(i.amount_cents)})) + '</a></div>';
  }).join('');
  return b + '</section>';
}

// ---------- email reminders ----------
// One email per step, each sent once: 3 days before, on the day, the day after, then a week and two weeks late.
const STEPS = [['late14', -14], ['late7', -7], ['late1', -1], ['today', 0], ['soon', 3]];
function stepFor(d) { for (const s of STEPS) { if (s[1] < 0 ? d <= s[1] : d <= s[1] && d >= 0) { return s[0]; } } return null; }
export function reminderText(i, c) {
  const L = c.lang === 'es' ? 'es' : 'en', w = DW[L], d = daysLeft(i.due_on), no = invNo(i.id), amt = money(i.amount_cents), date = fmtDate(i.due_on, L);
  const job = (i.lead_id ? i.lead_id + ' ' : '') + (i.title ? '(' + i.title + ')' : '');
  const subject = d < 0 ? tpl(w.mLate, {no: no, amt: amt}) : d === 0 ? tpl(w.mToday, {no: no, amt: amt}) : tpl(d <= SOON_DAYS ? w.mSoonUrgent : w.mSoon, {no: no, amt: amt, date: date});
  const urge = (d < 0 ? [w.subLate, ''] : d <= SOON_DAYS ? [w.subSoon, ''] : []).concat(i.xstatus === 'approved' && d <= SOON_DAYS ? [xw(L).finalSoon, ''] : []);
  const body = [tpl(w.mHi, {name: (c.name || '').split(' ')[0]}), '', d < 0 ? tpl(w.mBodyLate, {job: job, amt: amt, date: date, days: d === -1 ? w.days1 : tpl(w.daysN, {n: -d})}) : tpl(w.mBody1, {job: job, amt: amt, date: date}), ''].concat(urge, [
    w.mPay, PORTAL + '/invoices/' + i.id, '', w.mPaid, '', w.mBye]).join('\n');
  return {subject: subject, body: body};
}
async function openWithPro(env, where, args) {
  return (await env.DB.prepare("SELECT i.*, j.lead_id, j.title, c.name cname, c.email cemail, c.lang clang, c.active cactive, (SELECT status FROM extensions WHERE invoice_id = i.id) xstatus FROM invoices i JOIN contractors c ON c.id = i.contractor_id LEFT JOIN jobs j ON j.id = i.job_id WHERE i.status = 'open'" + where).bind(...args).all()).results;
}
function realEmail(e) { return !!e && !/@example\.com$/i.test(e); }

// Runs once a day from the Worker's schedule. Sends nothing until the mailer (MAILER_URL or Resend) is set up.
export async function runReminders(env) {
  const out = {sent: 0, failed: 0, skipped: 0};
  out.ended = await endLapsed(env); // agreements whose extended due date passed unpaid
  if (!mailReady(env)) { out.note = 'mailer not set up'; return out; }
  for (const i of await openWithPro(env, ' AND i.due_on IS NOT NULL AND c.active = 1', [])) {
    const step = stepFor(daysLeft(i.due_on));
    if (!step || !realEmail(i.cemail)) { out.skipped++; continue; }
    if (await env.DB.prepare('SELECT 1 FROM reminders WHERE invoice_id = ? AND step = ?').bind(i.id, step).first()) { continue; }
    const m = reminderText(i, {name: i.cname, lang: i.clang});
    const ok = await sendMail(env, i.cemail, m.subject, m.body);
    if (ok) {
      await env.DB.prepare('INSERT OR IGNORE INTO reminders (invoice_id, step, sent_at) VALUES (?, ?, ?)').bind(i.id, step, new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC').run();
      await logEvent(env, {contractor_id: i.contractor_id, invoice_id: i.id, actor: 'reminder', kind: 'reminder_sent', detail: invNo(i.id) + ' ' + step});
      out.sent++;
    } else { out.failed++; }
  }
  return out;
}

// ---------- admin: preview or send a reminder ----------
async function adminReminder(ctx, id, msg, err) {
  const env = ctx.env, me = ctx.me;
  const i = (await env.DB.prepare('SELECT i.*, j.lead_id, j.title, c.name cname, c.email cemail, c.lang clang, (SELECT status FROM extensions WHERE invoice_id = i.id) xstatus FROM invoices i JOIN contractors c ON c.id = i.contractor_id LEFT JOIN jobs j ON j.id = i.job_id WHERE i.id = ?').bind(id).first());
  if (!i) { return null; }
  const sent = (await env.DB.prepare('SELECT step, sent_at FROM reminders WHERE invoice_id = ? ORDER BY sent_at').bind(id).all()).results;
  const m = reminderText(i, {name: i.cname, lang: i.clang}), d = daysLeft(i.due_on);
  let b = '<p><a href="/admin/invoices">← Invoices</a></p><p class="eyebrow">' + invNo(i.id) + '</p><h1>Payment reminder</h1>' + adminNav('/admin/invoices') + note(msg) + note(err, 'err');
  b += '<div class="card"><div class="meta"><span>Pro: <b>' + esc(i.cname) + '</b></span><span>' + money(i.amount_cents) + '</span><span>Due ' + fmtDate(i.due_on, 'en') + (i.status === 'open' && d !== null ? ' (' + esc(whenText(d, 'en')) + ')' : '') + '</span><span>Status: ' + esc(i.status) + '</span></div></div>';
  b += '<div class="card stack" style="max-width:none"><h2>The email ' + esc((i.cname || '').split(' ')[0]) + ' gets</h2><p class="muted">To ' + esc(i.cemail) + (i.clang === 'es' ? ', in Spanish' : '') + '</p>' +
    '<p><b>' + esc(m.subject) + '</b></p><pre style="white-space:pre-wrap;font:inherit;margin:0">' + esc(m.body) + '</pre></div>';
  b += '<div class="card stack" style="max-width:none"><h2>When reminders go out</h2><p>Once the email sender is set up, the portal emails the pro 3 days before the due date, on the due date, the day after, then 7 and 14 days late. Each one goes once, and they stop when the invoice is paid or canceled.</p>' +
    '<p>' + (sent.length ? 'Sent so far: ' + sent.map(s => esc(s.step) + ' (' + esc(s.sent_at) + ')').join(', ') : 'None sent for this invoice yet.') + '</p>' +
    (mailReady(env) ? '' : '<p class="note demo">The email sender isn’t set up yet, so no reminders go out. Pros still see the notice when they sign in.</p>') + '</div>';
  if (i.status === 'open') {
    b += '<form method="post" class="card row">' + hidden(me) + '<button class="btn"' + (mailReady(env) && realEmail(i.cemail) ? '' : ' disabled') + '>Send this reminder now</button><span class="muted">' +
      (!mailReady(env) ? 'Works once the email sender is set up.' : !realEmail(i.cemail) ? 'Test accounts don’t get email.' : 'Emails ' + esc(i.cemail) + ' right away.') + '</span></form>';
  }
  return html(shell(ctx, 'Reminder ' + invNo(i.id), b, 'admin'));
}
async function adminSendReminder(ctx, id) {
  const env = ctx.env;
  const i = (await openWithPro(env, ' AND i.id = ?', [id]))[0];
  if (!i) { return adminReminder(ctx, id, '', 'Only open invoices get reminders.'); }
  if (!mailReady(env)) { return adminReminder(ctx, id, '', 'The email sender isn’t set up yet.'); }
  if (!realEmail(i.cemail)) { return adminReminder(ctx, id, '', 'Test accounts don’t get email.'); }
  const m = reminderText(i, {name: i.cname, lang: i.clang});
  if (!(await sendMail(env, i.cemail, m.subject, m.body))) { return adminReminder(ctx, id, '', 'The email didn’t go through. Try again in a minute.'); }
  await env.DB.prepare('INSERT OR REPLACE INTO reminders (invoice_id, step, sent_at) VALUES (?, ?, ?)').bind(id, 'manual', new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC').run();
  await logEvent(env, {contractor_id: i.contractor_id, invoice_id: id, actor: ctx.me.email, kind: 'reminder_sent', detail: invNo(id) + ' manual'});
  return redirect('/admin/invoices/' + id + '/reminder?m=rsent');
}
export async function duesRoute(ctx, p, M) {
  if (!ctx.me || !ctx.me.is_admin) { return null; }
  const m = p.match(/^\/admin\/invoices\/(\d+)\/reminder$/);
  if (!m) { return null; }
  const id = Number(m[1]);
  if (M === 'POST') { return adminSendReminder(ctx, id); }
  return adminReminder(ctx, id, ctx.url.searchParams.get('m') === 'rsent' ? 'Reminder sent.' : '');
}
export function newDueDate() { return addDays(today(), DUE_DAYS); }
