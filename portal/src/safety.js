// Downstreet Pro portal: keeping many homeowner-pro chats manageable for one admin.
// 1. Report button: the pro or the homeowner picks a reason. The chat lands on the admin's to-do list.
// 2. Automatic flag: a message with swearing, in English or Spanish. Nothing else is flagged on its own, so swapping
//    phone numbers, talking by phone and quiet chats are all fine.
// 3. Chats close CLOSE_DAYS after the job ends, so old ones don't pile up.
// A chat needing the admin is one row in chat_alerts (one per job), and a trigger keeps the open count, so the to-do list reads it in one lookup.
// Messages stay encrypted on the server; reading a chat still needs the admin's second sign-in step and is logged. Keep this file free of backticks.
import {esc, redirect, note, clip, hidden, logEvent} from './worker.js';

export const CLOSE_DAYS = 14;

const SW = {
  en: {repH: 'Report a problem', repP: 'Downstreet reads this chat and gets back to you. The other person isn’t told.', reason: 'What’s wrong?', notePh: 'Anything Downstreet should know (optional)', send: 'Send report',
    sent: 'Thanks. Downstreet has your report and will look into it.', already: 'You reported this chat on {date}. Downstreet is looking into it.', pick: 'Pick a reason.',
    closesOn: 'This chat closes on {date}, {n} days after the job ended.', closedEnd: 'This chat closed {n} days after the job ended. You can still read it.',
    r: {rude: 'Rude, threatening or unsafe', noshow: 'Not answering or didn’t show up', price: 'Price or payment problem', scam: 'Looks like spam or a scam', other: 'Something else'}},
  es: {repH: 'Reportar un problema', repP: 'Downstreet lee este chat y le responde. A la otra persona no se le avisa.', reason: '¿Qué pasa?', notePh: 'Algo que Downstreet deba saber (opcional)', send: 'Enviar reporte',
    sent: 'Gracias. Downstreet recibió su reporte y lo va a revisar.', already: 'Usted reportó este chat el {date}. Downstreet lo está revisando.', pick: 'Elija un motivo.',
    closesOn: 'Este chat se cierra el {date}, {n} días después de terminar el trabajo.', closedEnd: 'Este chat se cerró {n} días después de terminar el trabajo. Todavía lo puede leer.',
    r: {rude: 'Grosero, amenazante o inseguro', noshow: 'No contesta o no llegó', price: 'Problema de precio o pago', scam: 'Parece spam o una estafa', other: 'Otra cosa'}}
};
const REASONS = ['rude', 'noshow', 'price', 'scam', 'other'];
const tp = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? '' : String(v[k])));
const ALERT_EN = {report_pro: 'Reported by the pro', report_homeowner: 'Reported by the homeowner', swearing: 'Swearing'};

function day(s, lang) {
  const d = new Date(String(s || '').replace(' ', 'T') + (String(s || '').indexOf('Z') < 0 ? 'Z' : ''));
  if (isNaN(d)) { return ''; }
  return d.toLocaleDateString(lang === 'es' ? 'es-US' : 'en-US', {month: 'short', day: 'numeric', timeZone: 'America/Chicago'});
}

// ---------- closing ----------
// Lost and bad-lead jobs close their chat right away, as before. A selected job's chat stays open CLOSE_DAYS after it ended.
export function chatOpen(job) {
  if (job.status === 'Bad lead' || job.status === 'Lost') { return false; }
  if (!job.ended_at) { return true; }
  const end = Date.parse(String(job.ended_at).replace(' ', 'T') + 'Z');
  return isNaN(end) || Date.now() < end + CLOSE_DAYS * 86400000;
}
export function closingNote(job, lang) {
  const w = SW[lang] || SW.en;
  if (!job.ended_at || job.status === 'Bad lead' || job.status === 'Lost') { return ''; }
  const end = Date.parse(String(job.ended_at).replace(' ', 'T') + 'Z');
  if (isNaN(end)) { return ''; }
  const at = new Date(end + CLOSE_DAYS * 86400000).toISOString();
  return note(esc(tp(chatOpen(job) ? w.closesOn : w.closedEnd, {date: day(at, lang), n: CLOSE_DAYS})), 'demo');
}

// ---------- alerts ----------
async function raise(env, jobId, reason) {
  // One row per chat. A new reason joins an open alert, or reopens a handled one.
  await env.DB.prepare("INSERT INTO chat_alerts (job_id, reasons) VALUES (?, ?) ON CONFLICT(job_id) DO UPDATE SET " +
    "reasons = CASE WHEN chat_alerts.handled_at IS NULL THEN (CASE WHEN instr(',' || chat_alerts.reasons || ',', ',' || excluded.reasons || ',') > 0 THEN chat_alerts.reasons ELSE chat_alerts.reasons || ',' || excluded.reasons END) ELSE excluded.reasons END, " +
    "opened_at = CASE WHEN chat_alerts.handled_at IS NULL THEN chat_alerts.opened_at ELSE CURRENT_TIMESTAMP END, handled_at = NULL, handled_by = NULL")
    .bind(jobId, reason).run();
}

// Swearing, in English and Spanish. Letters swapped for symbols (f*ck, sh!t, p3ndejo) still count.
// Mild words like damn, hell and crap are left out so everyday talk isn't flagged.
const SWEAR = /\b(f+[u*@]+c*k+(ing|in|er|ers|ed|s)?|motherf+[u*@]+c*k+(er|ers|ing)?|sh+[i*!1]+t+(ty|s|head)?|bullsh+[i*!1]+t|b+[i*!1]+t+c+h+(es|y)?|a+s+s+h+[o*0]+l+e+s?|bastards?|dickheads?|c+[u*]+n+t+s?|pricks?|wankers?|retards?|p+[u*]+t+[ao*@]+s?|hijos? de p+[u*]+t+a|p+[e*3]+n+d+[e*3]+j+[o*0a@]+s?|cabr[oó*0]+n(es|a)?|ching(a|ar|ada|ado|on|ue|ues)|chingad[ao]s?|vergas?|mierdas?|culer[oa]s?|pinches?|joder|jodid[oa]s?|mam[oó]n(es)?|maric[oó]n(es)?|gilipollas)\b/i;
function norm(s) { return String(s || '').replace(/[0]/g, 'o').replace(/[3]/g, 'e').replace(/[@]/g, 'a').replace(/[$]/g, 's'); }
export function hasSwearing(body) { return SWEAR.test(norm(body)) || SWEAR.test(String(body || '')); }

// Runs after each message is saved. The text is checked here, before it's encrypted, and never stored anywhere else.
export async function afterMessage(env, job, sender, body) {
  if (!hasSwearing(body)) { return; }
  await raise(env, job.id, 'swearing');
  await logEvent(env, {contractor_id: job.contractor_id, job_id: job.id, actor: 'auto', kind: 'chat_flagged', detail: 'swearing (' + (sender === 'pro' ? 'pro' : 'homeowner') + ')'});
}

// ---------- the report button ----------
export async function reportBox(ctx, job, role, csrf, base) {
  const w = SW[ctx.lang] || SW.en;
  const mine = await ctx.env.DB.prepare('SELECT r.created_at FROM chat_reports r JOIN chat_alerts a ON a.job_id = r.job_id AND a.handled_at IS NULL WHERE r.job_id = ? AND r.by_role = ? ORDER BY r.id DESC LIMIT 1').bind(job.id, role).first();
  if (mine) { return note(esc(tp(w.already, {date: day(mine.created_at, ctx.lang)})), 'demo'); }
  const flash = ctx.url.searchParams.get('reported') === '1' ? note(w.sent) : '';
  return flash + '<details class="card" id="report"><summary style="cursor:pointer;font-weight:700">' + w.repH + '</summary><form method="post" action="' + base + '/report" class="stack" style="max-width:none;margin-top:12px">' +
    '<input type="hidden" name="csrf" value="' + esc(csrf) + '"><p class="muted" style="margin:0">' + w.repP + '</p>' +
    '<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;margin-bottom:6px">' + w.reason + '</legend><div class="radios" style="flex-direction:column">' +
    REASONS.map(r => '<label><input type="radio" name="reason" value="' + r + '" required> ' + esc(w.r[r]) + '</label>').join('') + '</div></fieldset>' +
    '<label>' + w.notePh + '<textarea name="note" maxlength="500" style="min-height:70px"></textarea></label><div><button class="btn ghost">' + w.send + '</button></div></form></details>';
}
export async function saveReport(env, job, role, form, actor) {
  const reason = String(form.get('reason') || '');
  if (REASONS.indexOf(reason) < 0) { return false; }
  // At most 5 reports a day from one side of one chat, so the button can't flood the list.
  const n = await env.DB.prepare("SELECT COUNT(*) n FROM chat_reports WHERE job_id = ? AND by_role = ? AND created_at > datetime('now', '-1 day')").bind(job.id, role).first();
  if (n && n.n >= 5) { return true; }
  await env.DB.prepare('INSERT INTO chat_reports (job_id, by_role, reason, note) VALUES (?, ?, ?, ?)').bind(job.id, role, reason, clip(form.get('note'), 500) || null).run();
  await raise(env, job.id, 'report_' + role);
  await logEvent(env, {contractor_id: job.contractor_id, job_id: job.id, actor: actor, kind: 'chat_reported', detail: role + ': ' + SW.en.r[reason]});
  return true;
}

// ---------- admin ----------
export async function attentionPanel(ctx) {
  const env = ctx.env;
  const [open, done] = await env.DB.batch([
    env.DB.prepare('SELECT a.*, j.lead_id, j.title, j.status, c.name cname FROM chat_alerts a JOIN jobs j ON j.id = a.job_id JOIN contractors c ON c.id = j.contractor_id WHERE a.handled_at IS NULL ORDER BY a.opened_at LIMIT 100'),
    env.DB.prepare("SELECT a.*, j.lead_id, j.title, c.name cname FROM chat_alerts a JOIN jobs j ON j.id = a.job_id JOIN contractors c ON c.id = j.contractor_id WHERE a.handled_at IS NOT NULL AND a.handled_at > datetime('now', '-7 days') ORDER BY a.handled_at DESC LIMIT 20")]);
  const ids = open.results.map(a => a.job_id);
  const reps = ids.length ? (await env.DB.prepare('SELECT job_id, by_role, reason, note, created_at FROM chat_reports WHERE job_id IN (' + ids.map(() => '?').join(', ') + ') ORDER BY id DESC').bind(...ids).all()).results : [];
  let b = '<section class="stack" style="max-width:none" id="attention"><h2>Needs you (' + open.results.length + ')</h2>';
  b += '<p class="muted">Only chats that someone reported or that have swearing show here. Everything else, phone numbers and calls included, runs on its own.</p>';
  if (!open.results.length) { b += '<div class="card"><p style="margin:0">Nothing needs you. No reports or flags right now.</p></div>'; }
  b += open.results.map(a => {
    const rs = reps.filter(r => r.job_id === a.job_id && r.created_at >= a.opened_at.slice(0, 19));
    return '<div class="card stack" style="max-width:none"><div class="row" style="justify-content:space-between"><b>' + esc(a.lead_id || '#' + a.job_id) + ' · ' + esc(a.title || '') + '</b><span class="muted">Pro: ' + esc(a.cname) + ' · since ' + esc(day(a.opened_at, 'en')) + '</span></div>' +
      '<div class="row">' + a.reasons.split(',').map(r => '<span class="chip' + (r.indexOf('report') === 0 ? ' New' : '') + '">' + esc(ALERT_EN[r] || r) + '</span>').join('') + '</div>' +
      rs.map(r => '<p style="margin:0">' + (r.by_role === 'pro' ? 'Pro' : 'Homeowner') + ' reported: <b>' + esc(SW.en.r[r.reason] || r.reason) + '</b>' + (r.note ? ', “' + esc(r.note) + '”' : '') + ' <span class="muted">(' + esc(day(r.created_at, 'en')) + ')</span></p>').join('') +
      '<div class="row"><a class="btn sm" href="/admin/chats/' + a.job_id + '">Read chat</a><form method="post" action="/admin/chats/' + a.job_id + '/handled" class="inline">' + hidden(ctx.me) + '<button class="btn ghost sm">Mark handled</button></form></div></div>';
  }).join('');
  if (done.results.length) { b += '<details class="card"><summary style="cursor:pointer;font-weight:700">Handled in the last 7 days (' + done.results.length + ')</summary><table style="margin-top:10px"><tbody>' + done.results.map(a => '<tr><td><b>' + esc(a.lead_id || '#' + a.job_id) + '</b> ' + esc(a.cname) + '</td><td>' + esc(a.reasons.split(',').map(r => ALERT_EN[r] || r).join(', ')) + '</td><td class="muted">' + esc(a.handled_by || '') + ', ' + esc(day(a.handled_at, 'en')) + '</td></tr>').join('') + '</tbody></table></details>'; }
  return b + '</section>';
}
export async function markHandled(ctx, jobId) {
  const r = await ctx.env.DB.prepare('UPDATE chat_alerts SET handled_at = CURRENT_TIMESTAMP, handled_by = ? WHERE job_id = ? AND handled_at IS NULL').bind(ctx.me.email, jobId).run();
  if (r.meta.changes) { await logEvent(ctx.env, {job_id: jobId, actor: ctx.me.email, kind: 'chat_handled'}); }
  return redirect('/admin/chats?m=handled#attention');
}
export function reportRedirect(base) { return redirect(base + '?reported=1#report'); }

