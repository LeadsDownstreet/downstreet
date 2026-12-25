// Downstreet Pro portal: second sign-in step for admins. Keep this file free of backticks.
//
// Admins sign in with the emailed code, then prove it's them a second way before any admin page opens:
//   1. a passkey (Face ID, fingerprint or the phone's screen lock), checked here with WebCrypto, or
//   2. a 6-digit code from an authenticator app (Google Authenticator, 1Password, Authy), or
//   3. one of 8 one-time recovery codes, shown once when the first factor is added.
// Real admins (any email not @example.com) must add a factor the first time they sign in.
// Admin sessions are tied to the browser that signed in, sensitive actions ask for the second step
// again if it's older than 10 minutes, and every admin sign-in is logged and emailed to that admin.
// 5 wrong second-step tries end the session; 10 in an hour lock the account for an hour.

import {esc, html, shell, redirect, note, rand, now, sha, hidden, logEvent, sendMail, mailReady} from './worker.js';
import {keyedHash, safeEqual} from './secure.js';

const FRESH_SECONDS = 600, CHALLENGE_SECONDS = 300, SESSION_FAILS = 5, HOUR_FAILS = 10;
const enc = new TextEncoder(), dec = new TextDecoder();

// ---------- small byte helpers ----------
function b64u(bytes) { let s = ''; bytes = new Uint8Array(bytes); for (let i = 0; i < bytes.length; i++) { s += String.fromCharCode(bytes[i]); } return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(s) { s = String(s || '').replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) { s += '='; } const bin = atob(s), out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) { out[i] = bin.charCodeAt(i); } return out; }
function same(a, b) { if (a.length !== b.length) { return false; } let d = 0; for (let i = 0; i < a.length; i++) { d |= a[i] ^ b[i]; } return d === 0; }
function cat(a, b) { const o = new Uint8Array(a.length + b.length); o.set(a, 0); o.set(b, a.length); return o; }
async function sha256(bytes) { return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)); }

// ---------- CBOR (only what WebAuthn uses) ----------
export function cbor(bytes) {
  let i = 0;
  function len(ai) {
    if (ai < 24) { return ai; }
    if (ai === 24) { return bytes[i++]; }
    if (ai === 25) { const v = (bytes[i] << 8) | bytes[i + 1]; i += 2; return v; }
    if (ai === 26) { const v = ((bytes[i] << 24) >>> 0) + (bytes[i + 1] << 16) + (bytes[i + 2] << 8) + bytes[i + 3]; i += 4; return v; }
    throw new Error('cbor length');
  }
  function item() {
    if (i >= bytes.length) { throw new Error('cbor end'); }
    const b = bytes[i++], mt = b >> 5, ai = b & 31;
    if (mt === 0) { return len(ai); }
    if (mt === 1) { return -1 - len(ai); }
    if (mt === 2) { const n = len(ai); const v = bytes.slice(i, i + n); i += n; return v; }
    if (mt === 3) { const n = len(ai); const v = dec.decode(bytes.slice(i, i + n)); i += n; return v; }
    if (mt === 4) { const n = len(ai), a = []; for (let k = 0; k < n; k++) { a.push(item()); } return a; }
    if (mt === 5) { const n = len(ai), m = new Map(); for (let k = 0; k < n; k++) { const key = item(); m.set(key, item()); } return m; }
    if (mt === 7) { if (ai === 20) { return false; } if (ai === 21) { return true; } if (ai === 22) { return null; } }
    throw new Error('cbor type');
  }
  const v = item();
  return {value: v, rest: i};
}

// ---------- WebAuthn ----------
function parseAuthData(ad) {
  if (ad.length < 37) { throw new Error('authData short'); }
  const out = {rpIdHash: ad.slice(0, 32), flags: ad[32], count: ((ad[33] << 24) >>> 0) + (ad[34] << 16) + (ad[35] << 8) + ad[36]};
  if (out.flags & 0x40) {
    const idLen = (ad[53] << 8) | ad[54];
    out.credId = ad.slice(55, 55 + idLen);
    const k = cbor(ad.slice(55 + idLen));
    out.coseKey = k.value;
  }
  return out;
}
function coseToJwk(m) {
  const kty = m.get(1), alg = m.get(3);
  if (kty === 2 && alg === -7 && m.get(-1) === 1) { return {alg: -7, jwk: {kty: 'EC', crv: 'P-256', x: b64u(m.get(-2)), y: b64u(m.get(-3)), ext: true}}; }
  if (kty === 3 && alg === -257) { return {alg: -257, jwk: {kty: 'RSA', n: b64u(m.get(-1)), e: b64u(m.get(-2)), alg: 'RS256', ext: true}}; }
  throw new Error('key type not supported');
}
function derToRaw(der) {
  // ECDSA signatures from authenticators are DER; WebCrypto wants r and s as 32 bytes each.
  let i = 2; if (der[1] & 0x80) { i = 2 + (der[1] & 0x7f); }
  function int() { if (der[i++] !== 2) { throw new Error('der'); } let n = der[i++]; let v = der.slice(i, i + n); i += n; while (v.length > 32 && v[0] === 0) { v = v.slice(1); } const o = new Uint8Array(32); o.set(v, 32 - v.length); return o; }
  return cat(int(), int());
}
function checkClient(clientJSON, type, challenge, origin) {
  const c = JSON.parse(dec.decode(clientJSON));
  if (c.type !== type) { throw new Error('wrong type'); }
  if (!safeEqual(c.challenge || '', challenge)) { throw new Error('wrong challenge'); }
  if (c.origin !== origin) { throw new Error('wrong origin'); }
}
export async function verifyRegistration(body, challenge, origin, rpId) {
  const clientJSON = unb64u(body.clientDataJSON);
  checkClient(clientJSON, 'webauthn.create', challenge, origin);
  const att = cbor(unb64u(body.attestationObject)).value;
  const ad = parseAuthData(att.get('authData'));
  if (!same(ad.rpIdHash, await sha256(enc.encode(rpId)))) { throw new Error('wrong site'); }
  if (!(ad.flags & 0x01) || !(ad.flags & 0x04)) { throw new Error('user not verified'); }
  if (!ad.credId || !ad.coseKey) { throw new Error('no key'); }
  const key = coseToJwk(ad.coseKey);
  return {credId: b64u(ad.credId), alg: key.alg, jwk: JSON.stringify(key.jwk), count: ad.count};
}
export async function verifyAssertion(body, factor, challenge, origin, rpId) {
  const clientJSON = unb64u(body.clientDataJSON), authData = unb64u(body.authenticatorData);
  checkClient(clientJSON, 'webauthn.get', challenge, origin);
  const ad = parseAuthData(authData);
  if (!same(ad.rpIdHash, await sha256(enc.encode(rpId)))) { throw new Error('wrong site'); }
  if (!(ad.flags & 0x01) || !(ad.flags & 0x04)) { throw new Error('user not verified'); }
  const jwk = JSON.parse(factor.public_key);
  const signed = cat(authData, await sha256(clientJSON));
  let sig = unb64u(body.signature), ok;
  if (factor.alg === -7) {
    const k = await crypto.subtle.importKey('jwk', jwk, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['verify']);
    ok = await crypto.subtle.verify({name: 'ECDSA', hash: 'SHA-256'}, k, derToRaw(sig), signed);
  } else {
    const k = await crypto.subtle.importKey('jwk', jwk, {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['verify']);
    ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, sig, signed);
  }
  if (!ok) { throw new Error('bad signature'); }
  if (ad.count && factor.sign_count && ad.count <= factor.sign_count) { throw new Error('copied passkey'); }
  return ad.count;
}

// ---------- authenticator app codes (TOTP, RFC 6238) ----------
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32(bytes) { let bits = 0, v = 0, out = ''; for (const x of bytes) { v = (v << 8) | x; bits += 8; while (bits >= 5) { out += B32[(v >>> (bits - 5)) & 31]; bits -= 5; } } if (bits) { out += B32[(v << (5 - bits)) & 31]; } return out; }
function unb32(s) { s = String(s).replace(/[\s=]/g, '').toUpperCase(); let bits = 0, v = 0; const out = []; for (const ch of s) { const k = B32.indexOf(ch); if (k < 0) { continue; } v = (v << 5) | k; bits += 5; if (bits >= 8) { out.push((v >>> (bits - 8)) & 255); bits -= 8; } } return new Uint8Array(out); }
export async function totp(secret, step) {
  const key = await crypto.subtle.importKey('raw', unb32(secret), {name: 'HMAC', hash: 'SHA-1'}, false, ['sign']);
  const msg = new Uint8Array(8); let s = step; for (let k = 7; k >= 0; k--) { msg[k] = s & 255; s = Math.floor(s / 256); }
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg)), o = h[19] & 15;
  const n = (((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1000000;
  return String(n).padStart(6, '0');
}

// ---------- data ----------
async function factors(env, cid) { return (await env.DB.prepare('SELECT * FROM admin_factors WHERE contractor_id = ? ORDER BY id').bind(cid).all()).results; }
function realFactors(list) { return list.filter(f => f.kind === 'passkey' || (f.kind === 'totp' && f.confirmed)); }
export function mfaRequired(me) { return !!(me && me.is_admin && !/@example\.com$/.test(me.email)); }
function rpId(ctx) { return ctx.url.hostname; }
export function deviceTag(req) { return (req.headers.get('User-Agent') || '').slice(0, 300); }
async function setChallenge(ctx) {
  const ch = b64u(crypto.getRandomValues(new Uint8Array(32)));
  await ctx.env.DB.prepare('UPDATE sessions SET chal = ?, chal_exp = ? WHERE token_hash = ?').bind(ch, now() + CHALLENGE_SECONDS, ctx.me.token_hash).run();
  return ch;
}
async function takeChallenge(ctx) {
  const r = await ctx.env.DB.prepare('SELECT chal, chal_exp FROM sessions WHERE token_hash = ?').bind(ctx.me.token_hash).first();
  await ctx.env.DB.prepare('UPDATE sessions SET chal = NULL, chal_exp = NULL WHERE token_hash = ?').bind(ctx.me.token_hash).run();
  return r && r.chal && r.chal_exp >= now() ? r.chal : '';
}
async function lockedOut(env, cid) {
  const r = await env.DB.prepare("SELECT COUNT(*) n FROM events WHERE contractor_id = ? AND kind = 'admin_2fa_failed' AND at > datetime('now', '-1 hour')").bind(cid).first();
  return ((r && r.n) || 0) >= HOUR_FAILS;
}
// Counts a wrong try. Returns true if the session was ended.
async function failed(ctx, how) {
  const env = ctx.env, me = ctx.me;
  await logEvent(env, {contractor_id: me.id, actor: me.email, kind: 'admin_2fa_failed', detail: how + ' · ' + where(ctx)});
  const r = await env.DB.prepare('UPDATE sessions SET mfa_fails = mfa_fails + 1 WHERE token_hash = ? AND mfa_fails < ?').bind(me.token_hash, SESSION_FAILS - 1).run();
  if (!r.meta.changes) { await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(me.token_hash).run(); return true; }
  return false;
}
function where(ctx) {
  const cf = ctx.req.cf || {}, ua = deviceTag(ctx.req);
  const dev = /iPhone|iPad/.test(ua) ? 'iPhone or iPad' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'another device';
  return [cf.city, cf.region, cf.country].filter(Boolean).join(', ') + (cf.city || cf.country ? ' · ' : '') + dev + ' · ' + (ctx.req.headers.get('CF-Connecting-IP') || 'unknown IP');
}
async function passed(ctx, how) {
  const env = ctx.env, me = ctx.me;
  await env.DB.prepare('UPDATE sessions SET mfa_at = ?, mfa_fails = 0 WHERE token_hash = ?').bind(now(), me.token_hash).run();
  if (!me.mfa_at) {
    const at = where(ctx);
    await logEvent(env, {contractor_id: me.id, actor: me.email, kind: 'admin_signed_in', detail: how + ' · ' + at});
    if (mailReady(env) && !/@example\.com$/.test(me.email)) {
      try { await sendMail(env, me.email, 'New admin sign-in to Downstreet Pro', 'Hi ' + me.name + ',\n\nSomeone just signed in to the Downstreet Pro admin with your account.\n\nWhen: ' + new Date().toUTCString() + '\nWhere: ' + at + '\nHow: ' + how + '\n\nIf this was you, there is nothing to do. If it wasn\u2019t, sign in, open Admin, then Sign-in security, and remove any passkey or app you don\u2019t know. Then tell Downstreet right away.\n\nDownstreet Pro\n' + ctx.url.origin); } catch (e) { console.error('alert mail', e); }
    }
  } else {
    await logEvent(env, {contractor_id: me.id, actor: me.email, kind: 'admin_rechecked', detail: how});
  }
}

// ---------- for other parts of the portal ----------
// Call before showing anything very private (homeowner chats, exports). Returns a redirect when the
// second step is older than 10 minutes, or null when it's fresh. Log the read with logAdminAccess.
export function needFreshMfa(ctx, back) {
  if (!mfaRequired(ctx.me) && !ctx.me.mfa_at) { return null; }
  if (ctx.me.mfa_at && now() - ctx.me.mfa_at <= FRESH_SECONDS) { return null; }
  return redirect('/admin/2fa?fresh=1&back=' + encodeURIComponent(back || '/admin'));
}
export async function logAdminAccess(ctx, kind, detail) {
  await logEvent(ctx.env, {contractor_id: ctx.me.id, actor: ctx.me.email, kind: kind, detail: (detail || '') + ' · ' + where(ctx)});
}

// ---------- pages ----------
const CLIENT = [
  'function b64u(b){b=new Uint8Array(b);var s="";for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"");}',
  'function unb64u(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";var b=atob(s),o=new Uint8Array(b.length);for(var i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o;}',
  'function pkErr(f,e){var p=f.querySelector(".pkerr");if(p){p.textContent="That didn\u2019t work: "+(e&&e.name==="NotAllowedError"?"it was canceled or timed out.":(e&&e.message)||"try again.");p.hidden=false;}}',
  'document.querySelectorAll("form[data-pk]").forEach(function(f){f.addEventListener("submit",function(ev){if(f.dataset.done)return;ev.preventDefault();var o=JSON.parse(f.dataset.pk);o.challenge=unb64u(o.challenge);',
  ' if(f.dataset.mode==="create"){o.user.id=unb64u(o.user.id);o.excludeCredentials=(o.excludeCredentials||[]).map(function(c){return {type:"public-key",id:unb64u(c.id)};});',
  '  navigator.credentials.create({publicKey:o}).then(function(c){f.elements.out.value=JSON.stringify({id:c.id,clientDataJSON:b64u(c.response.clientDataJSON),attestationObject:b64u(c.response.attestationObject)});f.dataset.done=1;f.submit();}).catch(function(e){pkErr(f,e);});}',
  ' else{o.allowCredentials=(o.allowCredentials||[]).map(function(c){return {type:"public-key",id:unb64u(c.id)};});',
  '  navigator.credentials.get({publicKey:o}).then(function(c){f.elements.out.value=JSON.stringify({id:c.id,clientDataJSON:b64u(c.response.clientDataJSON),authenticatorData:b64u(c.response.authenticatorData),signature:b64u(c.response.signature)});f.dataset.done=1;f.submit();}).catch(function(e){pkErr(f,e);});}',
  '});});'
].join('');
function page(ctx, title, body) { return html(shell(ctx, title, body + '<script>' + CLIENT + '</script>', 'admin')); }
function safeBack(p) { return typeof p === 'string' && /^\/admin(\/|$|\?)/.test(p) && p.indexOf('//') < 0 && p.indexOf('\\') < 0 ? p : '/admin'; }

async function verifyPage(ctx, msg, err) {
  const env = ctx.env, me = ctx.me, list = await factors(env, me.id), fresh = ctx.url.searchParams.get('fresh') === '1';
  const back = safeBack(ctx.url.searchParams.get('back') || '/admin');
  const pk = list.filter(f => f.kind === 'passkey'), app = list.some(f => f.kind === 'totp' && f.confirmed), rec = list.some(f => f.kind === 'recovery');
  let b = '<div class="card stack" style="max-width:560px;align-self:center;width:100%;gap:16px"><p class="eyebrow">Admin</p><h1 style="font-size:36px">' + (fresh ? 'Confirm it\u2019s you' : 'One more step') + '</h1>' +
    '<p style="color:var(--body)">' + (fresh ? 'This part of Admin needs a fresh check, because it shows private details.' : 'Admin accounts need a second check after the emailed code.') + '</p>' + note(msg) + note(err, 'err');
  if (pk.length) {
    const ch = await setChallenge(ctx);
    const opts = {challenge: ch, rpId: rpId(ctx), timeout: 60000, userVerification: 'required', allowCredentials: pk.map(f => ({id: f.cred_id}))};
    b += '<form method="post" action="/admin/2fa/passkey" data-pk="' + esc(JSON.stringify(opts)) + '" data-mode="get">' + hidden(me) + '<input type="hidden" name="out"><input type="hidden" name="back" value="' + esc(back) + '"><button class="btn">Use my passkey</button><p class="note err pkerr" hidden></p></form>';
  }
  if (app) {
    b += '<form method="post" action="/admin/2fa/code" class="stack">' + hidden(me) + '<input type="hidden" name="back" value="' + esc(back) + '"><label>Code from your authenticator app<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required style="font-size:22px;letter-spacing:.25em;max-width:200px"></label><div><button class="btn ' + (pk.length ? 'ghost' : '') + '">Check code</button></div></form>';
  }
  if (rec) {
    b += '<details><summary style="cursor:pointer;font-weight:600">Use a recovery code</summary><form method="post" action="/admin/2fa/recovery" class="stack" style="margin-top:10px">' + hidden(me) + '<input type="hidden" name="back" value="' + esc(back) + '"><label>Recovery code<input name="code" maxlength="20" autocomplete="off" required></label><div><button class="btn ghost sm">Use recovery code</button></div><p class="muted">Each recovery code works once.</p></form></details>';
  }
  b += '</div>';
  return page(ctx, 'Confirm it\u2019s you', b);
}

async function setupPage(ctx, msg, err, shown) {
  const env = ctx.env, me = ctx.me, list = await factors(env, me.id), real = realFactors(list);
  const ch = await setChallenge(ctx);
  const opts = {challenge: ch, rp: {name: 'Downstreet Pro', id: rpId(ctx)}, user: {id: b64u(enc.encode('ds-' + me.id)), name: me.email, displayName: me.name}, timeout: 60000,
    pubKeyCredParams: [{type: 'public-key', alg: -7}, {type: 'public-key', alg: -257}], authenticatorSelection: {userVerification: 'required', residentKey: 'preferred'}, attestation: 'none',
    excludeCredentials: list.filter(f => f.kind === 'passkey').map(f => ({id: f.cred_id}))};
  let b = '<p class="eyebrow">Admin</p><h1>Sign-in security</h1>' + note(msg) + note(err, 'err');
  if (!real.length) { b += note('Add a passkey or an authenticator app before using Admin. Anyone who reads your email could otherwise sign in as you.', 'demo'); }
  if (shown) {
    b += '<div class="card stack" style="max-width:none"><h2>' + (shown.secret ? 'Add Downstreet Pro to your authenticator app' : 'Your recovery codes') + '</h2>' + shown.html + '</div>';
  }
  b += '<div class="card stack" style="max-width:none"><h2>Your sign-in checks</h2>' + (real.length ? '<table><tbody>' + real.map(f => '<tr><td><b>' + (f.kind === 'passkey' ? 'Passkey' : 'Authenticator app') + '</b> ' + esc(f.label || '') + '</td><td class="muted">Added ' + esc(String(f.created_at || '').slice(0, 10)) + (f.last_used_at ? ', last used ' + esc(String(f.last_used_at).slice(0, 10)) : '') + '</td><td class="r"><form method="post" action="/admin/2fa/remove" onsubmit="return confirm(\'Remove this sign-in check?\')">' + hidden(me) + '<input type="hidden" name="id" value="' + f.id + '"><button class="btn ghost sm">Remove</button></form></td></tr>').join('') + '</tbody></table>' : '<p class="muted">None yet.</p>') +
    '<p class="muted">' + list.filter(f => f.kind === 'recovery').length + ' unused recovery code(s).</p></div>';
  b += '<form method="post" action="/admin/2fa/add-passkey" class="card stack" style="max-width:none" data-pk="' + esc(JSON.stringify(opts)) + '" data-mode="create">' + hidden(me) + '<input type="hidden" name="out"><h2>Add a passkey</h2><p class="muted">Best choice. Uses Face ID, your fingerprint or your phone\u2019s screen lock. It only works on this portal\u2019s address, so a fake site can\u2019t steal it.</p><label>Name it<input name="label" maxlength="40" placeholder="My iPhone"></label><div><button class="btn">Add passkey</button></div><p class="note err pkerr" hidden></p></form>';
  b += '<form method="post" action="/admin/2fa/add-app" class="card row">' + hidden(me) + '<span>Backup: a 6-digit code from an authenticator app.</span><button class="btn ghost sm">Set up an authenticator app</button></form>';
  b += '<form method="post" action="/admin/2fa/new-recovery" class="card row" onsubmit="return confirm(\'Make 8 new recovery codes? The old ones stop working.\')">' + hidden(me) + '<span>Recovery codes get you in if you lose your phone.</span><button class="btn ghost sm">Make new recovery codes</button></form>';
  const ev = (await env.DB.prepare("SELECT * FROM events WHERE contractor_id = ? AND kind IN ('admin_signed_in','admin_2fa_failed','admin_2fa_added','admin_2fa_removed','admin_read','chat_read','admin_session_blocked') ORDER BY id DESC LIMIT 15").bind(me.id).all()).results;
  b += '<div class="card scroll"><h2>Recent admin sign-ins and private reads</h2><table><tbody>' + (ev.map(e => '<tr><td class="muted">' + esc(e.at) + ' UTC</td><td>' + esc(e.kind.replace(/_/g, ' ').replace('2fa', 'second step')) + '</td><td>' + esc(e.detail || '') + '</td></tr>').join('') || '<tr><td>Nothing yet.</td></tr>') + '</tbody></table></div>';
  return page(ctx, 'Sign-in security', b);
}

async function recoveryCodes(ctx) {
  const env = ctx.env, me = ctx.me, codes = [];
  await env.DB.prepare("DELETE FROM admin_factors WHERE contractor_id = ? AND kind = 'recovery'").bind(me.id).run();
  for (let k = 0; k < 8; k++) {
    const c = b32(crypto.getRandomValues(new Uint8Array(6))).slice(0, 10);
    codes.push(c.slice(0, 5) + '-' + c.slice(5));
    await env.DB.prepare("INSERT INTO admin_factors (contractor_id, kind, secret, created_at) VALUES (?, 'recovery', ?, CURRENT_TIMESTAMP)").bind(me.id, await keyedHash(env, 'rc:' + me.id + ':' + c)).run();
  }
  return {html: '<p>Save these somewhere safe, like a password manager. Each works once. They\u2019re shown only now.</p><p class="code">' + codes.join('<br>') + '</p>'};
}

// ---------- routes ----------
export async function mfaRoute(ctx, p, M, form) {
  const env = ctx.env, me = ctx.me;
  if (!me || !me.is_admin) { return null; }
  // An admin session only works in the browser that signed in.
  if (me.ua_hash && !safeEqual(me.ua_hash, await sha(deviceTag(ctx.req)))) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(me.token_hash).run();
    await logEvent(env, {contractor_id: me.id, actor: me.email, kind: 'admin_session_blocked', detail: 'used from another browser · ' + where(ctx)});
    return redirect('/signin?m=again', {'Set-Cookie': 'ds_s=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'});
  }
  const list = await factors(env, me.id), real = realFactors(list), required = mfaRequired(me) || real.length > 0;
  const done = !!me.mfa_at, onSetup = p.indexOf('/admin/2fa') === 0;
  if (p === '/signout') { return null; }

  if (onSetup) {
    if (await lockedOut(env, me.id)) { return html(shell(ctx, 'Locked', '<h1>Admin sign-in is locked for an hour</h1><p>There were too many wrong second-step tries. If this wasn\u2019t you, someone has your email code: change your email password.</p>'), 429); }
    const back = safeBack(form ? form.get('back') : '');
    // Checking a factor
    if (p === '/admin/2fa/passkey' && M === 'POST') {
      const ch = await takeChallenge(ctx);
      try {
        const body = JSON.parse(form.get('out') || '{}');
        const f = list.filter(x => x.kind === 'passkey' && safeEqual(x.cred_id, String(body.id || '')))[0];
        if (!f || !ch) { throw new Error('unknown passkey'); }
        const count = await verifyAssertion(body, f, ch, ctx.url.origin, rpId(ctx));
        await env.DB.prepare('UPDATE admin_factors SET sign_count = ?, last_used_at = CURRENT_TIMESTAMP WHERE id = ?').bind(count, f.id).run();
        await passed(ctx, 'passkey');
        return redirect(back);
      } catch (e) {
        if (await failed(ctx, 'passkey: ' + e.message)) { return redirect('/signin?m=again'); }
        return verifyPage(ctx, '', 'That passkey didn\u2019t work. Try again.');
      }
    }
    if (p === '/admin/2fa/code' && M === 'POST') {
      const code = String(form.get('code') || '').replace(/\D/g, ''), f = list.filter(x => x.kind === 'totp' && x.confirmed)[0];
      const step = Math.floor(Date.now() / 30000);
      let hit = 0;
      if (f && code.length === 6) { for (const s of [step - 1, step, step + 1]) { if (safeEqual(await totp(f.secret, s), code) && s > (f.last_step || 0)) { hit = s; } } }
      // Each app code works once, even inside its 30 seconds.
      if (hit && (await env.DB.prepare('UPDATE admin_factors SET last_step = ?, last_used_at = CURRENT_TIMESTAMP WHERE id = ? AND COALESCE(last_step, 0) < ?').bind(hit, f.id, hit).run()).meta.changes) {
        await passed(ctx, 'authenticator app'); return redirect(back);
      }
      if (await failed(ctx, 'app code')) { return redirect('/signin?m=again'); }
      return verifyPage(ctx, '', 'That code didn\u2019t work. Wait for the next one and try again.');
    }
    if (p === '/admin/2fa/recovery' && M === 'POST') {
      const c = String(form.get('code') || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
      const h = await keyedHash(env, 'rc:' + me.id + ':' + c), f = list.filter(x => x.kind === 'recovery' && safeEqual(x.secret, h))[0];
      if (f && (await env.DB.prepare('DELETE FROM admin_factors WHERE id = ?').bind(f.id).run()).meta.changes) {
        await passed(ctx, 'recovery code'); return redirect('/admin/2fa/setup');
      }
      if (await failed(ctx, 'recovery code')) { return redirect('/signin?m=again'); }
      return verifyPage(ctx, '', 'That recovery code didn\u2019t work.');
    }
    // Managing factors: allowed while setting up the very first one, otherwise needs a fresh check.
    const canManage = !real.length || (done && now() - me.mfa_at <= FRESH_SECONDS);
    if (p === '/admin/2fa') {
      if (!real.length) { return redirect('/admin/2fa/setup'); }
      if (!done || ctx.url.searchParams.get('fresh') === '1') { return verifyPage(ctx); }
      return redirect(safeBack(ctx.url.searchParams.get('back') || '/admin'));
    }
    if (!canManage) { return redirect('/admin/2fa?fresh=1&back=/admin/2fa/setup'); }
    if (p === '/admin/2fa/setup') { return setupPage(ctx, ctx.flash); }
    if (p === '/admin/2fa/add-passkey' && M === 'POST') {
      const ch = await takeChallenge(ctx);
      try {
        if (!ch) { throw new Error('expired'); }
        const r = await verifyRegistration(JSON.parse(form.get('out') || '{}'), ch, ctx.url.origin, rpId(ctx));
        await env.DB.prepare("INSERT INTO admin_factors (contractor_id, kind, label, cred_id, public_key, alg, sign_count, created_at) VALUES (?, 'passkey', ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)")
          .bind(me.id, String(form.get('label') || '').trim().slice(0, 40) || 'Passkey', r.credId, r.jwk, r.alg, r.count).run();
        await logEvent(env, {contractor_id: me.id, actor: me.email, kind: 'admin_2fa_added', detail: 'passkey · ' + where(ctx)});
        const first = !real.length;
        if (first) { await passed(ctx, 'new passkey'); }
        return setupPage(ctx, 'Passkey added.', '', first && !list.some(f => f.kind === 'recovery') ? await recoveryCodes(ctx) : null);
      } catch (e) { return setupPage(ctx, '', 'The passkey wasn\u2019t added (' + esc(e.message) + '). Try again.'); }
    }
    if (p === '/admin/2fa/add-app' && M === 'POST') {
      const secret = b32(crypto.getRandomValues(new Uint8Array(20)));
      await env.DB.prepare("DELETE FROM admin_factors WHERE contractor_id = ? AND kind = 'totp' AND confirmed = 0").bind(me.id).run();
      await env.DB.prepare("INSERT INTO admin_factors (contractor_id, kind, label, secret, confirmed, created_at) VALUES (?, 'totp', 'Authenticator app', ?, 0, CURRENT_TIMESTAMP)").bind(me.id, secret).run();
      const uri = 'otpauth://totp/' + encodeURIComponent('Downstreet Pro:' + me.email) + '?secret=' + secret + '&issuer=' + encodeURIComponent('Downstreet Pro');
      return setupPage(ctx, '', '', {secret: true, html: '<p>On your phone, tap <a href="' + esc(uri) + '">Add to authenticator app</a>, or type this key into the app:</p><p class="code">' + secret.replace(/(.{4})/g, '$1 ').trim() + '</p>' +
        '<form method="post" action="/admin/2fa/confirm-app" class="stack">' + hidden(me) + '<label>Then enter the 6-digit code it shows<input name="code" inputmode="numeric" maxlength="7" required style="max-width:200px"></label><div><button class="btn sm">Turn on</button></div></form>'});
    }
    if (p === '/admin/2fa/confirm-app' && M === 'POST') {
      const f = list.filter(x => x.kind === 'totp' && !x.confirmed).pop(), code = String(form.get('code') || '').replace(/\D/g, ''), step = Math.floor(Date.now() / 30000);
      let hit = 0;
      if (f) { for (const s of [step - 1, step, step + 1]) { if (safeEqual(await totp(f.secret, s), code)) { hit = s; } } }
      if (!hit) { return setupPage(ctx, '', 'That code didn\u2019t match. Set up the app again and enter the newest code.'); }
      await env.DB.batch([env.DB.prepare("DELETE FROM admin_factors WHERE contractor_id = ? AND kind = 'totp' AND confirmed = 1").bind(me.id),
        env.DB.prepare('UPDATE admin_factors SET confirmed = 1, last_step = ? WHERE id = ?').bind(hit, f.id)]);
      await logEvent(env, {contractor_id: me.id, actor: me.email, kind: 'admin_2fa_added', detail: 'authenticator app · ' + where(ctx)});
      const first = !real.length;
      if (first) { await passed(ctx, 'new authenticator app'); }
      return setupPage(ctx, 'Authenticator app turned on.', '', first && !list.some(x => x.kind === 'recovery') ? await recoveryCodes(ctx) : null);
    }
    if (p === '/admin/2fa/new-recovery' && M === 'POST') {
      if (!real.length) { return setupPage(ctx, '', 'Add a passkey or an authenticator app first.'); }
      await logEvent(env, {contractor_id: me.id, actor: me.email, kind: 'admin_2fa_added', detail: 'new recovery codes'});
      return setupPage(ctx, '', '', await recoveryCodes(ctx));
    }
    if (p === '/admin/2fa/remove' && M === 'POST') {
      const id = Number(form.get('id')) || 0, f = real.filter(x => x.id === id)[0];
      if (!f) { return setupPage(ctx, '', 'Not found.'); }
      if (real.length === 1 && mfaRequired(me)) { return setupPage(ctx, '', 'Add another sign-in check before removing your last one.'); }
      await env.DB.prepare('DELETE FROM admin_factors WHERE id = ? AND contractor_id = ?').bind(id, me.id).run();
      await logEvent(env, {contractor_id: me.id, actor: me.email, kind: 'admin_2fa_removed', detail: (f.kind === 'passkey' ? 'passkey ' : 'authenticator app ') + (f.label || '') + ' · ' + where(ctx)});
      return redirect('/admin/2fa/setup?m=saved');
    }
    return null;
  }

  // Every other page: no second step yet, no admin.
  if (required && !done) { return redirect(real.length ? '/admin/2fa?back=' + encodeURIComponent(p.indexOf('/admin') === 0 && M === 'GET' ? p : '/admin') : '/admin/2fa/setup'); }
  // Actions that hand out access or copy everything need a fresh check.
  const sensitive = M === 'POST' && (/^\/admin\/contractors\/\d+\/link$/.test(p) || p === '/admin/sync/key');
  if (sensitive) { const r = needFreshMfa(ctx, p === '/admin/sync/key' ? '/admin/sync' : p.replace(/\/link$/, '')); if (r) { return r; } }
  return null;
}
