// Downstreet Pro portal, part 5: chat between a homeowner and the pro on their job.
// Messages are encrypted where they're stored (see secure.js, table "messages"), readable by the two
// people on the job and by Downstreet admins for disputes. Every admin read is logged.
// Homeowners sign in with the same kind of 6-digit emailed code as pros, at /h.
// Keep this file free of backticks.
import {esc, html, shell, redirect, json, note, hidden, rand, sha, now, clip, normEmail, validEmail, logEvent, sendMail, mailReady, adminNav, demoAllowed} from './worker.js';
import {keyedHash, hashMatches, safeEqual} from './secure.js';
import {needFreshMfa} from './admin2fa.js';
import {rateBox, saveRating, rateRedirect} from './ratings.js';
import {chatOpen, closingNote, afterMessage, reportBox, saveReport, reportRedirect, attentionPanel, markHandled} from './safety.js';

const HOME_DAYS = 30, CODE_MIN = 10, MAX_LEN = 2000, PER_HOUR = 30;

const CW = {
  en: {
    homeH: 'Your Downstreet jobs', homeP: 'Message the pro Downstreet matched you with.', signinH: 'Sign in to message your pro', signinP: 'Enter the email you gave Downstreet. We’ll email you a 6-digit code. No password needed.',
    email: 'Email', send: 'Email me a code', codeH: 'Check your email', codeP: 'If {email} is on a Downstreet job, a 6-digit code is on its way. It works for 10 minutes.', code: '6-digit code', verify: 'Sign in',
    demo: 'Demo homeowner: your code is {code}. Real homeowners get it by email.', wrong: 'That code didn’t work. Check it and try again, or ask for a new one.', expired: 'That code expired or was tried too many times. Ask for a new one.',
    tooMany: 'Too many codes asked for. Wait an hour and try again.', badEmail: 'That email doesn’t look right.', mailOff: 'Email codes aren’t switched on yet. Downstreet will reach you by phone for now.',
    noJobs: 'No jobs are linked to this email yet. Once Downstreet matches you with a pro, your job shows up here.', open: 'Open chat', signout: 'Sign out', newCode: 'Send a new code',
    chatWith: 'Chat with {name}', you: 'You', downstreet: 'Downstreet', placeholder: 'Write a message', sendMsg: 'Send', empty: 'No messages yet. Say hello and share what you need.',
    privacy: 'Messages are stored encrypted. Downstreet can read them only to help if something goes wrong with the job.', back: 'Back', slow: 'You’ve sent a lot of messages in the last hour. Try again a little later.',
    closed: 'This job is closed, so new messages are off.', noHome: 'The homeowner can read these once Downstreet adds their email to the job.', messages: 'Messages', homeowner: 'Homeowner'
  },
  es: {
    homeH: 'Sus trabajos de Downstreet', homeP: 'Escríbale al profesional que Downstreet le asignó.', signinH: 'Entre para escribirle a su profesional', signinP: 'Escriba el correo que le dio a Downstreet. Le enviaremos un código de 6 dígitos. No necesita contraseña.',
    email: 'Correo', send: 'Enviarme un código', codeH: 'Revise su correo', codeP: 'Si {email} está en un trabajo de Downstreet, le llegará un código de 6 dígitos. Sirve por 10 minutos.', code: 'Código de 6 dígitos', verify: 'Entrar',
    demo: 'Cliente de prueba: su código es {code}. Los clientes reales lo reciben por correo.', wrong: 'Ese código no funcionó. Revíselo e intente de nuevo, o pida uno nuevo.', expired: 'Ese código venció o se intentó demasiadas veces. Pida uno nuevo.',
    tooMany: 'Pidió demasiados códigos. Espere una hora e intente de nuevo.', badEmail: 'Ese correo no parece correcto.', mailOff: 'Los códigos por correo todavía no están activados. Por ahora Downstreet le llamará.',
    noJobs: 'Todavía no hay trabajos con este correo. Cuando Downstreet le asigne un profesional, su trabajo aparecerá aquí.', open: 'Abrir chat', signout: 'Salir', newCode: 'Enviar un código nuevo',
    chatWith: 'Chat con {name}', you: 'Usted', downstreet: 'Downstreet', placeholder: 'Escriba un mensaje', sendMsg: 'Enviar', empty: 'Todavía no hay mensajes. Salude y cuente lo que necesita.',
    privacy: 'Los mensajes se guardan cifrados. Downstreet solo los lee para ayudar si algo sale mal con el trabajo.', back: 'Volver', slow: 'Envió muchos mensajes en la última hora. Intente de nuevo un poco más tarde.',
    closed: 'Este trabajo está cerrado, así que ya no se pueden mandar mensajes.', noHome: 'El cliente podrá leerlos cuando Downstreet agregue su correo al trabajo.', messages: 'Mensajes', homeowner: 'Cliente'
  }
};
function tp(s, v) { return s.replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? '' : String(v[k]))); }
function code6() { const a = new Uint32Array(1); do { crypto.getRandomValues(a); } while (a[0] >= 4294000000); return String(a[0] % 1000000).padStart(6, '0'); } // no modulo bias
function getCookie(req, name) { const m = (req.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)')); return m ? decodeURIComponent(m[1]) : ''; }
function when(s, lang) { return new Date(s * 1000).toLocaleString(lang === 'es' ? 'es-US' : 'en-US', {timeZone: 'America/Chicago', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}); }
function first(name) { return String(name || '').split(' ')[0]; }

// A homeowner's email is stored encrypted, so jobs also keep a hash of it for lookups.
// Both the plain and the keyed form are checked, so setting HASH_KEY later doesn't break old jobs.
async function emailHashes(env, email) {
  const e = 'homeowner:' + normEmail(email);
  const plain = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(e)))).map(x => x.toString(16).padStart(2, '0')).join('');
  const keyed = await keyedHash(env, e);
  return keyed === plain ? [plain] : [keyed, plain];
}
export async function setHomeowner(env, jobId, email) {
  email = normEmail(email || '');
  if (!email) { await env.DB.prepare('UPDATE jobs SET homeowner_email = NULL, homeowner_hash = NULL WHERE id = ?').bind(jobId).run(); return; }
  if (!validEmail(email)) { return; }
  await env.DB.prepare('UPDATE jobs SET homeowner_email = ?, homeowner_hash = ? WHERE id = ?').bind(email, (await emailHashes(env, email))[0], jobId).run();
}

// ---------- messages ----------
async function messagesFor(env, jobId, after) {
  return (await env.DB.prepare('SELECT id, sender, body, created_at FROM messages WHERE job_id = ? AND id > ? ORDER BY id LIMIT 500').bind(jobId, after || 0).all()).results;
}
async function postMessage(env, jobId, sender, body) {
  body = clip(body, MAX_LEN);
  if (!body.trim()) { return 'empty'; }
  const n = await env.DB.prepare('SELECT COUNT(*) n FROM messages WHERE job_id = ? AND sender = ? AND created_at > ?').bind(jobId, sender, now() - 3600).first();
  if (n && n.n >= PER_HOUR) { return 'slow'; }
  await env.DB.prepare('INSERT INTO messages (job_id, sender, body, created_at) VALUES (?, ?, ?, ?)').bind(jobId, sender, body, now()).run();
  return '';
}
export async function msgCounts(env, contractorId) {
  const rows = (await env.DB.prepare('SELECT m.job_id, COUNT(*) n FROM messages m JOIN jobs j ON j.id = m.job_id WHERE j.contractor_id = ? GROUP BY m.job_id').bind(contractorId).all()).results;
  const out = {}; rows.forEach(r => { out[r.job_id] = r.n; }); return out;
}
export function chatLink(j, lang, counts) {
  const w = CW[lang] || CW.en, n = (counts && counts[j.id]) || 0;
  return '<p style="margin:0"><a href="/jobs/' + j.id + '/chat">' + w.messages + (n ? ' (' + n + ')' : '') + '</a></p>';
}
function names(job, lang) { const w = CW[lang] || CW.en; return {pro: first(job.cname) || 'Pro', homeowner: first(job.homeowner_name) || w.homeowner, admin: w.downstreet}; }
function bubble(m, mine, label, lang) {
  return '<div data-id="' + m.id + '" style="display:flex;flex-direction:column;align-items:' + (mine ? 'flex-end' : 'flex-start') + ';gap:2px">' +
    '<span class="muted" style="font-size:12px">' + esc(label) + ' · ' + esc(when(m.created_at, lang)) + '</span>' +
    '<div style="max-width:85%;padding:10px 14px;border-radius:16px;white-space:pre-wrap;word-wrap:break-word;' + (mine ? 'background:var(--accent);color:#1E2226' : 'background:var(--surface-2)') + '">' + esc(m.body) + '</div></div>';
}
function chatPage(ctx, opts) {
  const L = ctx.lang, w = CW[L] || CW.en, job = opts.job, nm = names(job, L), me = opts.as;
  const label = s => s === me ? w.you : nm[s] || s;
  const rows = opts.msgs.map(m => bubble(m, m.sender === me, label(m.sender), L)).join('');
  const last = opts.msgs.length ? opts.msgs[opts.msgs.length - 1].id : 0;
  let b = '<p><a href="' + opts.back + '">← ' + w.back + '</a></p><h1 style="font-size:28px">' + esc(tp(w.chatWith, {name: opts.other})) + '</h1><p class="muted">' + esc((job.lead_id ? job.lead_id + ' · ' : '') + (job.title || '')) + '</p>' + note(opts.msg) + note(opts.err, 'err');
  b += '<section class="card" style="display:flex;flex-direction:column;gap:12px;min-height:200px" id="msgs" aria-live="polite">' + (rows || '<p class="muted" id="empty">' + w.empty + '</p>') + '</section>';
  if (opts.canPost) {
    b += '<form method="post" action="' + opts.base + '" class="card stack" style="max-width:none">' + '<input type="hidden" name="csrf" value="' + esc(opts.csrf) + '">' +
      '<label class="sr" style="position:absolute;left:-9999px" for="msgbox">' + w.placeholder + '</label><textarea id="msgbox" name="body" maxlength="' + MAX_LEN + '" required placeholder="' + esc(w.placeholder) + '" style="min-height:90px"></textarea><div><button class="btn">' + w.sendMsg + '</button></div></form>';
  } else if (opts.closedNote) { b += note(opts.closedNote, 'demo'); }
  if (opts.extra) { b += opts.extra; }
  b += '<p class="muted">' + w.privacy + '</p>';
  if (opts.poll) {
    // Checks for new messages every 5 seconds while the page is open, and adds them safely as text.
    b += '<script>(function(){var last=' + Number(last) + ',box=document.getElementById("msgs");var L=' + JSON.stringify({me: me, names: {pro: nm.pro, homeowner: nm.homeowner, admin: nm.admin}, you: w.you}).replace(/</g, '\\u003c') + ';' +
      'function add(m){var e=document.getElementById("empty");if(e)e.remove();var o=document.createElement("div");var mine=m.sender===L.me;o.style.cssText="display:flex;flex-direction:column;gap:2px;align-items:"+(mine?"flex-end":"flex-start");' +
      'var s=document.createElement("span");s.className="muted";s.style.fontSize="12px";s.textContent=(mine?L.you:(L.names[m.sender]||m.sender))+" · "+m.at;var d=document.createElement("div");' +
      'd.style.cssText="max-width:85%;padding:10px 14px;border-radius:16px;white-space:pre-wrap;word-wrap:break-word;"+(mine?"background:var(--accent);color:#1E2226":"background:var(--surface-2)");d.textContent=m.body;o.appendChild(s);o.appendChild(d);box.appendChild(o);}' +
      'function tick(){if(document.hidden)return;fetch("' + opts.base + '/poll?after="+last,{credentials:"same-origin"}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.msgs)return;j.msgs.forEach(function(m){if(m.id>last){add(m);last=m.id;}});}).catch(function(){});}' +
      'setInterval(tick,5000);window.scrollTo(0,document.body.scrollHeight);})();</script>';
  }
  return b;
}
function pollJson(msgs, lang) { return json({msgs: msgs.map(m => ({id: m.id, sender: m.sender, body: m.body, at: when(m.created_at, lang)}))}); }
function canPost(job) { return chatOpen(job); }

// ---------- homeowners (/h) ----------
async function loadHome(req, env) {
  const tok = getCookie(req, 'ds_h');
  if (!/^[a-f0-9]{64}$/.test(tok)) { return null; }
  const row = await env.DB.prepare('SELECT * FROM hsessions WHERE token_hash = ? AND expires_at > ?').bind(await sha(tok), now()).first();
  if (!row) { return null; }
  row.hashes = String(row.email_hash || '').split(',').filter(Boolean);
  if (row.demo && !(await demoAllowed(env))) { return null; }
  return row;
}
function homeShell(ctx, title, body, hs) {
  const w = CW[ctx.lang] || CW.en;
  const top = hs ? '<form method="post" action="/h/signout" class="row" style="justify-content:flex-end"><input type="hidden" name="csrf" value="' + esc(hs.csrf) + '"><button class="btn ghost sm">' + w.signout + '</button></form>' : '';
  return html(shell(Object.assign({}, ctx, {me: null}), title, top + body));
}
function homeSignin(ctx, err) {
  const w = CW[ctx.lang] || CW.en;
  return homeShell(ctx, w.signinH, '<div class="card stack" style="max-width:520px;align-self:center;width:100%;gap:16px"><p class="eyebrow">Downstreet</p><h1 style="font-size:36px">' + w.signinH + '</h1><p style="color:var(--body)">' + w.signinP + '</p>' + note(err, 'err') +
    '<form method="post" action="/h/signin" class="stack"><label>' + w.email + '<input type="email" name="email" required autocomplete="email" maxlength="200"></label><div><button class="btn">' + w.send + '</button></div></form></div>');
}
function homeCode(ctx, email, err, demo) {
  const w = CW[ctx.lang] || CW.en;
  return homeShell(ctx, w.codeH, '<div class="card stack" style="max-width:520px;align-self:center;width:100%;gap:16px"><h1 style="font-size:36px">' + w.codeH + '</h1><p>' + esc(tp(w.codeP, {email: email})) + '</p>' + (demo ? note(esc(tp(w.demo, {code: demo})).replace(demo, '<b>' + demo + '</b>'), 'demo') : '') + note(err, 'err') +
    '<form method="post" action="/h/verify" class="stack"><input type="hidden" name="email" value="' + esc(email) + '"><label>' + w.code + '<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required autofocus></label><div><button class="btn">' + w.verify + '</button></div></form>' +
    '<form method="post" action="/h/signin"><input type="hidden" name="email" value="' + esc(email) + '"><button class="btn ghost sm">' + w.newCode + '</button></form></div>');
}
async function homeJobs(env, hs) {
  if (!hs.hashes.length) { return []; }
  return (await env.DB.prepare('SELECT j.*, c.name cname, c.business cbusiness FROM jobs j JOIN contractors c ON c.id = j.contractor_id WHERE j.homeowner_hash IN (' + hs.hashes.map(() => '?').join(', ') + ') ORDER BY j.id DESC LIMIT 50').bind(...hs.hashes).all()).results;
}
async function homeJob(env, hs, id) { return (await homeJobs(env, hs)).filter(j => j.id === id)[0] || null; }

export async function homeRoute(ctx, p, M, form) {
  if (p !== '/h' && p.indexOf('/h/') !== 0) { return null; }
  const env = ctx.env, req = ctx.req, w = CW[ctx.lang] || CW.en;
  if (p === '/h/signin' && M === 'POST') {
    const email = normEmail(form.get('email'));
    if (!validEmail(email)) { return homeSignin(ctx, w.badEmail); }
    const hashes = await emailHashes(env, email), key = 'h:' + hashes[hashes.length - 1], ip = req.headers.get('CF-Connecting-IP') || '';
    const demo = /@example\.com$/.test(email) && (await demoAllowed(env));
    if (!mailReady(env) && !demo) { return homeSignin(ctx, w.mailOff); }
    const has = await env.DB.prepare('SELECT id FROM jobs WHERE homeowner_hash IN (' + hashes.map(() => '?').join(', ') + ') LIMIT 1').bind(...hashes).first();
    const code = code6(), salt = rand(8);
    // Every request is counted and answered the same way, so nobody can tell which emails are on a job.
    // Count and store in one statement, so a burst of parallel requests can't slip past the hourly limit.
    const ins = await env.DB.prepare('INSERT INTO codes (email, ip, salt, code_hash, expires_at, created_at) SELECT ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM codes WHERE email = ? AND created_at > ?) < 5 AND (? = \'\' OR (SELECT COUNT(*) FROM codes WHERE ip = ? AND created_at > ?) < 15)')
      .bind(key, ip, salt, has ? await keyedHash(env, salt + code) : 'none', now() + CODE_MIN * 60, now(), key, now() - 3600, ip, ip, now() - 3600).run();
    if (!ins.meta.changes) { return homeSignin(ctx, w.tooMany); }
    if (has && demo) { return homeCode(ctx, email, '', code); }
    if (has) {
      const subject = ctx.lang === 'es' ? 'Su código de Downstreet: ' + code : 'Your Downstreet code: ' + code;
      const body = (ctx.lang === 'es' ? 'Su código es ' + code + '. Sirve por 10 minutos.' : 'Your code is ' + code + '. It works for 10 minutes.') + '\n\n' + (ctx.lang === 'es' ? 'Si usted no lo pidió, ignore este correo.' : 'If you didn’t ask for it, you can ignore this email.');
      await sendMail(env, email, subject, body);
    }
    return homeCode(ctx, email);
  }
  if (p === '/h/verify' && M === 'POST') {
    const email = normEmail(form.get('email')), code = String(form.get('code') || '').replace(/\D/g, '');
    if (!validEmail(email)) { return homeSignin(ctx, w.badEmail); }
    const hashes = await emailHashes(env, email), key = 'h:' + hashes[hashes.length - 1];
    const row = await env.DB.prepare('SELECT * FROM codes WHERE email = ? AND used = 0 ORDER BY id DESC LIMIT 1').bind(key).first();
    if (!row || row.code_hash === 'none') { return homeCode(ctx, email, w.wrong); }
    // Claim one of the 5 tries before checking, and use the code once, each in one statement (no parallel guessing or replay).
    const claim = await env.DB.prepare('UPDATE codes SET tries = tries + 1 WHERE id = ? AND used = 0 AND tries < 5 AND expires_at >= ?').bind(row.id, now()).run();
    if (!claim.meta.changes) { return homeCode(ctx, email, w.expired); }
    if (code.length !== 6 || !(await hashMatches(env, row.salt + code, row.code_hash))) {
      return homeCode(ctx, email, row.tries + 1 >= 5 ? w.expired : w.wrong);
    }
    const won = await env.DB.prepare('UPDATE codes SET used = 1 WHERE id = ? AND used = 0').bind(row.id).run();
    if (!won.meta.changes) { return homeCode(ctx, email, w.expired); }
    await env.DB.prepare('UPDATE codes SET used = 1 WHERE email = ?').bind(key).run();
    const tok = rand(32);
    await env.DB.prepare('INSERT INTO hsessions (token_hash, email_hash, csrf, demo, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(await sha(tok), hashes.join(','), rand(16), /@example\.com$/.test(email) ? 1 : 0, now() + HOME_DAYS * 86400, now()).run();
    await env.DB.prepare('DELETE FROM hsessions WHERE expires_at < ?').bind(now()).run();
    return redirect('/h', {'Set-Cookie': 'ds_h=' + tok + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + HOME_DAYS * 86400});
  }
  const hs = await loadHome(req, env);
  if (!hs) { return M === 'GET' && p === '/h' ? homeSignin(ctx) : redirect('/h'); }
  if (M === 'POST' && !safeEqual(form.get('csrf') || '', hs.csrf)) { return redirect('/h'); }
  if (p === '/h/signout' && M === 'POST') {
    await env.DB.prepare('DELETE FROM hsessions WHERE token_hash = ?').bind(hs.token_hash).run();
    return redirect('/h', {'Set-Cookie': 'ds_h=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'});
  }
  if (p === '/h') {
    const jobs = await homeJobs(env, hs);
    const b = '<p class="eyebrow">Downstreet</p><h1>' + w.homeH + '</h1><p class="lede">' + w.homeP + '</p>' + (jobs.length ? '<div class="jobs">' + jobs.map(j =>
      '<article class="card job"><h2 style="font-size:20px">' + esc(j.title) + '</h2><div class="meta"><span><b>' + esc(j.cname) + '</b>' + (j.cbusiness ? ' · ' + esc(j.cbusiness) + '</span>' : '</span>') + '</div><div class="jobacts"><a class="btn" href="/h/chat/' + j.id + '">' + w.open + '</a></div></article>').join('') + '</div>' : '<div class="card"><p>' + w.noJobs + '</p></div>');
    return homeShell(ctx, w.homeH, b, hs);
  }
  const m = p.match(/^\/h\/chat\/(\d+)(\/poll|\/rate|\/report)?$/);
  if (m) {
    const job = await homeJob(env, hs, Number(m[1]));
    if (!job) { return redirect('/h'); }
    const base = '/h/chat/' + job.id;
    if (m[2] === '/rate') { if (M === 'POST') { await saveRating(env, job, form); } return rateRedirect(job); }
    if (m[2] === '/report') { if (M === 'POST') { await saveReport(env, job, 'homeowner', form, 'homeowner'); } return reportRedirect(base); }
    if (m[2] && M === 'GET') { return pollJson(await messagesFor(env, job.id, Number(ctx.url.searchParams.get('after')) || 0), ctx.lang); }
    if (M === 'POST' && !m[2]) {
      if (!canPost(job)) { return redirect(base); }
      const e = await postMessage(env, job.id, 'homeowner', form.get('body'));
      if (!e) { await afterMessage(env, job, 'homeowner', clip(form.get('body'), MAX_LEN)); }
      return e === 'slow' ? homeShell(ctx, w.messages, chatPage(ctx, {job: job, as: 'homeowner', other: first(job.cname), msgs: await messagesFor(env, job.id), base: base, back: '/h', csrf: hs.csrf, canPost: true, err: w.slow}), hs) : redirect(base + '#msgbox');
    }
    const extra = closingNote(job, ctx.lang) + await rateBox(ctx, job, hs.csrf, ctx.url.searchParams.get('rated') === '1') + await reportBox(ctx, job, 'homeowner', hs.csrf, base);
    return homeShell(ctx, w.messages, chatPage(ctx, {job: job, as: 'homeowner', other: first(job.cname), msgs: await messagesFor(env, job.id), base: base, back: '/h', csrf: hs.csrf, canPost: canPost(job), closedNote: w.closed, poll: true, extra: extra}), hs);
  }
  return redirect('/h');
}

// ---------- pros and admins ----------
export async function chatRoute(ctx, p, M, form) {
  const env = ctx.env, me = ctx.me, w = CW[ctx.lang] || CW.en;
  let m = p.match(/^\/jobs\/(\d+)\/chat(\/poll|\/report)?$/);
  if (m) {
    const job = await env.DB.prepare('SELECT j.*, c.name cname FROM jobs j JOIN contractors c ON c.id = j.contractor_id WHERE j.id = ? AND j.contractor_id = ?').bind(Number(m[1]), me.id).first();
    if (!job) { return null; }
    const base = '/jobs/' + job.id + '/chat';
    if (m[2] === '/report') { if (M === 'POST') { await saveReport(env, job, 'pro', form, me.email); } return reportRedirect(base); }
    if (m[2] && M === 'GET') { return pollJson(await messagesFor(env, job.id, Number(ctx.url.searchParams.get('after')) || 0), ctx.lang); }
    let err = '';
    if (M === 'POST' && !m[2]) {
      if (!canPost(job)) { return redirect(base); }
      const e = await postMessage(env, job.id, 'pro', form.get('body'));
      if (!e) { await afterMessage(env, job, 'pro', clip(form.get('body'), MAX_LEN)); }
      if (!e || e === 'empty') { return redirect(base + '#msgbox'); }
      err = w.slow;
    }
    const extra = (job.homeowner_hash ? '' : note(w.noHome, 'demo')) + closingNote(job, ctx.lang) + await reportBox(ctx, job, 'pro', me.csrf, base);
    return html(shell(ctx, w.messages, chatPage(ctx, {job: job, as: 'pro', other: first(job.homeowner_name) || w.homeowner, msgs: await messagesFor(env, job.id), base: base, back: '/jobs/' + job.id, csrf: me.csrf, canPost: canPost(job), closedNote: w.closed, poll: true, err: err, extra: extra}), 'jobs'));
  }
  if (p.indexOf('/admin/chats') !== 0 || !me.is_admin) { return null; }
  if (p === '/admin/chats') {
    // Search by lead ID, job, trade, city, ZIP, pro name or company, homeowner name, or the homeowner's exact email.
    // Names are decrypted here to compare; message text isn't searched, so finding a chat never reads it.
    const q = clip(ctx.url.searchParams.get('q'), 80).trim(), ql = q.toLowerCase();
    let rows = (await env.DB.prepare('SELECT j.id, j.lead_id, j.title, j.trade, j.city, j.zip, j.status, j.ended_at, j.homeowner_name, j.homeowner_hash, c.name cname, c.business, COUNT(m.id) n, MAX(m.created_at) last, a.reasons, a.handled_at FROM messages m JOIN jobs j ON j.id = m.job_id JOIN contractors c ON c.id = j.contractor_id LEFT JOIN chat_alerts a ON a.job_id = j.id GROUP BY j.id ORDER BY last DESC LIMIT 1000').all()).results;
    if (q) {
      const hs = validEmail(normEmail(q)) ? await emailHashes(env, q) : [];
      const words = ql.split(/\s+/).filter(Boolean);
      rows = rows.filter(r => (hs.length && hs.indexOf(r.homeowner_hash) >= 0) || words.every(wd => [r.lead_id, r.title, r.trade, r.city, r.zip, r.cname, r.business, r.homeowner_name].join(' ').toLowerCase().indexOf(wd) >= 0));
    }
    let b = '<p class="eyebrow">Admin</p><h1>Chats</h1>' + adminNav('/admin/chats') + (ctx.url.searchParams.get('m') === 'handled' ? note('Marked handled.') : '');
    b += await attentionPanel(ctx);
    b += '<h2 id="all">All chats</h2><form method="get" action="/admin/chats#all" class="card stack" style="max-width:none" role="search"><label>Find a chat<input type="search" name="q" maxlength="80" value="' + esc(q) + '" placeholder="Lead ID, pro, homeowner name or email, city, ZIP, trade"></label><div class="row"><button class="btn sm">Search</button>' + (q ? '<a href="/admin/chats#all">Clear</a><span class="muted">' + rows.length + ' match' + (rows.length === 1 ? '' : 'es') + '</span>' : '') + '</div></form>';
    b += '<p class="muted">Any chat can be opened, flagged or not. Opening one asks for your second sign-in step and is logged with your name. Search doesn’t look inside messages.</p>';
    b += '<div class="card scroll"><table class="stack-sm"><thead><tr><th>Job</th><th>Pro</th><th>Homeowner</th><th>Messages</th><th>Last</th><th></th></tr></thead><tbody>' + (rows.slice(0, 200).map(r =>
      '<tr><td data-l="Job"><b>' + esc(r.lead_id || '#' + r.id) + '</b> ' + (r.reasons && !r.handled_at ? '<span class="chip New">Needs you</span>' : '') + (canPost(r) ? '' : ' <span class="chip void">Closed</span>') + '<br><span class="muted">' + esc([r.title, r.city].filter(Boolean).join(' · ')) + '</span></td><td data-l="Pro">' + esc(r.cname) + '</td><td data-l="Homeowner">' + esc(r.homeowner_name || '') + '</td><td data-l="Messages">' + r.n + '</td><td data-l="Last">' + esc(when(r.last, 'en')) + '</td><td class="r"><a class="btn ghost sm" href="/admin/chats/' + r.id + '">Read</a></td></tr>').join('') || '<tr><td>' + (q ? 'No chat matches that search.' : 'No chats yet.') + '</td></tr>') + '</tbody></table></div>';
    return html(shell(ctx, 'Chats', b, 'admin'));
  }
  m = p.match(/^\/admin\/chats\/(\d+)\/handled$/);
  if (m && M === 'POST') { return markHandled(ctx, Number(m[1])); }
  m = p.match(/^\/admin\/chats\/(\d+)$/);
  if (m && M === 'GET') {
    const job = await env.DB.prepare('SELECT j.*, c.name cname FROM jobs j JOIN contractors c ON c.id = j.contractor_id WHERE j.id = ?').bind(Number(m[1])).first();
    if (!job) { return null; }
    const fresh = needFreshMfa(ctx, p); // reading a chat needs a second sign-in step from the last 10 minutes
    if (fresh) { return fresh; }
    await logEvent(env, {contractor_id: job.contractor_id, job_id: job.id, actor: me.email, kind: 'chat_read', detail: 'admin opened the chat'});
    const L = 'en', nm = names(job, L), msgs = await messagesFor(env, job.id);
    const reads = (await env.DB.prepare("SELECT actor, at FROM events WHERE job_id = ? AND kind = 'chat_read' ORDER BY id DESC LIMIT 10").bind(job.id).all()).results;
    let b = '<p><a href="/admin/chats">← Chats</a></p><h1 style="font-size:28px">' + esc(nm.homeowner) + ' and ' + esc(job.cname) + '</h1><p class="muted">' + esc((job.lead_id ? job.lead_id + ' · ' : '') + job.title) + '</p>' + adminNav('/admin/chats');
    b += note('This read was logged. Admins can read chats but not write in them.', 'demo');
    b += '<section class="card" style="display:flex;flex-direction:column;gap:12px">' + (msgs.map(x => bubble(x, x.sender === 'pro', x.sender === 'pro' ? job.cname : x.sender === 'homeowner' ? nm.homeowner + ' (homeowner)' : x.sender, L)).join('') || '<p class="muted">No messages.</p>') + '</section>';
    b += '<div class="card"><h2>Who opened this chat</h2><p>' + reads.map(r => esc(r.actor) + ' (' + esc(r.at) + ' UTC)').join(', ') + '</p></div>';
    return html(shell(ctx, 'Chat', b, 'admin'));
  }
  return null;
}
