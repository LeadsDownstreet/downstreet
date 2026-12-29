// Downstreet Pro portal, part 2: trades, availability, homeowner quote requests, matching,
// and the Google Sheets backup sync. Keep this file free of backticks.
import {safeEqual} from './secure.js';
import {esc, html, shell, redirect, json, note, sha, rand, now, today, clip, normEmail, validEmail, money, fmtDate, opt, hidden, adminNav, logEvent, W, LINK_DAYS, proUrl} from './worker.js';
import {setHomeowner} from './chat.js';
import {rankPros, rankAll, ratingChip, nearChip, jobHistory} from './ratings.js';

// The 30 trades on downstreetleads.com, in English and Spanish.
export const TRADES = [
  ['Christmas lights', 'Luces de Navidad'], ['Handyman', 'Reparaciones generales'], ['Painting', 'Pintura'], ['Drywall', 'Tablaroca (drywall)'],
  ['Gutters & gutter cleaning', 'Canaletas y limpieza de canaletas'], ['Pressure washing', 'Lavado a presión'], ['Appliance repair', 'Reparación de electrodomésticos'],
  ['Flooring', 'Pisos'], ['Epoxy floor coatings', 'Recubrimientos epóxicos para pisos'], ['Cabinets & countertops', 'Gabinetes y encimeras'], ['Windows & doors', 'Ventanas y puertas'],
  ['Fencing', 'Cercas'], ['Decks', 'Terrazas de madera (decks)'], ['Insulation', 'Aislamiento'], ['Landscaping', 'Jardinería y paisajismo'], ['Chimney & fireplace', 'Chimeneas'],
  ['Generators', 'Generadores'], ['Water treatment & softeners', 'Tratamiento y suavizadores de agua'], ['Smart home & security', 'Casa inteligente y seguridad'],
  ['Kitchen remodeling', 'Remodelación de cocina'], ['Bath remodeling', 'Remodelación de baño'], ['Basements', 'Sótanos'], ['Home additions & remodels', 'Ampliaciones y remodelaciones'],
  ['Roofing', 'Techos'], ['Siding', 'Revestimiento exterior (siding)'], ['Foundation & waterproofing', 'Cimientos e impermeabilización'], ['Concrete & driveways', 'Concreto y entradas de auto'],
  ['Masonry & stucco', 'Albañilería y estuco'], ['Solar', 'Paneles solares'], ['Septic & sewer', 'Sépticos y drenaje']
];
const EN = TRADES.map(t => t[0]);
const TO_ES = {}, TO_EN = {};
TRADES.forEach(t => { TO_ES[t[0]] = t[1]; TO_EN[t[1].toLowerCase()] = t[0]; TO_EN[t[0].toLowerCase()] = t[0]; });
function tradeName(t, lang) { return lang === 'es' ? (TO_ES[t] || t) : t; }
function normTrade(t) { t = clip(t, 80); return TO_EN[t.toLowerCase()] || t; }
const QSTATUS = ['New', 'Matched', 'Closed', 'Spam'];

const HW = {
  en: {profile: 'My profile', profileP: 'Tell us which jobs to send you. Downstreet uses this to match you with homeowners.',
    trades: 'Trades you take', tradesP: 'Tick every trade you’ll take jobs in. Then pick the one you’re most confident in as your Specialized trade.',
    spec: 'Specialized trade', specNone: 'No specialty', specTag: 'Specialized', avail: 'Taking new jobs?', availYes: 'Yes, send me jobs', availNo: 'Not right now',
    availNote: 'Note for Downstreet (optional)', availNotePh: 'Back after Jan 6', save: 'Save profile', saved: 'Saved. We’ll match jobs to these trades.',
    pickTrade: 'Tick at least one trade.', specMust: 'Your Specialized trade has to be one you ticked.', offBanner: 'You’re set to not taking new jobs. Change it on your profile when you’re ready.'},
  es: {profile: 'Mi perfil', profileP: 'Díganos qué trabajos mandarle. Downstreet usa esto para conectarle con dueños de casa.',
    trades: 'Oficios que hace', tradesP: 'Marque cada oficio en el que acepta trabajos. Luego elija el que mejor domina como su oficio Especializado.',
    spec: 'Oficio especializado', specNone: 'Sin especialidad', specTag: 'Especializado', avail: '¿Acepta trabajos nuevos?', availYes: 'Sí, mándeme trabajos', availNo: 'Por ahora no',
    availNote: 'Nota para Downstreet (opcional)', availNotePh: 'Regreso después del 6 de enero', save: 'Guardar perfil', saved: 'Guardado. Le mandaremos trabajos de estos oficios.',
    pickTrade: 'Marque al menos un oficio.', specMust: 'Su oficio Especializado tiene que ser uno de los que marcó.', offBanner: 'Usted marcó que por ahora no acepta trabajos nuevos. Cámbielo en su perfil cuando esté listo.'}
};

// ---------- data ----------
async function tradesOf(env, cid) {
  return (await env.DB.prepare('SELECT trade, specialized FROM contractor_trades WHERE contractor_id = ? ORDER BY specialized DESC, trade').bind(cid).all()).results;
}
async function tradeMap(env) {
  const rows = (await env.DB.prepare('SELECT contractor_id, trade, specialized FROM contractor_trades ORDER BY specialized DESC, trade').all()).results;
  const m = {};
  rows.forEach(r => { (m[r.contractor_id] = m[r.contractor_id] || []).push(r); });
  return m;
}
function readTrades(f) {
  const list = f.getAll('trades').map(normTrade).filter(t => EN.indexOf(t) >= 0);
  const uniq = list.filter((t, i) => list.indexOf(t) === i);
  const spec = normTrade(f.get('specialized') || '');
  return {list: uniq, spec: spec};
}
async function saveTrades(env, cid, list, spec) {
  const st = [env.DB.prepare('DELETE FROM contractor_trades WHERE contractor_id = ?').bind(cid)];
  list.forEach(t => st.push(env.DB.prepare('INSERT INTO contractor_trades (contractor_id, trade, specialized) VALUES (?, ?, ?)').bind(cid, t, t === spec ? 1 : 0)));
  await env.DB.batch(st);
}
function tradeChips(list, lang, tag) {
  if (!list || !list.length) { return '<span class="muted">—</span>'; }
  return list.map(r => '<span class="chip' + (r.specialized ? ' New' : '') + '" style="margin:2px 4px 2px 0">' + esc(tradeName(r.trade, lang)) + (r.specialized ? ' · ★ ' + esc(tag) : '') + '</span>').join('');
}
function availChip(c) {
  return c.available ? '<span class="chip Won">Available</span>' : '<span class="chip void">Not available</span>' + (c.available_note ? '<br><span class="muted">' + esc(c.available_note) + '</span>' : '');
}
function tradesForm(lang, chosen, spec) {
  const t = HW[lang] || HW.en, has = {};
  (chosen || []).forEach(x => { has[x] = 1; });
  return '<fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:10px"><legend style="font-weight:700;margin-bottom:6px">' + t.trades + '</legend><p class="muted">' + t.tradesP + '</p>' +
    '<div class="radios">' + EN.map(x => '<label><input type="checkbox" name="trades" value="' + esc(x) + '"' + (has[x] ? ' checked' : '') + '> ' + esc(tradeName(x, lang)) + '</label>').join('') + '</div>' +
    '<label>' + t.spec + '<select name="specialized">' + opt('', t.specNone, spec || '') + EN.map(x => opt(x, tradeName(x, lang), spec || '')).join('') + '</select></label></fieldset>';
}
function placeForm(lang, c) {
  const es = lang === 'es';
  return '<fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:10px"><legend style="font-weight:700;margin-bottom:6px">' + (es ? 'Dónde está su base' : 'Where you’re based') + '</legend><p class="muted">' + (es ? 'Downstreet le manda primero los trabajos cerca de usted.' : 'Downstreet sends you nearby jobs first.') + '</p>' +
    '<div class="grid2"><label>' + (es ? 'Ciudad' : 'City') + '<input name="city" maxlength="60" autocomplete="address-level2" value="' + esc(c.city || '') + '"></label><label>' + (es ? 'Código postal' : 'ZIP code') + '<input name="zip" maxlength="10" inputmode="numeric" autocomplete="postal-code" value="' + esc(c.zip || '') + '"></label></div></fieldset>';
}
function readPlace(f) { return {city: clip(f.get('city'), 60) || null, zip: (String(f.get('zip') || '').match(/\d{5}/) || [null])[0]}; }
function availForm(lang, c) {
  const t = HW[lang] || HW.en;
  return '<fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:10px"><legend style="font-weight:700;margin-bottom:6px">' + t.avail + '</legend>' +
    '<div class="radios"><label><input type="radio" name="available" value="1"' + (c.available !== 0 ? ' checked' : '') + '> ' + t.availYes + '</label><label><input type="radio" name="available" value="0"' + (c.available === 0 ? ' checked' : '') + '> ' + t.availNo + '</label></div>' +
    '<label>' + t.availNote + '<input name="available_note" maxlength="120" placeholder="' + esc(t.availNotePh) + '" value="' + esc(c.available_note || '') + '"></label></fieldset>';
}

// ---------- contractor profile ----------
async function pageProfile(ctx, msg, err, keep) {
  const me = ctx.me, L = ctx.lang, t = HW[L];
  const tr = keep ? keep.list.map(x => ({trade: x, specialized: x === keep.spec ? 1 : 0})) : await tradesOf(ctx.env, me.id);
  const spec = (tr.filter(r => r.specialized)[0] || {}).trade || '';
  const c = keep ? {available: keep.available, available_note: keep.note, city: keep.city, zip: keep.zip} : me;
  let b = '<div style="display:flex;flex-direction:column;gap:12px"><p class="eyebrow">' + W[L].portal + '</p><h1>' + t.profile + '</h1><p class="lede">' + t.profileP + '</p></div>' + note(msg) + note(err, 'err');
  b += '<form method="post" class="card stack" style="max-width:none">' + hidden(me) + tradesForm(L, tr.map(r => r.trade), spec) + placeForm(L, c) + availForm(L, c) + '<div><button class="btn">' + t.save + '</button></div></form>';
  b += await jobHistory(ctx.env, me.id, L, false);
  return html(shell(ctx, t.profile, b, 'profile'));
}
async function postProfile(ctx, f) {
  const me = ctx.me, env = ctx.env, t = HW[ctx.lang], tr = readTrades(f);
  const available = f.get('available') === '0' ? 0 : 1, note2 = clip(f.get('available_note'), 120) || null;
  const pl = readPlace(f), keep = {list: tr.list, spec: tr.spec, available: available, note: note2, city: pl.city, zip: pl.zip};
  if (!tr.list.length) { return pageProfile(ctx, '', t.pickTrade, keep); }
  if (tr.spec && tr.list.indexOf(tr.spec) < 0) { return pageProfile(ctx, '', t.specMust, keep); }
  await saveTrades(env, me.id, tr.list, tr.spec);
  await env.DB.prepare('UPDATE contractors SET available = ?, available_note = ?, city = ?, zip = ? WHERE id = ?').bind(available, note2, pl.city, pl.zip, me.id).run();
  await logEvent(env, {contractor_id: me.id, actor: me.email, kind: 'profile_saved', detail: tr.list.length + ' trades' + (tr.spec ? ', specialized: ' + tr.spec : '') + (available ? '' : ', not available')});
  return redirect('/profile?m=psaved');
}
export function profileBanner(ctx) {
  return ctx.me && ctx.me.available === 0 ? '<p class="note demo">' + (HW[ctx.lang] || HW.en).offBanner + ' <a href="/profile">' + (HW[ctx.lang] || HW.en).profile + '</a></p>' : '';
}

// ---------- admin: contractors ----------
async function adminPros(ctx, msg, err) {
  const env = ctx.env, me = ctx.me, q = ctx.url.searchParams;
  const fq = clip(q.get('q'), 80), favail = q.get('avail') || '', fspec = q.get('spec') === '1';
  const rows = (await env.DB.prepare("SELECT c.*, (SELECT COUNT(*) FROM jobs WHERE contractor_id = c.id AND status IN ('New','Booked','Quoted')) open_jobs, (SELECT COUNT(*) FROM jobs WHERE contractor_id = c.id AND status = 'Won') won_jobs, (SELECT COALESCE(SUM(amount_cents),0) FROM invoices WHERE contractor_id = c.id AND status IN ('open','zelle_sent','processing')) owed FROM contractors c ORDER BY c.active DESC, c.is_admin, c.available DESC, c.name").all()).results;
  const tm = await tradeMap(env);
  // One search box: a trade (English or Spanish), a name, a company, an email or a phone number.
  const words = fq.toLowerCase().split(/\s+/).filter(Boolean), tradeHit = normTrade(fq), isTrade = EN.indexOf(tradeHit) >= 0;
  const scored = rows.map(c => {
    const tr = tm[c.id] || [];
    const hay = [c.name, c.business, c.email, c.phone].concat(tr.map(r => r.trade + ' ' + (TO_ES[r.trade] || ''))).join(' ').toLowerCase();
    let ok = words.every(w => hay.indexOf(w) >= 0) || (isTrade && tr.some(r => r.trade === tradeHit));
    if (fspec && !tr.some(r => r.specialized && (!isTrade || r.trade === tradeHit))) { ok = false; }
    if (favail === '1' && !(c.available && c.active)) { ok = false; }
    if (favail === '0' && c.available) { ok = false; }
    const specHit = isTrade && tr.some(r => r.trade === tradeHit && r.specialized);
    return {c: c, tr: tr, ok: ok, rank: (c.active ? 0 : 4) + (c.available ? 0 : 2) + (specHit ? 0 : 1)};
  }).filter(x => x.ok).sort((a, b) => a.rank - b.rank || a.c.name.localeCompare(b.c.name));
  let b = '<p class="eyebrow">Admin</p><h1>Contractors</h1>' + adminNav('/admin/contractors') + note(msg) + note(err, 'err');
  b += '<form method="get" class="card stack" style="max-width:none" role="search"><label>Search by trade, name or company<input name="q" type="search" value="' + esc(fq) + '" maxlength="80" placeholder="Roofing, Maria, Lopez Fence Co" list="trade-list" autofocus></label>' +
    '<datalist id="trade-list">' + EN.map(x => '<option value="' + esc(x) + '">').join('') + '</datalist>' +
    '<div class="row"><label style="flex-direction:row;align-items:center;gap:8px">Show<select name="avail">' + opt('', 'Everyone', favail) + opt('1', 'Available now', favail) + opt('0', 'Not available', favail) + '</select></label>' +
    '<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="spec" value="1"' + (fspec ? ' checked' : '') + ' style="min-height:0"> Specialized ' + (isTrade ? 'in ' + esc(tradeHit) : 'pros only') + '</label>' +
    '<button class="btn sm">Search</button>' + (fq || favail || fspec ? '<a href="/admin/contractors">Clear</a>' : '') + '</div></form>';
  b += '<p class="muted">' + (fq || favail || fspec ? scored.length + ' match' + (scored.length === 1 ? '' : 'es') + ' out of ' + rows.length + ' accounts' : rows.length + ' accounts') + (isTrade ? '. Specialized and available pros come first.' : '') + '</p>';
  b += '<div class="jobs">' + (scored.map(x => {
    const c = x.c, spec = (x.tr.filter(r => r.specialized)[0] || {}).trade;
    return '<article class="card job"><div class="top"><div style="display:flex;flex-direction:column;gap:6px"><h2 style="font-size:22px">' + esc(c.name) + '</h2><span class="muted">' + esc(c.business || 'No company name') + '</span>' +
      (spec ? '<span class="chip New" style="align-self:flex-start;font-size:14px">★ Specializes in ' + esc(spec) + '</span>' : '<span class="chip" style="align-self:flex-start">No specialty picked</span>') + '</div>' +
      '<div class="row">' + availChip(c) + (c.is_admin ? '<span class="chip">admin</span>' : '') + (c.active ? '' : '<span class="chip void">off</span>') + '<a class="btn ghost sm" href="/admin/contractors/' + c.id + '">Open</a></div></div>' +
      '<div class="meta"><span>' + x.tr.length + ' trade' + (x.tr.length === 1 ? '' : 's') + '</span><span>' + c.open_jobs + ' open job' + (c.open_jobs === 1 ? '' : 's') + '</span><span>' + c.won_jobs + ' selected</span>' + (c.owed ? '<span>Owes <b>' + money(c.owed) + '</b></span>' : '') + '</div>' +
      '<div>' + tradeChips(x.tr, 'en', 'Specialized') + '</div>' +
      '<div class="meta">' + (c.phone ? '<a href="tel:' + esc(String(c.phone).replace(/[^0-9+]/g, '')) + '">' + esc(c.phone) + '</a>' : '') + '<span>' + esc(c.email) + '</span><span>' + (c.lang === 'es' ? 'Spanish' : 'English') + '</span></div></article>';
  }).join('') || '<div class="card"><p>No one matches that search.</p></div>') + '</div>';
  b += '<details class="card"><summary style="font-weight:700;cursor:pointer">Add a contractor</summary><form method="post" class="stack" style="max-width:none;margin-top:14px"><p class="muted">They sign in with this email. Nothing is sent to them until you make a sign-in link or they ask for a code.</p>' + hidden(me) +
    '<div class="grid2"><label>Name<input name="name" required maxlength="100"></label><label>Business<input name="business" maxlength="120"></label><label>Email<input name="email" type="email" required maxlength="200"></label><label>Phone<input name="phone" maxlength="40"></label>' +
    '<label>Language<select name="lang">' + opt('en', 'English', 'en') + opt('es', 'Español', '') + '</select></label></div>' + tradesForm('en', [], '') + placeForm('en', {}) + availForm('en', {available: 1}) + '<div><button class="btn">Add contractor</button></div></form></details>';
  return html(shell(ctx, 'Contractors', b, 'admin'));
}
function proFields(f) {
  return {name: clip(f.get('name'), 100), business: clip(f.get('business'), 120), email: normEmail(f.get('email')), phone: clip(f.get('phone'), 40), lang: f.get('lang') === 'es' ? 'es' : 'en',
    available: f.get('available') === '0' ? 0 : 1, available_note: clip(f.get('available_note'), 120) || null, city: readPlace(f).city, zip: readPlace(f).zip};
}
async function adminAddPro(ctx, f) {
  const env = ctx.env, c = proFields(f), tr = readTrades(f);
  if (!c.name || !validEmail(c.email)) { return adminPros(ctx, '', 'Add a name and a valid email.'); }
  if (tr.spec && tr.list.indexOf(tr.spec) < 0) { return adminPros(ctx, '', 'The Specialized trade has to be one of the ticked trades.'); }
  let id;
  try {
    const r = await env.DB.prepare('INSERT INTO contractors (email, name, business, phone, trade, lang, available, available_note, city, zip) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(c.email, c.name, c.business, c.phone, tr.spec || tr.list[0] || '', c.lang, c.available, c.available_note, c.city, c.zip).run();
    id = r.meta.last_row_id;
  } catch (e) { return adminPros(ctx, '', 'That email is already on file.'); }
  await saveTrades(env, id, tr.list, tr.spec);
  await logEvent(env, {contractor_id: id, actor: ctx.me.email, kind: 'contractor_added', detail: c.name + ' (' + tr.list.length + ' trades)'});
  return redirect('/admin/contractors/' + id + '?m=added');
}
async function adminPro(ctx, id, msg, err, linkUrl) {
  const env = ctx.env, me = ctx.me;
  const c = await env.DB.prepare('SELECT * FROM contractors WHERE id = ?').bind(id).first();
  if (!c) { return null; }
  const tr = await tradesOf(env, id), spec = (tr.filter(r => r.specialized)[0] || {}).trade || '';
  let b = '<p><a href="/admin/contractors">← Contractors</a></p><div class="row"><h1>' + esc(c.name) + '</h1>' + availChip(c) + '</div>' + note(msg) + note(err, 'err');
  if (c.agreement_ended_at) { b += '<div class="card row" style="justify-content:space-between;border:2px solid #C2410C"><span><b>Agreement ended ' + esc(c.agreement_ended_at) + '.</b> An invoice wasn\u2019t paid by its extended due date, so they get no new jobs.</span><form method="post" action="/admin/contractors/' + c.id + '/restore">' + hidden(me) + '<button class="btn ghost sm">Restore agreement</button></form></div>'; }
  if (linkUrl) {
    b += '<div class="card stack" style="max-width:none"><h2>Sign-in link for ' + esc(c.name) + '</h2><p>Text or email this to them yourself. It signs them in once, works for ' + LINK_DAYS + ' days, and is shown only now.</p><p class="code" id="lnk">' + esc(linkUrl) + '</p>' +
      '<div><button type="button" class="btn sm" onclick="navigator.clipboard.writeText(document.getElementById(\'lnk\').textContent);this.textContent=\'Copied\'">Copy link</button></div></div>';
  }
  b += '<div class="card"><h2 style="margin-bottom:8px">Trades</h2>' + tradeChips(tr, 'en', 'Specialized') + '</div>';
  b += '<form method="post" class="card stack" style="max-width:none"><h2>Details</h2>' + hidden(me) +
    '<div class="grid2"><label>Name<input name="name" required maxlength="100" value="' + esc(c.name) + '"></label><label>Business<input name="business" maxlength="120" value="' + esc(c.business || '') + '"></label><label>Email<input name="email" type="email" required value="' + esc(c.email) + '"></label><label>Phone<input name="phone" value="' + esc(c.phone || '') + '"></label>' +
    '<label>Language<select name="lang">' + opt('en', 'English', c.lang) + opt('es', 'Español', c.lang) + '</select></label><label>Account<select name="active">' + opt('1', 'Active, can sign in', c.active) + opt('0', 'Turned off', c.active) + '</select></label></div>' +
    tradesForm('en', tr.map(r => r.trade), spec) + placeForm('en', c) + availForm('en', c) + '<div><button class="btn">Save</button></div></form>';
  b += '<div class="card row"><form method="post" action="/admin/contractors/' + c.id + '/link" class="inline">' + hidden(me) + '<button class="btn ghost">Make sign-in link</button></form><a class="btn ghost" href="/admin/jobs?c=' + c.id + '">All their jobs</a><a class="btn ghost" href="/admin/jobs/new?c=' + c.id + '">Add a job for them</a></div>';
  b += await jobHistory(env, id, 'en', true);
  return html(shell(ctx, c.name, b, 'admin'));
}
async function adminSavePro(ctx, id, f) {
  const env = ctx.env, c = proFields(f), tr = readTrades(f), active = f.get('active') === '0' ? 0 : 1;
  if (!c.name || !validEmail(c.email)) { return adminPro(ctx, id, '', 'Add a name and a valid email.'); }
  if (Number(id) === ctx.me.id && !active) { return adminPro(ctx, id, '', 'You can’t turn off your own account.'); }
  if (tr.spec && tr.list.indexOf(tr.spec) < 0) { return adminPro(ctx, id, '', 'The Specialized trade has to be one of the ticked trades.'); }
  try {
    await env.DB.prepare('UPDATE contractors SET name = ?, business = ?, email = ?, phone = ?, trade = ?, lang = ?, active = ?, available = ?, available_note = ?, city = ?, zip = ? WHERE id = ?')
      .bind(c.name, c.business, c.email, c.phone, tr.spec || tr.list[0] || '', c.lang, active, c.available, c.available_note, c.city, c.zip, id).run();
  } catch (e) { return adminPro(ctx, id, '', 'That email belongs to another account.'); }
  await saveTrades(env, id, tr.list, tr.spec);
  if (!active) { await env.DB.prepare('DELETE FROM sessions WHERE contractor_id = ?').bind(id).run(); }
  await logEvent(env, {contractor_id: id, actor: ctx.me.email, kind: 'contractor_saved', detail: c.name + (active ? '' : ' (turned off)') + (c.available ? '' : ' (not available)')});
  return redirect('/admin/contractors/' + id + '?m=saved');
}
async function adminProLink(ctx, id) {
  const env = ctx.env;
  const c = await env.DB.prepare('SELECT * FROM contractors WHERE id = ? AND active = 1').bind(id).first();
  if (!c) { return adminPro(ctx, id, '', 'Turn the account on first.'); }
  const tok = rand(24);
  await env.DB.prepare('INSERT INTO links (token_hash, contractor_id, expires_at) VALUES (?, ?, ?)').bind(await sha(tok), id, now() + LINK_DAYS * 86400).run();
  await env.DB.prepare('DELETE FROM links WHERE expires_at < ? OR used = 1').bind(now()).run();
  await logEvent(env, {contractor_id: id, actor: ctx.me.email, kind: 'signin_link_made'});
  return adminPro(ctx, id, '', '', proUrl(ctx.env, ctx.url) + '/link/' + tok);
}

// ---------- admin: quote requests ----------
function qLabel(q) { return q.lead_id || 'Q-' + q.id; }
async function adminQuotes(ctx, msg, err) {
  const env = ctx.env, me = ctx.me, p = ctx.url.searchParams;
  const fst = p.has('status') ? p.get('status') : 'New', ftrade = normTrade(p.get('trade') || '');
  let sql = 'SELECT q.*, c.name cname FROM quotes q LEFT JOIN contractors c ON c.id = q.contractor_id WHERE 1 = 1', args = [];
  if (QSTATUS.indexOf(fst) >= 0) { sql += ' AND q.status = ?'; args.push(fst); }
  if (ftrade) { sql += ' AND q.trade = ?'; args.push(ftrade); }
  const rows = (await env.DB.prepare(sql + ' ORDER BY q.id DESC LIMIT 300').bind(...args).all()).results;
  const counts = (await env.DB.prepare('SELECT status, COUNT(*) n FROM quotes GROUP BY status').all()).results;
  const cnt = {}; counts.forEach(r => { cnt[r.status] = r.n; });
  let b = '<p class="eyebrow">Admin</p><h1>Quote requests</h1>' + adminNav('/admin/quotes') + note(msg) + note(err, 'err');
  b += '<div class="row">' + QSTATUS.concat(['']).map(s => '<a class="btn ' + (s === fst ? '' : 'ghost ') + 'sm" href="/admin/quotes?status=' + encodeURIComponent(s) + (ftrade ? '&trade=' + encodeURIComponent(ftrade) : '') + '">' + (s || 'All') + (s ? ' (' + (cnt[s] || 0) + ')' : '') + '</a>').join('') + '</div>';
  b += '<form method="get" class="card row" style="align-items:flex-end"><input type="hidden" name="status" value="' + esc(fst) + '"><label>Trade<select name="trade">' + opt('', 'Any trade', ftrade) + EN.map(x => opt(x, x, ftrade)).join('') + '</select></label><button class="btn sm">Filter</button></form>';
  b += '<div class="card scroll"><table><thead><tr><th>Request</th><th>Received</th><th>Homeowner</th><th>Trade</th><th>Where</th><th>Status</th><th></th></tr></thead><tbody>' + (rows.map(q =>
    '<tr><td><b>' + esc(qLabel(q)) + '</b></td><td>' + fmtDate(q.received_on, 'en') + '</td><td>' + esc(q.name || '') + '<br><span class="muted">' + esc(q.phone || '') + '</span></td><td>' + esc(q.trade || '') + '</td><td>' + esc([q.city, q.zip].filter(Boolean).join(' ')) + '</td>' +
    '<td><span class="chip ' + (q.status === 'New' ? 'New' : q.status === 'Matched' ? 'Won' : 'void') + '">' + esc(q.status) + '</span>' + (q.cname ? '<br><span class="muted">' + esc(q.cname) + '</span>' : '') + '</td><td class="r"><a class="btn ' + (q.status === 'New' ? '' : 'ghost ') + 'sm" href="/admin/quotes/' + q.id + '">' + (q.status === 'New' ? 'Match' : 'Open') + '</a></td></tr>').join('') || '<tr><td>No requests here.</td></tr>') + '</tbody></table></div>';
  b += '<details class="card"><summary style="font-weight:700;cursor:pointer">Add a request by hand</summary><form method="post" class="stack" style="max-width:none;margin-top:14px">' + hidden(me) + quoteFields({received_on: today()}) + '<div><button class="btn">Add request</button></div></form></details>';
  b += '<p class="muted">Requests from the website’s form come in through the sheet backup (see Sheet backup). You can also add one here after a phone call.</p>';
  return html(shell(ctx, 'Quote requests', b, 'admin'));
}
function quoteFields(q) {
  return '<div class="grid2"><label>Lead ID (from the forms sheet)<input name="lead_id" maxlength="20" placeholder="DS-1001" value="' + esc(q.lead_id || '') + '"></label><label>Received<input type="date" name="received_on" value="' + esc(q.received_on || '') + '"></label>' +
    '<label>Homeowner name<input name="name" maxlength="100" value="' + esc(q.name || '') + '"></label><label>Phone<input name="phone" maxlength="40" value="' + esc(q.phone || '') + '"></label>' +
    '<label>Email<input name="email" maxlength="200" value="' + esc(q.email || '') + '"></label><label>Trade<select name="trade">' + opt('', '', q.trade || '') + EN.map(x => opt(x, x, q.trade || '')).join('') + (q.trade && EN.indexOf(q.trade) < 0 ? opt(q.trade, q.trade, q.trade) : '') + '</select></label>' +
    '<label>Street address<input name="address" maxlength="160" value="' + esc(q.address || '') + '"></label><label>City<input name="city" maxlength="60" value="' + esc(q.city || '') + '"></label><label>ZIP<input name="zip" maxlength="10" value="' + esc(q.zip || '') + '"></label></div>' +
    '<label>What they need<textarea name="details" maxlength="1000">' + esc(q.details || '') + '</textarea></label>';
}
function readQuote(f) {
  const d = f.get('received_on');
  return {lead_id: clip(f.get('lead_id'), 20).toUpperCase() || null, received_on: /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d : today(), name: clip(f.get('name'), 100), phone: clip(f.get('phone'), 40),
    email: clip(f.get('email'), 200), trade: normTrade(f.get('trade') || ''), address: clip(f.get('address'), 160), city: clip(f.get('city'), 60), zip: clip(f.get('zip'), 10), details: clip(f.get('details'), 1000)};
}
const QCOLS = ['lead_id', 'received_on', 'name', 'phone', 'email', 'trade', 'address', 'city', 'zip', 'details'];
async function insertQuote(env, v, source) {
  const r = await env.DB.prepare('INSERT INTO quotes (' + QCOLS.join(', ') + ', source) VALUES (' + QCOLS.map(() => '?').join(', ') + ', ?)').bind(...QCOLS.map(k => v[k] || null), source).run();
  return r.meta.last_row_id;
}
async function adminAddQuote(ctx, f) {
  const v = readQuote(f);
  if (!v.name && !v.phone) { return adminQuotes(ctx, '', 'Add at least the homeowner’s name or phone.'); }
  let id;
  try { id = await insertQuote(ctx.env, v, 'admin'); } catch (e) { return adminQuotes(ctx, '', 'That lead ID is already in the list.'); }
  await logEvent(ctx.env, {actor: ctx.me.email, kind: 'quote_added', detail: (v.lead_id || 'Q-' + id) + ' ' + v.trade});
  return redirect('/admin/quotes/' + id + '?m=qadded');
}
async function adminQuote(ctx, id, msg, err) {
  const env = ctx.env, me = ctx.me;
  const q = await env.DB.prepare('SELECT q.*, c.name cname, c.email cemail FROM quotes q LEFT JOIN contractors c ON c.id = q.contractor_id WHERE q.id = ?').bind(id).first();
  if (!q) { return null; }
  let b = '<p><a href="/admin/quotes">← Quote requests</a></p><div class="row"><span class="eyebrow">' + esc(qLabel(q)) + '</span><span class="chip ' + (q.status === 'New' ? 'New' : q.status === 'Matched' ? 'Won' : 'void') + '">' + esc(q.status) + '</span></div>' +
    '<h1>' + esc(q.trade || 'Quote request') + (q.city || q.zip ? ' · ' + esc([q.city, q.zip].filter(Boolean).join(' ')) : '') + '</h1>' + note(msg) + note(err, 'err');
  b += '<div class="card job"><div class="meta"><span>Homeowner: <b>' + esc(q.name || '') + '</b></span>' + (q.phone ? '<span>' + esc(q.phone) + '</span>' : '') + (q.email ? '<span>' + esc(q.email) + '</span>' : '') + '<span>Received ' + fmtDate(q.received_on, 'en') + '</span><span>From: ' + esc(q.source || '') + '</span></div>' +
    (q.address ? '<div class="meta"><span>' + esc(q.address) + '</span></div>' : '') + (q.details ? '<p style="color:var(--body)">' + esc(q.details) + '</p>' : '') + '</div>';
  if (q.status === 'Matched') {
    b += '<div class="card row"><span>Sent to <b>' + esc(q.cname || '') + '</b>' + (q.job_id ? ' as job <a href="/admin/jobs/' + q.job_id + '">' + esc(qLabel(q)) + '</a>' : '') + '.</span>' +
      '<form method="post" action="/admin/quotes/' + q.id + '/unmatch" class="inline" onsubmit="return confirm(\'Take this request back from the pro? Their job is removed if they haven’t started it.\')">' + hidden(me) + '<button class="btn ghost sm">Take it back</button></form></div>';
  }
  if (q.status === 'New') {
    const all = await rankPros(env, q), shown = Math.max(5, Math.min(500, Number(ctx.url.searchParams.get('n')) || 5)), cands = all.slice(0, shown);
    b += '<div class="card scroll" id="pros"><h2>Match a pro</h2><p class="muted">Pros who take ' + esc(q.trade || 'this trade') + ': available first, then same ZIP, same city and best rated. Sending it gives the pro this homeowner’s contact details in their portal. Call or text the pro too, since the portal doesn’t notify them yet.</p><table><tbody>' + (cands.map(c =>
      '<tr><td><b>' + esc(c.name) + '</b><br><span class="muted">' + esc([c.business, c.phone].filter(Boolean).join(' · ')) + '</span></td><td>' + nearChip(c) + ' ' + ratingChip(c.stats) + (c.specialized ? ' <span class="chip New">★ Specialized</span>' : '') + '</td><td>' + availChip(c) + '</td><td class="r">' + c.open_jobs + ' open</td>' +
      '<td class="r"><form method="post" action="/admin/quotes/' + q.id + '/match" class="inline">' + hidden(me) + '<input type="hidden" name="contractor_id" value="' + c.id + '"><button class="btn sm' + (c.available ? '' : ' ghost') + '">Send to ' + esc(c.name.split(' ')[0]) + '</button></form></td></tr>').join('') ||
      '<tr><td>No active pro has ' + esc(q.trade || 'this trade') + ' on their profile yet.</td></tr>') + '</tbody></table>';
    if (all.length > shown) { b += '<p><a class="btn ghost sm" href="/admin/quotes/' + q.id + '?n=' + (shown + 5) + '#pros">Show 5 more</a> <span class="muted">' + (all.length - shown) + ' more with ' + esc(q.trade || 'this trade') + '</span></p>'; }
    else if (all.length > 5) { b += '<p class="muted">That’s everyone with ' + esc(q.trade || 'this trade') + '.</p>'; }
    const others = (await env.DB.prepare('SELECT id, name, business, available FROM contractors WHERE active = 1 AND is_admin = 0 ORDER BY available DESC, name').all()).results;
    if (others.length) {
      b += '<form method="post" action="/admin/quotes/' + q.id + '/match" class="row" style="margin-top:12px">' + hidden(me) + '<label>Or send to anyone<select name="contractor_id">' + others.map(c => opt(c.id, c.name + (c.business ? ' · ' + c.business : '') + (c.available ? '' : ' (not available)'), '')).join('') + '</select></label><button class="btn ghost sm" style="align-self:flex-end">Send</button></form>';
    }
    b += '</div>';
  }
  b += '<form method="post" class="card stack" style="max-width:none"><h2>Edit request</h2>' + hidden(me) + quoteFields(q) +
    '<label>Status<select name="status">' + ['New', 'Closed', 'Spam'].concat(q.status === 'Matched' ? ['Matched'] : []).map(s => opt(s, s, q.status)).join('') + '</select></label><div><button class="btn">Save</button></div></form>';
  return html(shell(ctx, qLabel(q), b, 'admin'));
}
async function adminSaveQuote(ctx, id, f) {
  const env = ctx.env, v = readQuote(f), s = f.get('status');
  const q = await env.DB.prepare('SELECT * FROM quotes WHERE id = ?').bind(id).first();
  if (!q) { return null; }
  const status = q.status === 'Matched' ? 'Matched' : (['New', 'Closed', 'Spam'].indexOf(s) >= 0 ? s : q.status);
  try { await env.DB.prepare('UPDATE quotes SET ' + QCOLS.map(k => k + ' = ?').join(', ') + ', status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(...QCOLS.map(k => v[k] || null), status, id).run(); }
  catch (e) { return adminQuote(ctx, id, '', 'That lead ID is already used by another request.'); }
  await logEvent(env, {actor: ctx.me.email, kind: 'quote_saved', detail: (v.lead_id || 'Q-' + id) + ' ' + status});
  return redirect('/admin/quotes/' + id + '?m=saved');
}
// The admin home page's "Give out jobs" panel: each waiting quote request with its best five pros, one tap to send, and 5 more on request.
const GIVE_CSS = '<style>.give{display:grid;gap:12px}.give-q{display:grid;gap:10px}.give-q .top{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline}.give-q h3{margin:0;font-size:19px}' +
  '.give-q .det{margin:0;color:var(--body);font-size:15px}.give-pros{display:grid;gap:8px}.give-pro{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--line);border-radius:12px}' +
  '.give-pro .who{flex:1 1 180px;min-width:0}.give-pro .who b{display:block}.give-pro .tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.give-pro .tags .chip{min-height:22px;font-size:12px;padding:1px 8px}.give-pro form{flex:none}' +
  '.give-done{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}' +
  '@media (max-width:640px){.give-pro form,.give-pro form .btn{width:100%}}</style>';
export async function giveJobsPanel(ctx) {
  const env = ctx.env, me = ctx.me;
  const [w1, t1, g1] = await env.DB.batch([env.DB.prepare("SELECT * FROM quotes WHERE status = 'New' ORDER BY COALESCE(received_on, created_at), id LIMIT 8"),
    env.DB.prepare("SELECT n FROM counters WHERE k = 'quotes_new'"),
    env.DB.prepare("SELECT q.id, q.lead_id, q.trade, c.name cname, j.status jstatus FROM quotes q JOIN contractors c ON c.id = q.contractor_id LEFT JOIN jobs j ON j.id = q.job_id WHERE q.status = 'Matched' AND date(q.updated_at, '-6 hours') = ? ORDER BY q.updated_at DESC LIMIT 5").bind(today())]);
  const waiting = w1.results, total = (t1.results[0] && t1.results[0].n) || 0, given = g1.results;
  let b = GIVE_CSS + '<section class="give" id="give"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Give out jobs' + (total ? ' (' + total + ' waiting)' : '') + '</h2><a class="btn ghost sm" href="/admin/quotes">All quote requests</a></div>';
  if (!waiting.length) { b += '<div class="card"><p style="margin:0">No quote requests waiting. New ones show up here.</p></div>'; }
  const ranked = await rankAll(env, waiting);
  for (const q of waiting) {
    const all = ranked[q.id] || [], shown = Math.max(5, Math.min(500, Number(ctx.url.searchParams.get('p' + q.id)) || 5)), cands = all.slice(0, shown);
    b += '<div class="card give-q" id="q' + q.id + '"><div class="top"><h3>' + esc(q.trade || 'Quote request') + (q.city || q.zip ? ' · ' + esc([q.city, q.zip].filter(Boolean).join(' ')) : '') + '</h3><span class="muted">' + esc(qLabel(q)) + (q.received_on ? ' · ' + fmtDate(q.received_on, 'en') : '') + '</span></div>' +
      (q.details ? '<p class="det">' + esc(clip(q.details, 140)) + '</p>' : '') + '<div class="give-pros">';
    b += cands.map(c => '<div class="give-pro"><div class="who"><b>' + esc(c.name) + '</b><div class="tags">' + nearChip(c) + ratingChip(c.stats) + (c.specialized ? '<span class="chip New">★ Specialized</span>' : '') +
      (c.available ? '<span class="chip Won">Available</span>' : '<span class="chip void">Not available</span>') + '<span class="chip">' + c.open_jobs + ' open job' + (c.open_jobs === 1 ? '' : 's') + '</span></div></div>' +
      '<form method="post" action="/admin/quotes/' + q.id + '/match">' + hidden(me) + '<input type="hidden" name="contractor_id" value="' + c.id + '"><input type="hidden" name="back" value="home"><button class="btn sm' + (c.available ? '' : ' ghost') + '" aria-label="Give ' + esc(qLabel(q)) + ' to ' + esc(c.name) + '">Give to ' + esc(c.name.split(' ')[0]) + '</button></form></div>').join('') ||
      '<p class="muted" style="margin:0">No active pro has ' + esc(q.trade || 'this trade') + ' on their profile yet.</p>';
    b += '</div><div class="row">' + (all.length > shown ? '<a class="btn ghost sm" href="/admin?p' + q.id + '=' + (shown + 5) + '#q' + q.id + '">Show 5 more</a>' : (all.length > 5 ? '<span class="muted">That’s everyone with ' + esc(q.trade || 'this trade') + '.</span>' : '')) + '<a href="/admin/quotes/' + q.id + '">Details and anyone else</a></div></div>';
  }
  if (total > waiting.length) { b += '<p><a href="/admin/quotes">See the other ' + (total - waiting.length) + '</a></p>'; }
  if (given.length) {
    b += '<div class="card stack" style="max-width:none"><h3 style="margin:0">Given out today</h3>' + given.map(g => '<div class="give-done"><span>' + esc(qLabel(g)) + ' · ' + esc(g.trade || '') + ' → <b>' + esc(g.cname) + '</b></span>' +
      (!g.jstatus || g.jstatus === 'New' ? '<form method="post" action="/admin/quotes/' + g.id + '/unmatch" class="inline" onsubmit="return confirm(\'Take this job back from the pro?\')">' + hidden(me) + '<input type="hidden" name="back" value="home"><button class="btn ghost sm">Take it back</button></form>' : '<span class="muted">Pro has started it</span>') + '</div>').join('') + '</div>';
  }
  return b + '</section>';
}
export async function matchQuote(env, qid, cid, actor) {
  const q = await env.DB.prepare('SELECT * FROM quotes WHERE id = ?').bind(qid).first();
  if (!q) { return 'Request not found.'; }
  if (q.status !== 'New') { return 'This request isn’t open anymore.'; }
  const c = await env.DB.prepare('SELECT * FROM contractors WHERE id = ? AND active = 1').bind(cid).first();
  if (!c) { return 'Pick an active contractor.'; }
  if (c.agreement_ended_at) { return c.name + '\u2019s agreement has ended, so they can\u2019t get new jobs. Restore it on their contractor page first.'; }
  const lead = q.lead_id || 'Q-' + q.id;
  const title = (q.details ? clip(q.details.split(/[.\n]/)[0], 80) : '') || q.trade || 'Homeowner request';
  let jid;
  try {
    const r = await env.DB.prepare("INSERT INTO jobs (lead_id, contractor_id, title, trade, zip, city, homeowner_name, homeowner_phone, address, details, status, sent_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?)")
      .bind(lead, cid, title, q.trade || null, q.zip || null, q.city || null, q.name || null, q.phone || null, q.address || null, q.details || null, today()).run();
    jid = r.meta.last_row_id;
    if (q.email) { await setHomeowner(env, jid, q.email); }
  } catch (e) { return 'A job with lead ID ' + lead + ' already exists. Change the request’s lead ID or remove the old job first.'; }
  await env.DB.prepare("UPDATE quotes SET status = 'Matched', contractor_id = ?, job_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").bind(cid, jid, qid).run();
  await logEvent(env, {contractor_id: cid, job_id: jid, actor: actor, kind: 'quote_matched', detail: lead + ' to ' + c.name});
  return '';
}
async function unmatchQuote(ctx, qid) {
  const env = ctx.env;
  const q = await env.DB.prepare('SELECT q.*, j.status jstatus FROM quotes q LEFT JOIN jobs j ON j.id = q.job_id WHERE q.id = ?').bind(qid).first();
  if (!q) { return null; }
  if (q.status !== 'Matched') { return redirect('/admin/quotes/' + qid); }
  if (q.job_id && q.jstatus && q.jstatus !== 'New') { return adminQuote(ctx, qid, '', 'The pro has already updated this job, so it can’t be taken back here. Change it on the job page instead.'); }
  const st = [env.DB.prepare("UPDATE quotes SET status = 'New', contractor_id = NULL, job_id = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?").bind(qid)];
  // Older log lines keep their text but stop pointing at the job, since its number can be used again for a later job.
  if (q.job_id) { st.push(env.DB.prepare('UPDATE events SET job_id = NULL WHERE job_id = ?').bind(q.job_id), env.DB.prepare('DELETE FROM messages WHERE job_id = ?').bind(q.job_id), env.DB.prepare('DELETE FROM invoices WHERE job_id = ?').bind(q.job_id), env.DB.prepare('DELETE FROM jobs WHERE id = ?').bind(q.job_id)); }
  await env.DB.batch(st);
  await logEvent(env, {contractor_id: q.contractor_id, actor: ctx.me.email, kind: 'quote_unmatched', detail: qLabel(q)});
  return redirect('/admin/quotes/' + qid + '?m=unmatched');
}

// ---------- sheet backup ----------
async function setting(env, k) { const r = await env.DB.prepare('SELECT v FROM settings WHERE k = ?').bind(k).first(); return r ? r.v : ''; }
async function setSetting(env, k, v) { await env.DB.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, v).run(); }
async function adminSync(ctx, msg, key) {
  const env = ctx.env, me = ctx.me;
  const has = !!(await setting(env, 'sync_key_hash')), lastE = await setting(env, 'last_export'), lastI = await setting(env, 'last_import');
  let b = '<p class="eyebrow">Admin</p><h1>Sheet backup</h1>' + adminNav('/admin/sync') + note(msg);
  b += '<div class="card stack" style="max-width:none"><p>A Google Sheet in your account keeps a copy of contractors, quote requests, jobs and invoices, refreshed every 10 minutes. If this site is down, work from the sheet. Write anything you do meanwhile on its <b>Offline changes</b> and <b>Offline quotes</b> tabs, and the next sync brings it in here once the site is back.</p>' +
    '<div class="meta"><span>Sync key: <b>' + (has ? 'set' : 'not set yet') + '</b></span><span>Last copy to the sheet: <b>' + esc(lastE || 'never') + '</b></span><span>Last changes brought in: <b>' + esc(lastI || 'never') + '</b></span></div></div>';
  if (key) {
    b += '<div class="card stack" style="max-width:none"><h2>Your new sync key</h2><p>Paste it into the sheet’s script as the <b>SYNC_KEY</b> script property (steps below). It’s shown only now. Making a new key stops the old one from working.</p><p class="code" id="sk">' + esc(key) + '</p>' +
      '<div><button type="button" class="btn sm" onclick="navigator.clipboard.writeText(document.getElementById(\'sk\').textContent);this.textContent=\'Copied\'">Copy key</button></div></div>';
  }
  b += '<form method="post" action="/admin/sync/key" class="card row"' + (has ? ' onsubmit="return confirm(\'Make a new key? The sheet stops syncing until you paste the new one.\')"' : '') + '>' + hidden(me) + '<button class="btn' + (has ? ' ghost' : '') + '">' + (has ? 'Make a new sync key' : 'Make a sync key') + '</button></form>';
  b += '<div class="card"><h2>Set up the sheet (once)</h2><ol style="margin:10px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px">' +
    '<li>Open the <b>Downstreet portal backup</b> sheet in your business Google account, then <b>Extensions → Apps Script</b>.</li>' +
    '<li>Paste the file <b>portal/sheet-sync/Sync.gs</b> from the site’s code over everything and save.</li>' +
    '<li>In <b>Project Settings → Script properties</b>, add <b>SYNC_KEY</b> with the key from this page. Optional: add <b>FORMS_SHEET_ID</b> with the ID of the website forms sheet so new homeowner requests flow in.</li>' +
    '<li>Run <b>setup</b> once and allow access. It builds the tabs, syncs, and sets the 10-minute timer.</li></ol></div>';
  return html(shell(ctx, 'Sheet backup', b, 'admin'));
}
async function makeSyncKey(ctx) {
  const key = 'dsk_' + rand(24);
  await setSetting(ctx.env, 'sync_key_hash', await sha(key));
  await logEvent(ctx.env, {actor: ctx.me.email, kind: 'sync_key_made'});
  return adminSync(ctx, 'New sync key made.', key);
}
async function syncAuthed(req, env) {
  const h = req.headers.get('Authorization') || '', m = h.match(/^Bearer (dsk_[a-f0-9]{48})$/);
  if (!m) { return false; }
  const want = await setting(env, 'sync_key_hash');
  return !!want && safeEqual(await sha(m[1]), want);
}
async function exportAll(env) {
  const tm = await tradeMap(env);
  const pros = (await env.DB.prepare("SELECT c.*, (SELECT COUNT(*) FROM jobs WHERE contractor_id = c.id AND status IN ('New','Booked','Quoted')) open_jobs, (SELECT COALESCE(SUM(amount_cents),0) FROM invoices WHERE contractor_id = c.id AND status IN ('open','zelle_sent','processing')) owed FROM contractors c WHERE c.is_admin = 0 ORDER BY c.name").all()).results;
  const quotes = (await env.DB.prepare('SELECT q.*, c.name cname, c.email cemail FROM quotes q LEFT JOIN contractors c ON c.id = q.contractor_id ORDER BY q.id DESC').all()).results;
  const jobs = (await env.DB.prepare('SELECT j.*, c.name cname, c.email cemail, i.amount_cents fee, i.status inv_status FROM jobs j JOIN contractors c ON c.id = j.contractor_id LEFT JOIN invoices i ON i.job_id = j.id ORDER BY j.id DESC').all()).results;
  const invs = (await env.DB.prepare('SELECT i.*, c.name cname, j.lead_id FROM invoices i JOIN contractors c ON c.id = i.contractor_id LEFT JOIN jobs j ON j.id = i.job_id ORDER BY i.id DESC').all()).results;
  const d = c => (c == null ? '' : c / 100);
  return {
    generated: new Date().toISOString(),
    tabs: {
      Contractors: [['Name', 'Business', 'Email', 'Phone', 'Trades', 'Specialized', 'Available', 'Availability note', 'Open jobs', 'Fees owed', 'Account']].concat(pros.map(c => {
        const tr = tm[c.id] || [];
        return [c.name, c.business || '', c.email, c.phone || '', tr.map(r => r.trade).join(', '), (tr.filter(r => r.specialized)[0] || {}).trade || '', c.available ? 'Yes' : 'No', c.available_note || '', c.open_jobs, d(c.owed), c.active ? 'Active' : 'Off'];
      })),
      Quotes: [['Lead ID', 'Received', 'Status', 'Homeowner', 'Phone', 'Email', 'Trade', 'Address', 'City', 'ZIP', 'Details', 'Sent to', 'Pro email', 'From']].concat(quotes.map(q =>
        [qLabel(q), q.received_on || '', q.status, q.name || '', q.phone || '', q.email || '', q.trade || '', q.address || '', q.city || '', q.zip || '', q.details || '', q.cname || '', q.cemail || '', q.source || ''])),
      Jobs: [['Lead ID', 'Pro', 'Pro email', 'Job', 'Trade', 'Status', 'Next step', 'Homeowner', 'Phone', 'Address', 'City', 'ZIP', 'Sent on', 'Collected', 'Collected on', 'Fee', 'Fee status']].concat(jobs.map(j =>
        [j.lead_id || '', j.cname, j.cemail, j.title, j.trade || '', j.status, j.next_step || '', j.homeowner_name || '', j.homeowner_phone || '', j.address || '', j.city || '', j.zip || '', j.sent_on || '', d(j.amount_cents), j.collected_on || '', d(j.fee), j.inv_status || ''])),
      Invoices: [['Invoice', 'Pro', 'Lead ID', 'Amount', 'Status', 'Due', 'Paid on', 'Method']].concat(invs.map(i => ['INV-' + (1000 + i.id), i.cname, i.lead_id || '', d(i.amount_cents), i.status, i.due_on || '', i.paid_at || '', i.method || '']))
    }
  };
}
async function importAll(env, body) {
  const out = {quotes: Object.create(null), changes: Object.create(null)}; // keys come from the sheet, so no prototype
  for (const raw of (body.quotes || []).slice(0, 500)) {
    const v = {lead_id: clip(raw.lead_id, 20).toUpperCase(), received_on: /^\d{4}-\d{2}-\d{2}/.test(raw.received || '') ? String(raw.received).slice(0, 10) : today(), name: clip(raw.name, 100), phone: clip(raw.phone, 40),
      email: clip(raw.email, 200), trade: normTrade(raw.trade || ''), address: clip(raw.address, 160), city: clip(raw.city, 60), zip: clip(raw.zip, 10), details: clip(raw.details, 1000)};
    if (!v.lead_id) { continue; }
    if (await env.DB.prepare('SELECT id FROM quotes WHERE lead_id = ?').bind(v.lead_id).first()) { out.quotes[v.lead_id] = 'already here'; continue; }
    if (!v.name && !v.phone) { out.quotes[v.lead_id] = 'skipped: no name or phone'; continue; }
    await insertQuote(env, v, raw.source === 'offline' ? 'sheet (offline)' : 'website form');
    out.quotes[v.lead_id] = 'added';
  }
  for (const ch of (body.changes || []).slice(0, 300)) {
    const row = String(ch.row || ''), type = String(ch.type || '').toLowerCase().trim(), lead = clip(ch.lead_id, 20).toUpperCase(), email = normEmail(ch.email), val = String(ch.value || '').trim();
    let res = 'done';
    if (type === 'match') {
      const q = lead && await env.DB.prepare('SELECT id FROM quotes WHERE lead_id = ?').bind(lead).first();
      const c = email && await env.DB.prepare('SELECT id FROM contractors WHERE email = ?').bind(email).first();
      res = !q ? 'error: no request with that lead ID' : !c ? 'error: no pro with that email' : (await matchQuote(env, q.id, c.id, 'sheet sync')) || 'done';
      if (res !== 'done' && res.indexOf('error') !== 0) { res = 'error: ' + res; }
    } else if (type === 'available') {
      const yes = /^(y|yes|si|sí|1|true|available)$/i.test(val), no = /^(n|no|0|false|not available)$/i.test(val);
      const c = email && await env.DB.prepare('SELECT id FROM contractors WHERE email = ?').bind(email).first();
      if (!c) { res = 'error: no pro with that email'; }
      else if (!yes && !no) { res = 'error: Value should be Yes or No'; }
      else {
        await env.DB.prepare('UPDATE contractors SET available = ?, available_note = ? WHERE id = ?').bind(yes ? 1 : 0, clip(ch.note, 120) || null, c.id).run();
        await logEvent(env, {contractor_id: c.id, actor: 'sheet sync', kind: 'availability', detail: yes ? 'available' : 'not available'});
      }
    } else if (type === 'quote status') {
      const s = QSTATUS.filter(x => x.toLowerCase() === val.toLowerCase())[0];
      const q = lead && await env.DB.prepare('SELECT id, status FROM quotes WHERE lead_id = ?').bind(lead).first();
      if (!q) { res = 'error: no request with that lead ID'; }
      else if (!s || s === 'Matched') { res = 'error: Value should be New, Closed or Spam'; }
      else if (q.status === 'Matched') { res = 'error: already sent to a pro'; }
      else { await env.DB.prepare('UPDATE quotes SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(s, q.id).run(); }
    } else { res = 'error: Type should be Match, Available or Quote status'; }
    out.changes[row] = res;
  }
  return out;
}
export async function syncRoute(req, env, p, M) {
  if (p !== '/sync/export' && p !== '/sync/import') { return null; }
  if (!(await syncAuthed(req, env))) { return json({error: 'Sync key missing or wrong. Make a new one on the Sheet backup page.'}, 401); }
  if (p === '/sync/export' && M === 'GET') {
    const data = await exportAll(env);
    await setSetting(env, 'last_export', data.generated.slice(0, 16).replace('T', ' ') + ' UTC');
    return json(data);
  }
  if (p === '/sync/import' && M === 'POST') {
    let body; try { body = await req.json(); } catch (e) { return json({error: 'bad JSON'}, 400); }
    const out = await importAll(env, body || {});
    if (Object.keys(out.quotes).some(k => out.quotes[k] === 'added') || Object.keys(out.changes).length) {
      await setSetting(env, 'last_import', new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC');
    }
    return json(out);
  }
  return json({error: 'not found'}, 404);
}

// ---------- routing for signed-in pages ----------
export async function hubRoute(ctx, p, M, form) {
  const mk = ctx.url.searchParams.get('m');
  if (p === '/profile') {
    if (M === 'POST') { return postProfile(ctx, form); }
    return pageProfile(ctx, mk === 'psaved' ? HW[ctx.lang].saved : '');
  }
  if (p.indexOf('/admin') !== 0 || !ctx.me.is_admin) { return null; }
  const FLASH = {added: 'Contractor added.', saved: 'Saved.', qadded: 'Request added.', matched: 'Sent to the pro. It’s in their portal now. Give them a call or text so they know.', unmatched: 'Taken back. The request is open again.'};
  const fl = FLASH[mk] || '';
  if (p === '/admin/contractors') { return M === 'POST' ? adminAddPro(ctx, form) : adminPros(ctx, fl); }
  let m = p.match(/^\/admin\/contractors\/(\d+)(\/link)?$/);
  if (m) {
    const id = Number(m[1]);
    if (M === 'POST') { return m[2] ? adminProLink(ctx, id) : adminSavePro(ctx, id, form); }
    return adminPro(ctx, id, fl);
  }
  if (p === '/admin/quotes') { return M === 'POST' ? adminAddQuote(ctx, form) : adminQuotes(ctx, fl); }
  m = p.match(/^\/admin\/quotes\/(\d+)(?:\/(match|unmatch))?$/);
  if (m) {
    const id = Number(m[1]);
    if (M === 'POST' && m[2] === 'match') {
      const e = await matchQuote(ctx.env, id, Number(form.get('contractor_id')) || 0, ctx.me.email);
      if (!e && form.get('back') === 'home') { return redirect('/admin?m=given#give'); }
      return e ? adminQuote(ctx, id, '', e) : redirect('/admin/quotes/' + id + '?m=matched');
    }
    if (M === 'POST' && m[2] === 'unmatch') { const r = await unmatchQuote(ctx, id); return form.get('back') === 'home' && r && r.status === 303 && /m=unmatched/.test(r.headers.get('Location') || '') ? redirect('/admin?m=takenback#give') : r; }
    if (M === 'POST') { return adminSaveQuote(ctx, id, form); }
    return adminQuote(ctx, id, fl);
  }
  if (p === '/admin/sync') { return adminSync(ctx, fl); }
  if (p === '/admin/sync/key' && M === 'POST') { return makeSyncKey(ctx); }
  return null;
}
