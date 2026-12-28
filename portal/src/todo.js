// The admin's daily to-do list. It greets the admin after sign-in with the overview blurred behind it.
// Each item counts what is done today out of what there is, like "Find jobs for contractors (0/3)".
// Items can be checked off or canceled by hand for today, and the admin can add their own.
import {esc, redirect, today, clip, hidden} from './worker.js';
import {mfaRequired} from './admin2fa.js';

const COOKIE = 'ds_todo';

// Speed: every count comes from the counters table, which database triggers keep up to date as rows change
// (see migrate-ratings.sql), so reading a count is one primary-key lookup however big the tables grow.
// The only count that depends on the clock, fees past due today, is one indexed range count.
// Everything the list needs is read in a single batch: one trip to the database.
// Marks are kept per Fort Worth day: settings k = 'todo:' + day + ':' + key, v = 'done' or 'cancel'.
const n = v => Number(v) || 0;
const DAYKEYS = ['quote_matched', 'quote_unmatched', 'ext_decided', 'late_paid', 'reported', 'agreement_restored', 'chat_handled'];

export async function todoState(ctx) {
  const env = ctx.env, day = today(), mfa = mfaRequired(ctx.me);
  const keys = ['quotes_new', 'ext_pending', 'ended', 'chat_open'].concat(DAYKEYS.map(k => 'day:' + day + ':' + k));
  const stmts = [
    env.DB.prepare('SELECT k, n FROM counters WHERE k IN (' + keys.map(() => '?').join(', ') + ')').bind(...keys),
    env.DB.prepare("SELECT COUNT(*) n FROM invoices WHERE status IN ('open','processing') AND due_on < ?").bind(day),
    env.DB.prepare('SELECT k, v FROM settings WHERE k >= ? AND k < ?').bind('todo:' + day + ':', 'todo:' + day + ';'),
    env.DB.prepare("SELECT id, text, done_at, canceled_at FROM admin_todos WHERE (done_at IS NULL AND canceled_at IS NULL) OR date(COALESCE(done_at, canceled_at), '-6 hours') = ? ORDER BY id").bind(day)
  ];
  if (mfa) { stmts.push(env.DB.prepare('SELECT COUNT(*) n FROM admin_factors WHERE contractor_id = ? AND confirmed = 1').bind(ctx.me.id)); }
  const res = await env.DB.batch(stmts), C = {}, mk = {};
  for (const r of res[0].results) { C[r.k.replace('day:' + day + ':', '')] = n(r.n); }
  for (const r of res[2].results) { mk[r.k.slice(('todo:' + day + ':').length)] = r.v; }
  const late = n(res[1].results[0] && res[1].results[0].n), matched = Math.max(0, n(C.quote_matched) - n(C.quote_unmatched));
  const items = [
    {key: 'match', label: 'Find jobs for contractors', sub: 'Match each new quote request with a pro.', href: '/admin/todo/hide?to=give', done: matched, total: matched + n(C.quotes_new)},
    {key: 'more', label: 'Answer requests for more time', sub: 'Approve or decline each one.', href: '/admin/extensions', done: n(C.ext_decided), total: n(C.ext_decided) + n(C.ext_pending)},
    {key: 'late', label: 'Follow up on overdue fees', sub: 'Call or text the pros whose fee is past due.', href: '/admin/invoices', done: n(C.late_paid), total: n(C.late_paid) + late},
    {key: 'chats', label: 'Check reported and flagged chats', sub: 'Only chats someone reported or with swearing.', href: '/admin/chats#attention', done: n(C.chat_handled), total: n(C.chat_handled) + n(C.chat_open)},
    {key: 'bad', label: 'Look over bad-lead reports', sub: 'Pros reported these today. Check each one is fair.', href: '/admin/jobs', done: 0, total: n(C.reported), manualOnly: true}
  ];
  if (n(C.ended)) { items.push({key: 'ended', label: 'Decide on ended agreements', sub: 'Restore the pro or leave the agreement ended.', href: '/admin/contractors', done: n(C.agreement_restored), total: n(C.agreement_restored) + n(C.ended)}); }
  if (mfa && !n(res[4].results[0] && res[4].results[0].n)) { items.push({key: 'secure', label: 'Turn on your sign-in security', sub: 'Add a passkey or an authenticator app.', href: '/admin/2fa/setup', done: 0, total: 1}); }
  for (const it of items) {
    it.mark = mk[it.key] || '';
    it.auto = it.total > 0 && !it.manualOnly && it.done >= it.total;
    it.empty = it.total === 0;
    it.state = it.mark === 'cancel' ? 'cancel' : (it.mark === 'done' || it.auto || it.empty) ? 'done' : 'open';
  }
  for (const o of res[3].results) { items.push({own: o.id, label: o.text, total: 1, done: o.done_at ? 1 : 0, state: o.canceled_at ? 'cancel' : o.done_at ? 'done' : 'open'}); }
  const live = items.filter(i => i.state !== 'cancel' && !i.empty);
  return {items: items, done: live.filter(i => i.state === 'done').length, count: live.length, left: live.filter(i => i.state === 'open').length};
}

function greet(ctx) {
  const h = Number(new Date().toLocaleString('en-US', {timeZone: 'America/Chicago', hour: 'numeric', hour12: false})) % 24;
  const first = String(ctx.me.name || '').split(' ')[0];
  return (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + (first ? ', ' + first : '');
}

// Each tappable item carries its three looks (open, done, canceled) as templates, so a tap changes the screen
// at once and the save goes to the server in the background. Without JavaScript the buttons post as normal.
function itemInner(ctx, it, state) {
  const base = it.own ? '/admin/todo/own/' + it.own : '/admin/todo/' + it.key;
  const post = (to, label, cls, aria) => '<form method="post" action="' + base + '/' + to + '" class="inline" data-to="' + to + '">' + hidden(ctx.me) + '<button class="' + cls + '"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + label + '</button></form>';
  const handDone = state === 'done' && (it.own || it.mark === 'done' || it.state === 'open' || it.state === 'cancel');
  const shown = state === 'done' && !it.own ? Math.max(it.done, it.total) : it.done;
  const count = it.own || it.empty ? '' : ' (' + shown + '/' + it.total + ')';
  let box;
  if (state === 'open') { box = post('done', '', 'todo-box', 'Check off ' + it.label); }
  else if (state === 'done' && handDone) { box = post('undo', '&#10003;', 'todo-box on', 'Uncheck ' + it.label); }
  else if (state === 'done') { box = '<span class="todo-box on" aria-hidden="true">&#10003;</span>'; }
  else { box = '<span class="todo-box off" aria-hidden="true">&times;</span>'; }
  const sub = state === 'cancel' ? 'Canceled for today.' : it.empty ? 'Nothing waiting right now.' : (it.sub || '');
  let acts = '';
  if (state === 'cancel') { acts = post('undo', 'Undo', 'btn ghost sm'); }
  else if (state === 'open') { acts = (it.href ? '<a class="btn sm" href="' + it.href + '">Open</a>' : '') + post('cancel', 'Cancel', 'btn ghost sm', 'Cancel ' + it.label); }
  return box + '<div class="todo-txt"><b>' + esc(it.label) + count + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>' + (acts ? '<div class="todo-acts">' + acts + '</div>' : '');
}
function itemHtml(ctx, it) {
  const tappable = it.own || !(it.state === 'done' && it.mark !== 'done');
  if (!tappable) { return '<li class="todo-item done"' + (it.empty ? ' data-empty="1"' : '') + '>' + itemInner(ctx, it, 'done') + '</li>'; }
  return '<li class="todo-item ' + it.state + '" data-tap="1">' + itemInner(ctx, it, it.state) +
    ['open', 'done', 'cancel'].map(st => '<template data-s="' + st + '">' + itemInner(ctx, it, st) + '</template>').join('') + '</li>';
}

// The script behind instant taps: swap to the new look, update the progress, save in the background.
const TODO_JS = '<script>(function(){var w=document.querySelector(".todo-wrap");if(!w||!window.fetch)return;' +
  'function sum(){var li=w.querySelectorAll(".todo-item"),c=0,d=0;for(var i=0;i<li.length;i++){var e=li[i];if(e.getAttribute("data-empty")||e.classList.contains("cancel"))continue;c++;if(e.classList.contains("done"))d++;}' +
  'var p=w.querySelector(".todo-sum"),b=w.querySelector(".todo-bar span"),g=document.querySelector("a[href=\'/admin?todo=1\']");' +
  'if(p)p.textContent=c===0?"Nothing waiting on you right now.":d===c?"All done for today. Nice work.":d+" of "+c+" done today";if(b)b.style.width=(c?Math.round(d*100/c):100)+"%";if(g)g.textContent="Your to-do list"+(c-d?" ("+(c-d)+" left)":" (all done)");}' +
  'w.addEventListener("submit",function(ev){var f=ev.target,li=f.closest("li[data-tap]"),to=f.getAttribute("data-to");if(!li||!to)return;ev.preventDefault();' +
  'var st=to==="undo"?"open":to==="done"?"done":"cancel",t=li.querySelector("template[data-s=\'"+st+"\']");if(!t)return;' +
  'var keep=[].slice.call(li.querySelectorAll("template"));li.innerHTML=t.innerHTML;keep.forEach(function(x){li.appendChild(x);});li.className="todo-item "+st;sum();' +
  'var nb=li.querySelector("button");if(nb)nb.focus();' +
  'fetch(f.action,{method:"POST",body:new FormData(f),credentials:"same-origin",headers:{"X-Requested-With":"fetch"}}).then(function(r){if(!r.ok)location.reload();}).catch(function(){location.reload();});});' +
  'var go=w.querySelector("a.todo-close");if(go)go.addEventListener("click",function(ev){ev.preventDefault();fetch(go.href,{credentials:"same-origin",redirect:"manual"}).catch(function(){});w.remove();});' +
  '})();</script>';

const TODO_CSS = '<style>' +
  '.todo-wrap{position:fixed;inset:0;z-index:50;display:flex;align-items:flex-start;justify-content:center;padding:6vh 16px 24px;background:rgba(17,20,23,.40);overflow-y:auto;overscroll-behavior:contain}' +
  'body:has(.todo-wrap){overflow:hidden}body:has(.todo-wrap)>header,main:has(>.todo-wrap)>:not(.todo-wrap):not(style){filter:blur(6px);pointer-events:none;user-select:none}' +
  '.todo-card{width:100%;max-width:640px;background:var(--surface);border:1px solid var(--line);border-top:6px solid var(--accent);border-radius:18px;padding:22px 24px;box-shadow:0 24px 60px rgba(0,0,0,.25)}' +
  '.todo-card h2{margin:2px 0 10px;font-size:28px}' +
  '.todo-bar{height:10px;border-radius:999px;background:var(--surface-2);overflow:hidden}.todo-bar span{display:block;height:100%;background:var(--accent)}' +
  '.todo-sum{margin:8px 0 14px;color:var(--muted)}' +
  '.todo-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}' +
  '.todo-item{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}' +
  '.todo-item.done{background:var(--surface-2)}.todo-item.done b{color:var(--muted)}' +
  '.todo-item.cancel{opacity:.7}.todo-item.cancel b{text-decoration:line-through;color:var(--muted)}' +
  '.todo-box{flex:none;width:30px;height:30px;min-height:30px;padding:0;border-radius:8px;border:2px solid var(--line-strong);background:transparent;display:inline-flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;color:#1E2226;cursor:pointer}' +
  '.todo-box:hover{border-color:var(--accent)}.todo-box.on{background:var(--accent);border-color:var(--accent)}.todo-box.off{color:var(--muted);cursor:default}span.todo-box.on{cursor:default}' +
  '.todo-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.todo-txt b{font-size:16px;overflow-wrap:anywhere}.todo-txt span{font-size:14px;color:var(--muted)}' +
  '.todo-acts{display:flex;gap:8px;flex:none}' +
  '.todo-add{display:flex;flex-wrap:nowrap;gap:8px;margin-top:14px}.todo-add input{flex:1 1 auto;min-width:0;width:auto!important}.todo-add .btn{flex:0 0 auto;width:auto!important}' +
  '.todo-foot{display:flex;justify-content:flex-end;margin-top:16px}' +
  '@media (max-width:640px){.todo-wrap{padding:12px 10px 20px}.todo-card{padding:18px 16px}.todo-card h2{font-size:24px}.todo-item{flex-wrap:wrap}.todo-acts{width:100%;padding-left:42px}.todo-acts .btn,.todo-acts form{flex:1}.todo-acts form .btn{width:100%}.todo-box{width:34px;height:34px;min-height:34px}.todo-foot .btn{width:100%}}' +
  '</style>';

// The overlay. Shown on the overview after each sign-in, once a day, and whenever ?todo=1 is asked for.
export function todoOverlay(ctx, st) {
  const pct = st.count ? Math.round(st.done * 100 / st.count) : 100;
  const sum = st.count === 0 ? 'Nothing waiting on you right now.' : st.left === 0 ? 'All done for today. Nice work.' : st.done + ' of ' + st.count + ' done today';
  return TODO_CSS + '<div class="todo-wrap" role="dialog" aria-modal="true" aria-labelledby="todo-h"><div class="todo-card">' +
    '<p class="eyebrow">' + esc(greet(ctx)) + '</p><h2 id="todo-h">Your to-do list</h2>' +
    '<div class="todo-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + st.count + '" aria-valuenow="' + st.done + '"><span style="width:' + pct + '%"></span></div>' +
    '<p class="todo-sum">' + sum + '</p><ul class="todo-list">' + st.items.map(it => itemHtml(ctx, it)).join('') + '</ul>' +
    '<form method="post" action="/admin/todo/add" class="todo-add">' + hidden(ctx.me) + '<label for="todo-new" style="position:absolute;left:-9999px">Add your own to-do</label><input id="todo-new" name="text" maxlength="140" placeholder="Add your own to-do" required><button class="btn ghost">Add</button></form>' +
    '<div class="todo-foot"><a class="btn todo-close" href="/admin/todo/hide">Go to dashboard</a></div></div></div>' + TODO_JS;
}

export function todoButton(st) {
  return '<div class="row"><a class="btn ghost sm" href="/admin?todo=1">Your to-do list' + (st.left ? ' (' + st.left + ' left)' : ' (all done)') + '</a></div>';
}

function seenTag(ctx) { return today() + '.' + String(ctx.me.token_hash || '').slice(0, 10); }
function cookieVal(req) { const m = (req.headers.get('Cookie') || '').match(/(?:^|;\s*)ds_todo=([^;]*)/); return m ? m[1] : ''; }
export function showTodo(ctx) { return ctx.url.searchParams.get('todo') === '1' || cookieVal(ctx.req) !== seenTag(ctx); }

const KEYS = ['match', 'more', 'late', 'chats', 'bad', 'ended', 'secure'];

export async function todoRoute(ctx, p, M, form) {
  if (p.indexOf('/admin/todo') !== 0 || !ctx.me || !ctx.me.is_admin) { return null; }
  const env = ctx.env, quick = ctx.req.headers.get('X-Requested-With') === 'fetch';
  const back = quick ? new Response(null, {status: 204, headers: {'Cache-Control': 'no-store'}}) : redirect('/admin?todo=1');
  if (p === '/admin/todo/hide') { return redirect(ctx.url.searchParams.get('to') === 'give' ? '/admin#give' : '/admin', {'Set-Cookie': COOKIE + '=' + seenTag(ctx) + '; Path=/admin; HttpOnly; Secure; SameSite=Lax; Max-Age=172800'}); }
  if (M !== 'POST') { return null; }
  if (p === '/admin/todo/add') {
    const text = clip(form.get('text'), 140);
    if (text) { await env.DB.prepare('INSERT INTO admin_todos (text, created_by) VALUES (?, ?)').bind(text, ctx.me.email).run(); }
    return back;
  }
  let m = p.match(/^\/admin\/todo\/own\/(\d+)\/(done|cancel|undo)$/);
  if (m) {
    const id = Number(m[1]);
    if (m[2] === 'undo') { await env.DB.prepare('UPDATE admin_todos SET done_at = NULL, canceled_at = NULL WHERE id = ?').bind(id).run(); }
    else { await env.DB.prepare('UPDATE admin_todos SET ' + (m[2] === 'done' ? 'done_at' : 'canceled_at') + ' = CURRENT_TIMESTAMP WHERE id = ?').bind(id).run(); }
    return back;
  }
  m = p.match(/^\/admin\/todo\/([a-z]+)\/(done|cancel|undo)$/);
  if (m && KEYS.indexOf(m[1]) >= 0) {
    const k = 'todo:' + today() + ':' + m[1];
    if (m[2] === 'undo') { await env.DB.prepare('DELETE FROM settings WHERE k = ?').bind(k).run(); }
    else { await env.DB.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, m[2]).run(); }
    // Old marks are cleared out now and then, so a tap stays one write.
    if (Math.random() < 0.05) { await env.DB.prepare("DELETE FROM settings WHERE k LIKE 'todo:%' AND substr(k, 6, 10) < ?").bind(addDaysBack()).run(); }
    return back;
  }
  return null;
}
function addDaysBack() { const d = new Date(today() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 14); return d.toISOString().slice(0, 10); }
