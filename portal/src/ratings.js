// Downstreet Pro portal: star ratings from homeowners, each pro's job history, and how pros are ranked for a quote request.
// A homeowner can rate the pro 1 to 5 stars once the pro marks their job Selected (done and paid).
// A pro's average shows only after they have 5 completed jobs, so one early review can't define them.
// The job history is for admins and the pro it belongs to. Homeowners never see it. Keep this file free of backticks.
import {esc, redirect, money, fmtDate, clip, hidden, logEvent} from './worker.js';

export const SHOW_AFTER = 5;

const RW = {
  en: {rateH: 'How did {name} do?', rateP: 'Your rating helps Downstreet send the right pros. Only Downstreet sees your comment.', stars: ['1 star, poor', '2 stars', '3 stars, okay', '4 stars', '5 stars, great'],
    comment: 'Anything to add? (optional)', save: 'Save rating', saved: 'Thanks. Your rating is saved.', yours: 'You rated this job {n} of 5 stars.', change: 'Change your rating', pick: 'Pick 1 to 5 stars.',
    histH: 'Your job history', histP: 'Every job Downstreet has sent you. Only you and Downstreet see this.', none: 'No jobs from Downstreet yet.',
    sent: 'Sent', job: 'Job', status: 'Status', amount: 'Job total', rating: 'Rating', newPro: 'Your average rating shows after {n} completed jobs. You have {done} so far.',
    avg: 'Your average rating: {avg} of 5 from {count} rating(s), across {done} completed jobs.', noRate: 'Not rated'},
  es: {rateH: '¿Qué tal lo hizo {name}?', rateP: 'Su calificación ayuda a Downstreet a mandar a los profesionales correctos. Solo Downstreet ve su comentario.', stars: ['1 estrella, mal', '2 estrellas', '3 estrellas, regular', '4 estrellas', '5 estrellas, excelente'],
    comment: '¿Algo más? (opcional)', save: 'Guardar calificación', saved: 'Gracias. Su calificación quedó guardada.', yours: 'Usted calificó este trabajo con {n} de 5 estrellas.', change: 'Cambiar su calificación', pick: 'Elija de 1 a 5 estrellas.',
    histH: 'Su historial de trabajos', histP: 'Todos los trabajos que Downstreet le ha mandado. Solo usted y Downstreet ven esto.', none: 'Todavía no hay trabajos de Downstreet.',
    sent: 'Enviado', job: 'Trabajo', status: 'Estado', amount: 'Total del trabajo', rating: 'Calificación', newPro: 'Su calificación promedio aparece después de {n} trabajos terminados. Lleva {done}.',
    avg: 'Su calificación promedio: {avg} de 5, de {count} calificación(es), en {done} trabajos terminados.', noRate: 'Sin calificar'}
};
const tp = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? '' : String(v[k])));
const STATUS = {en: {New: 'New', Booked: 'Booked', Quoted: 'Quoted', Won: 'Selected', Lost: 'Not selected', 'Bad lead': 'Bad lead'}, es: {New: 'Nuevo', Booked: 'Agendado', Quoted: 'Cotizado', Won: 'Seleccionado', Lost: 'No seleccionado', 'Bad lead': 'Cliente malo'}};
function starText(n) { const k = Math.max(0, Math.min(5, Math.round(n))); return '★★★★★'.slice(0, k) + '☆☆☆☆☆'.slice(0, 5 - k); }

// Completed jobs, rating count and average for each pro. avg is null until they have SHOW_AFTER completed jobs.
export async function proStats(env) {
  const rows = (await env.DB.prepare("SELECT c.id, (SELECT COUNT(*) FROM jobs j WHERE j.contractor_id = c.id AND j.status = 'Won') done, (SELECT COUNT(*) FROM ratings r WHERE r.contractor_id = c.id) n, (SELECT AVG(stars) FROM ratings r WHERE r.contractor_id = c.id) a FROM contractors c WHERE c.is_admin = 0").all()).results;
  const out = {};
  for (const r of rows) { out[r.id] = {done: r.done || 0, count: r.n || 0, avg: (r.done || 0) >= SHOW_AFTER && r.n ? Math.round(r.a * 10) / 10 : null}; }
  return out;
}
export function ratingChip(s) {
  if (!s) { return ''; }
  if (s.avg != null) { return '<span class="chip" title="Average of ' + s.count + ' rating' + (s.count === 1 ? '' : 's') + '">★ ' + s.avg.toFixed(1) + ' · ' + s.done + ' jobs</span>'; }
  return '<span class="chip" title="Rating shows after ' + SHOW_AFTER + ' completed jobs">New · ' + Math.min(s.done, SHOW_AFTER) + ' of ' + SHOW_AFTER + ' jobs</span>';
}
function norm(s) { return String(s || '').trim().toLowerCase(); }

// Pros who take each request's trade, best first: available, then same ZIP, then same city, then higher rating
// (pros without a shown rating count as 3.5), then specialized, then fewer open jobs.
// Two queries in all, however many requests, so the home page stays quick.
export async function rankAll(env, quotes) {
  const trades = Array.from(new Set(quotes.map(q => q.trade || ''))), out = {};
  if (!quotes.length) { return out; }
  const [rows, st] = await Promise.all([
    env.DB.prepare("SELECT c.id, c.name, c.business, c.phone, c.zip, c.city, c.available, c.available_note, t.trade, t.specialized, (SELECT COUNT(*) FROM jobs WHERE contractor_id = c.id AND status IN ('New','Booked','Quoted')) open_jobs FROM contractors c JOIN contractor_trades t ON t.contractor_id = c.id WHERE t.trade IN (" + trades.map(() => '?').join(', ') + ") AND c.active = 1 AND c.is_admin = 0 AND c.agreement_ended_at IS NULL").bind(...trades).all().then(r => r.results),
    proStats(env)]);
  for (const q of quotes) {
    const qz = norm(q.zip).slice(0, 5), qc = norm(q.city);
    const list = rows.filter(r => r.trade === (q.trade || '')).map(r => {
      const c = Object.assign({}, r);
      c.stats = st[c.id] || {done: 0, count: 0, avg: null};
      c.near = qz && norm(c.zip).slice(0, 5) === qz ? 2 : qc && norm(c.city) === qc ? 1 : 0;
      c.score = c.stats.avg != null ? c.stats.avg : 3.5;
      return c;
    });
    list.sort((a, b) => (b.available - a.available) || (b.near - a.near) || (b.score - a.score) || (b.specialized - a.specialized) || (a.open_jobs - b.open_jobs) || a.name.localeCompare(b.name));
    out[q.id] = list;
  }
  return out;
}
export async function rankPros(env, q) { return (await rankAll(env, [q]))[q.id] || []; }
export function nearChip(c) {
  if (c.near === 2) { return '<span class="chip New">Same ZIP</span>'; }
  if (c.near === 1) { return '<span class="chip New">Same city</span>'; }
  return c.city ? '<span class="chip">' + esc(c.city) + '</span>' : '<span class="chip">No location</span>';
}

// The job history table: every job Downstreet sent this pro, newest first.
export async function jobHistory(env, cid, lang, admin) {
  const w = RW[lang] || RW.en, S = STATUS[lang] || STATUS.en;
  const st = (await proStats(env))[cid] || {done: 0, count: 0, avg: null};
  const rows = (await env.DB.prepare('SELECT j.id, j.lead_id, j.title, j.trade, j.city, j.status, j.amount_cents, j.sent_on, r.stars FROM jobs j LEFT JOIN ratings r ON r.job_id = j.id WHERE j.contractor_id = ? ORDER BY COALESCE(j.sent_on, j.updated_at) DESC, j.id DESC LIMIT 500').bind(cid).all()).results;
  let b = '<div class="card scroll" id="history"><h2>' + (admin ? 'Job history' : w.histH) + '</h2><p class="muted">' + (admin ? 'Every job Downstreet has sent them. Only admins and this pro can see it, never homeowners.' : w.histP) + '</p>';
  b += '<p>' + (st.avg != null ? (admin ? 'Average rating: <b>' + st.avg.toFixed(1) + ' of 5</b> from ' + st.count + ' rating' + (st.count === 1 ? '' : 's') + ', across ' + st.done + ' completed jobs.' : esc(tp(w.avg, {avg: st.avg.toFixed(1), count: st.count, done: st.done})))
    : (admin ? 'Their average rating shows after ' + SHOW_AFTER + ' completed jobs. They have ' + st.done + ' so far' + (st.count ? ' and ' + st.count + ' rating' + (st.count === 1 ? '' : 's') + ' waiting.' : '.') : esc(tp(w.newPro, {n: SHOW_AFTER, done: st.done})))) + '</p>';
  if (!rows.length) { return b + '<p>' + (admin ? 'No jobs yet.' : w.none) + '</p></div>'; }
  // A pro sees stars on their jobs only once their average is showing, so early ratings stay private.
  const showStars = admin || st.avg != null;
  b += '<table class="stack-sm"><thead><tr><th>' + w.sent + '</th><th>' + w.job + '</th><th>' + w.status + '</th><th class="r">' + w.amount + '</th>' + (showStars ? '<th>' + w.rating + '</th>' : '') + '</tr></thead><tbody>' + rows.map(j =>
    '<tr><td data-l="' + esc(w.sent) + '">' + esc(fmtDate(j.sent_on, lang)) + '</td><td data-l="' + esc(w.job) + '"><b>' + esc(j.lead_id || '#' + j.id) + '</b> ' + esc(j.title || j.trade || '') + (j.city ? '<br><span class="muted">' + esc(j.city) + '</span>' : '') + '</td>' +
    '<td data-l="' + esc(w.status) + '">' + esc(S[j.status] || j.status) + '</td><td class="r" data-l="' + esc(w.amount) + '">' + (j.amount_cents ? money(j.amount_cents) : '—') + '</td>' +
    (showStars ? '<td data-l="' + esc(w.rating) + '">' + (j.stars ? '<span aria-label="' + j.stars + ' of 5 stars">' + starText(j.stars) + '</span>' : '<span class="muted">' + (j.status === 'Won' ? w.noRate : '—') + '</span>') + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>';
  return b;
}

// ---------- homeowners rate their pro ----------
export function canRate(job) { return job && job.status === 'Won'; }
export async function rateBox(ctx, job, csrf, flash) {
  if (!canRate(job)) { return ''; }
  const w = RW[ctx.lang] || RW.en, r = await ctx.env.DB.prepare('SELECT stars, comment FROM ratings WHERE job_id = ?').bind(job.id).first();
  const name = String(job.cname || '').split(' ')[0] || 'your pro';
  const radios = [5, 4, 3, 2, 1].map(n => '<label style="min-height:48px"><input type="radio" name="stars" value="' + n + '"' + (r && r.stars === n ? ' checked' : '') + ' required> <span aria-hidden="true" style="color:#B45309;letter-spacing:2px">' + starText(n) + '</span> ' + esc(w.stars[n - 1]) + '</label>').join('');
  const form = '<form method="post" action="/h/chat/' + job.id + '/rate" class="stack" style="max-width:none">' + '<input type="hidden" name="csrf" value="' + esc(csrf) + '">' +
    '<fieldset style="border:0;padding:0;margin:0"><legend class="sr" style="position:absolute;left:-9999px">' + esc(tp(w.rateH, {name: name})) + '</legend><div class="radios" style="flex-direction:column">' + radios + '</div></fieldset>' +
    '<label>' + w.comment + '<textarea name="comment" maxlength="500" style="min-height:70px">' + esc((r && r.comment) || '') + '</textarea></label><div><button class="btn">' + w.save + '</button></div></form>';
  let b = '<section class="card stack" style="max-width:none" id="rate"><h2 style="font-size:22px">' + esc(tp(w.rateH, {name: name})) + '</h2>' + (flash ? '<p class="note" role="status">' + w.saved + '</p>' : '') + '<p class="muted">' + w.rateP + '</p>';
  b += r ? '<p>' + esc(tp(w.yours, {n: r.stars})) + ' <span aria-hidden="true" style="color:#B45309">' + starText(r.stars) + '</span></p><details><summary style="cursor:pointer;font-weight:700">' + w.change + '</summary>' + form + '</details>' : form;
  return b + '</section>';
}
export async function saveRating(env, job, form) {
  const stars = Number(form.get('stars'));
  if (!canRate(job) || !(stars >= 1 && stars <= 5 && Math.floor(stars) === stars)) { return false; }
  const comment = clip(form.get('comment'), 500) || null;
  await env.DB.prepare('INSERT INTO ratings (job_id, contractor_id, stars, comment) VALUES (?, ?, ?, ?) ON CONFLICT(job_id) DO UPDATE SET stars = excluded.stars, comment = excluded.comment, updated_at = CURRENT_TIMESTAMP').bind(job.id, job.contractor_id, stars, comment).run();
  await logEvent(env, {contractor_id: job.contractor_id, job_id: job.id, actor: 'homeowner', kind: 'rated', detail: stars + ' of 5'});
  return true;
}

// Admins see each rating and comment on the job's edit page.
export async function ratingLine(env, jobId) {
  const r = await env.DB.prepare('SELECT stars, comment, created_at FROM ratings WHERE job_id = ?').bind(jobId).first();
  if (!r) { return ''; }
  return '<div class="card"><h2 style="font-size:20px">Homeowner rating</h2><p style="margin:0"><span style="color:#B45309">' + starText(r.stars) + '</span> ' + r.stars + ' of 5' + (r.comment ? ': ' + esc(r.comment) : '') + '</p></div>';
}
export function rateRedirect(job) { return redirect('/h/chat/' + job.id + '?rated=1#rate'); }
