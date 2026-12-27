// Downstreet Pro portal: more time on an invoice, and what happens when the extra time runs out.
// A pro can ask once per invoice for 1 to 7 more days, with a short reason. An admin approves or declines.
// If an extended due date passes unpaid, the pro's agreement with Downstreet ends: no new jobs, admin alerted.
// The pro can still sign in and pay. An admin can restore the agreement. Keep this file free of backticks.
import {esc, html, shell, redirect, note, hidden, money, fmtDate, today, logEvent, adminNav, sendMail, mailReady, invNo, addDays, tpl, clip} from './worker.js';

export const MAX_EXT_DAYS = 7;
const RED = '#C2410C';

const XW = {
  en: {
    askH: 'Need more time?', askP: 'You can ask once for up to 7 more days on this invoice. Downstreet will look at it and reply. Until then, the current due date stands.',
    days: 'How many more days', reason: 'Why do you need more time?', reasonPh: 'For example: the homeowner’s check clears on Friday', send: 'Request more time',
    oneDay: '1 day', nDays: '{n} days', needReason: 'Tell us briefly why you need more time.', sent: 'Your request was sent. We’ll reply soon.',
    pending: 'You asked for {n} more days on {date}. Downstreet will reply soon. Until then, the due date is still {due}.',
    approved: 'More time approved: this invoice is now due {due}. This is the final date. If it passes unpaid, your agreement with Downstreet ends.',
    declined: 'Your request for more time wasn’t approved, so the due date is still {due}. Please pay by then, or message Downstreet if something has changed.',
    used: 'You’ve already asked for more time on this invoice.',
    finalSoon: 'This is your extended, final due date. If it passes unpaid, your agreement with Downstreet ends.',
    endedH: 'Your agreement with Downstreet has ended',
    endedP: '{no} wasn’t paid by its extended due date of {due}, so Downstreet won’t send you new jobs. You can still sign in and pay what you owe. To talk about it, message Downstreet.'
  },
  es: {
    askH: '¿Necesita más tiempo?', askP: 'Puede pedir una sola vez hasta 7 días más para esta factura. Downstreet lo revisará y le responderá. Mientras tanto, sigue la fecha de vencimiento actual.',
    days: 'Cuántos días más', reason: '¿Por qué necesita más tiempo?', reasonPh: 'Por ejemplo: el cheque del cliente se cobra el viernes', send: 'Pedir más tiempo',
    oneDay: '1 día', nDays: '{n} días', needReason: 'Díganos brevemente por qué necesita más tiempo.', sent: 'Mandamos su solicitud. Le responderemos pronto.',
    pending: 'Pidió {n} días más el {date}. Downstreet le responderá pronto. Mientras tanto, la factura sigue venciendo el {due}.',
    approved: 'Le dimos más tiempo: esta factura ahora vence el {due}. Es la fecha final. Si pasa sin pagarse, su acuerdo con Downstreet termina.',
    declined: 'Su solicitud de más tiempo no fue aprobada, así que la factura sigue venciendo el {due}. Por favor pague antes de esa fecha, o escríbale a Downstreet si algo cambió.',
    used: 'Ya pidió más tiempo para esta factura.',
    finalSoon: 'Esta es su fecha final con la extensión. Si pasa sin pagarse, su acuerdo con Downstreet termina.',
    endedH: 'Su acuerdo con Downstreet terminó',
    endedP: '{no} no se pagó antes de su fecha final del {due}, así que Downstreet ya no le mandará trabajos nuevos. Todavía puede entrar y pagar lo que debe. Para hablarlo, escríbale a Downstreet.'
  }
};
export function xw(lang) { return XW[lang] || XW.en; }

export async function extensionFor(env, invoiceId) {
  return env.DB.prepare('SELECT * FROM extensions WHERE invoice_id = ?').bind(invoiceId).first();
}

// The box on a pro's own invoice page: the request form, or where the request stands.
export async function extensionBox(ctx, inv) {
  if (!inv || inv.status !== 'open') { return ''; }
  const w = xw(ctx.lang), L = ctx.lang, x = await extensionFor(ctx.env, inv.id);
  const fx = ctx.url.searchParams.get('x'), flash = fx === 'sent' ? note(esc(w.sent)) : fx === 'reason' ? note(esc(w.needReason), 'err') : fx === 'used' ? note(esc(w.used), 'err') : '';
  if (x) {
    const msg = x.status === 'pending' ? tpl(w.pending, {n: x.days, date: fmtDate(x.created_at, L), due: fmtDate(inv.due_on, L)})
      : x.status === 'approved' ? tpl(w.approved, {due: fmtDate(inv.due_on, L)}) : tpl(w.declined, {due: fmtDate(inv.due_on, L)});
    return flash + '<div class="card"><p style="margin:0' + (x.status === 'approved' ? ';font-weight:600' : '') + '">' + esc(msg) + '</p></div>';
  }
  let opts = '';
  for (let d = 1; d <= MAX_EXT_DAYS; d++) { opts += '<option value="' + d + '"' + (d === MAX_EXT_DAYS ? ' selected' : '') + '>' + esc(d === 1 ? w.oneDay : tpl(w.nDays, {n: d})) + '</option>'; }
  return flash + '<details class="card"' + (fx === 'reason' ? ' open' : '') + '><summary style="cursor:pointer;font-weight:700">' + esc(w.askH) + '</summary>' +
    '<form method="post" action="/invoices/' + inv.id + '/extension" class="stack" style="margin-top:12px">' + hidden(ctx.me) +
    '<p class="muted" style="margin:0">' + esc(w.askP) + '</p>' +
    '<label>' + esc(w.days) + '<select name="days" style="max-width:200px">' + opts + '</select></label>' +
    '<label>' + esc(w.reason) + '<textarea name="reason" maxlength="500" rows="3" required placeholder="' + esc(w.reasonPh) + '"></textarea></label>' +
    '<div><button class="btn ghost">' + esc(w.send) + '</button></div></form></details>';
}

// ---------- ending an agreement when an extended date passes ----------
export async function endLapsed(env) {
  const rows = (await env.DB.prepare("SELECT i.id, i.contractor_id, i.due_on, c.name, c.email FROM invoices i JOIN extensions x ON x.invoice_id = i.id AND x.status = 'approved' JOIN contractors c ON c.id = i.contractor_id WHERE i.status = 'open' AND i.due_on < ? AND c.agreement_ended_at IS NULL").bind(today()).all()).results;
  for (const r of rows) {
    const ch = await env.DB.prepare("UPDATE contractors SET agreement_ended_at = ?, agreement_end_invoice = ?, available = 0 WHERE id = ? AND agreement_ended_at IS NULL").bind(today(), r.id, r.contractor_id).run();
    if (!ch.meta.changes) { continue; }
    await logEvent(env, {contractor_id: r.contractor_id, invoice_id: r.id, actor: 'system', kind: 'agreement_ended', detail: invNo(r.id) + ' unpaid after its extended due date ' + r.due_on});
    if (mailReady(env)) {
      const admins = (await env.DB.prepare("SELECT email FROM contractors WHERE is_admin = 1 AND active = 1 AND email NOT LIKE '%@example.com'").all()).results;
      for (const a of admins) {
        try { await sendMail(env, a.email, 'Agreement ended: ' + r.name, r.name + '\u2019s agreement ended today because ' + invNo(r.id) + ' wasn\u2019t paid by its extended due date (' + r.due_on + '). They won\u2019t get new jobs. You can restore the agreement on their contractor page.'); } catch (e) { console.error('agreement mail', e); }
      }
    }
  }
  return rows.length;
}

// The notice a pro sees once their agreement has ended.
export async function endedNotice(ctx) {
  const me = ctx.me;
  if (!me || !me.agreement_ended_at) { return ''; }
  const w = xw(ctx.lang), i = me.agreement_end_invoice ? await ctx.env.DB.prepare('SELECT id, due_on FROM invoices WHERE id = ?').bind(me.agreement_end_invoice).first() : null;
  return '<section class="card" role="alert" style="border:2px solid ' + RED + ';border-left-width:8px;display:flex;flex-direction:column;gap:8px"><h2 style="font-size:22px;color:' + RED + '">' + esc(w.endedH) + '</h2>' +
    '<p style="margin:0">' + esc(tpl(w.endedP, {no: i ? invNo(i.id) : '', due: i ? fmtDate(i.due_on, ctx.lang) : ''})) + '</p></section>';
}

// ---------- admin ----------
export async function adminAlerts(env) {
  await endLapsed(env);
  const [p1, e1] = await env.DB.batch([env.DB.prepare("SELECT n FROM counters WHERE k = 'ext_pending'"), env.DB.prepare('SELECT id, name, agreement_ended_at FROM contractors WHERE agreement_ended_at IS NOT NULL ORDER BY agreement_ended_at DESC')]);
  const p = p1.results[0] || {n: 0}, ended = e1.results;
  let b = '';
  if (p && p.n) { b += note('<b>' + p.n + ' request' + (p.n === 1 ? '' : 's') + ' for more time</b> waiting for you. <a href="/admin/extensions">Review</a>', 'demo'); }
  if (ended.length) { b += note('<b>Agreement ended:</b> ' + ended.map(c => '<a href="/admin/contractors/' + c.id + '">' + esc(c.name) + '</a> (' + esc(c.agreement_ended_at) + ')').join(', ') + '. They get no new jobs until you restore them.', 'err'); }
  return b;
}

async function adminList(ctx, msg) {
  const env = ctx.env;
  const rows = (await env.DB.prepare('SELECT x.*, i.amount_cents, i.due_on cur_due, i.status istatus, c.name cname FROM extensions x JOIN invoices i ON i.id = x.invoice_id JOIN contractors c ON c.id = x.contractor_id ORDER BY (x.status = \'pending\') DESC, x.id DESC LIMIT 100').all()).results;
  let b = '<p class="eyebrow">Admin</p><h1>Requests for more time</h1>' + adminNav('/admin/extensions') + note(msg) +
    '<p class="muted">Pros can ask once per invoice for up to ' + MAX_EXT_DAYS + ' more days. If an approved date passes unpaid, their agreement ends and they get no new jobs.</p>';
  if (!rows.length) { return html(shell(ctx, 'Requests for more time', b + '<div class="card"><p>No requests yet.</p></div>', 'admin')); }
  b += rows.map(x => '<div class="card stack"><div class="row" style="justify-content:space-between"><b>' + invNo(x.invoice_id) + ' · ' + esc(x.cname) + ' · ' + money(x.amount_cents) + '</b><span class="chip ' + (x.status === 'pending' ? 'New' : x.status === 'approved' ? 'Won' : 'void') + '">' + esc(x.status) + '</span></div>' +
    '<p style="margin:0">Asked ' + esc(fmtDate(x.created_at, 'en')) + ' for <b>' + x.days + ' more day' + (x.days === 1 ? '' : 's') + '</b>: due ' + esc(fmtDate(x.old_due, 'en')) + ' → ' + esc(fmtDate(x.new_due, 'en')) + '</p>' +
    '<p style="margin:0" class="muted">Reason: ' + esc(x.reason || '') + '</p>' +
    (x.status === 'pending' && x.istatus === 'open' ? '<div class="row"><form method="post" action="/admin/extensions/' + x.id + '/approve">' + hidden(ctx.me) + '<button class="btn sm">Approve, due ' + esc(fmtDate(x.new_due, 'en')) + '</button></form>' +
      '<form method="post" action="/admin/extensions/' + x.id + '/decline">' + hidden(ctx.me) + '<button class="btn ghost sm">Decline</button></form></div>'
      : x.decided_by ? '<p class="muted" style="margin:0">' + esc(x.status) + ' by ' + esc(x.decided_by) + ' on ' + esc(fmtDate(x.decided_at, 'en')) + '</p>' : '') + '</div>').join('');
  return html(shell(ctx, 'Requests for more time', b, 'admin'));
}

export async function extRoute(ctx, p, M, form) {
  const env = ctx.env, me = ctx.me;
  if (!me) { return null; }
  let m = p.match(/^\/invoices\/(\d+)\/extension$/);
  if (m && M === 'POST') {
    const w = xw(ctx.lang), id = Number(m[1]);
    const inv = await env.DB.prepare("SELECT * FROM invoices WHERE id = ? AND contractor_id = ?").bind(id, me.id).first();
    if (!inv) { return null; }
    if (inv.status !== 'open') { return redirect('/invoices/' + id); }
    const days = Math.min(MAX_EXT_DAYS, Math.max(1, Math.floor(Number(form.get('days')) || 0))), reason = clip(form.get('reason'), 500);
    if (!reason) { return redirect('/invoices/' + id + '?x=reason'); }
    const base = inv.due_on && inv.due_on > today() ? inv.due_on : (inv.due_on || today());
    const r = await env.DB.prepare('INSERT OR IGNORE INTO extensions (invoice_id, contractor_id, days, reason, status, old_due, new_due, created_at) VALUES (?, ?, ?, ?, \'pending\', ?, ?, ?)')
      .bind(id, me.id, days, reason, inv.due_on, addDays(base, days), today()).run();
    if (!r.meta.changes) { return redirect('/invoices/' + id + '?x=used'); }
    await logEvent(env, {contractor_id: me.id, invoice_id: id, actor: me.email, kind: 'extension_asked', detail: invNo(id) + ' +' + days + ' days'});
    return redirect('/invoices/' + id + '?x=sent');
  }
  if (!me.is_admin) { return null; }
  if (p === '/admin/extensions' && M === 'GET') { return adminList(ctx, ctx.url.searchParams.get('m') === 'done' ? 'Saved.' : ''); }
  m = p.match(/^\/admin\/extensions\/(\d+)\/(approve|decline)$/);
  if (m && M === 'POST') {
    const x = await env.DB.prepare('SELECT x.*, i.status istatus, i.due_on cur_due FROM extensions x JOIN invoices i ON i.id = x.invoice_id WHERE x.id = ?').bind(Number(m[1])).first();
    if (!x) { return null; }
    if (x.status !== 'pending' || x.istatus !== 'open') { return redirect('/admin/extensions'); }
    const ok = m[2] === 'approve';
    const ch = await env.DB.prepare("UPDATE extensions SET status = ?, decided_by = ?, decided_at = ? WHERE id = ? AND status = 'pending'").bind(ok ? 'approved' : 'declined', me.email, today(), x.id).run();
    if (ch.meta.changes && ok) {
      // The new date is counted from the due date when the pro asked, and reminders start over for it.
      await env.DB.prepare('UPDATE invoices SET due_on = ? WHERE id = ?').bind(x.new_due, x.invoice_id).run();
      await env.DB.prepare('DELETE FROM reminders WHERE invoice_id = ?').bind(x.invoice_id).run();
    }
    await logEvent(env, {contractor_id: x.contractor_id, invoice_id: x.invoice_id, actor: me.email, kind: ok ? 'extension_approved' : 'extension_declined', detail: invNo(x.invoice_id) + (ok ? ' now due ' + x.new_due : '')});
    return redirect('/admin/extensions?m=done');
  }
  m = p.match(/^\/admin\/contractors\/(\d+)\/restore$/);
  if (m && M === 'POST') {
    const id = Number(m[1]);
    await env.DB.prepare('UPDATE contractors SET agreement_ended_at = NULL, agreement_end_invoice = NULL WHERE id = ?').bind(id).run();
    await logEvent(env, {contractor_id: id, actor: me.email, kind: 'agreement_restored', detail: 'restored by admin'});
    return redirect('/admin/contractors/' + id + '?m=saved');
  }
  return null;
}
