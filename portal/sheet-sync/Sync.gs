/**
 * Downstreet portal ↔ Google Sheet backup (Google Apps Script).
 *
 * Every 10 minutes:
 *   1. Sends anything new from this sheet to the portal: rows on "Offline quotes" and
 *      "Offline changes", plus new homeowner requests from the website forms sheet (if
 *      FORMS_SHEET_ID is set). Each row gets a Result so you can see what happened.
 *   2. Copies contractors, quote requests, jobs and invoices from the portal into the tabs
 *      of the same names. Those four tabs are rewritten each time, so don't edit them.
 *
 * If the portal is down, step 2 is skipped and the tabs keep the last good copy. Keep working
 * from them and log what you do on the two Offline tabs. It all goes in once the portal is back.
 *
 * Setup: Script properties → SYNC_KEY (from the portal's Sheet backup page), optional
 * FORMS_SHEET_ID. Then run setup() once.
 */
const PORTAL_URL = 'https://downstreet-portal.downstreetleads.workers.dev';
const MIRROR = ['Contractors', 'Quotes', 'Jobs', 'Invoices'];
const OFF_Q = 'Offline quotes', OFF_C = 'Offline changes', README = 'Read me';
const OFF_Q_HEAD = ['Lead ID', 'Received', 'Homeowner', 'Phone', 'Email', 'Trade', 'Address', 'City', 'ZIP', 'Details', 'Result'];
const OFF_C_HEAD = ['Type', 'Lead ID', 'Pro email', 'Value', 'Note', 'Result'];

function setup() {
  ensureTabs_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'syncNow') { ScriptApp.deleteTrigger(t); } });
  ScriptApp.newTrigger('syncNow').timeBased().everyMinutes(10).create();
  syncNow();
  return 'Set up. The sheet syncs every 10 minutes.';
}

function syncNow() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { return; }
  try {
    ensureTabs_();
    const key = PropertiesService.getScriptProperties().getProperty('SYNC_KEY');
    if (!key) { status_('Add SYNC_KEY in Project Settings → Script properties, then run setup.'); return; }
    const formQ = formsQuotes_(), offQ = offlineQuotes_(), offC = offlineChanges_();
    if (formQ.rows.length || offQ.rows.length || offC.length) {
      const r = call_(key, 'post', '/sync/import', {quotes: formQ.rows.concat(offQ.rows), changes: offC});
      if (!r.ok) { status_('Portal not reachable (' + r.why + ') at ' + stamp_() + '. Tabs show the last good copy. Keep logging on the Offline tabs.'); return; }
      writeQuoteResults_(offQ.where, r.data.quotes || {});
      writeChangeResults_(r.data.changes || {});
      if (formQ.lastRow) { PropertiesService.getScriptProperties().setProperty('FORMS_LAST_ROW', String(formQ.lastRow)); }
    }
    const e = call_(key, 'get', '/sync/export');
    if (!e.ok) { status_('Portal not reachable (' + e.why + ') at ' + stamp_() + '. Tabs show the last good copy. Keep logging on the Offline tabs.'); return; }
    const ss = SpreadsheetApp.getActive();
    MIRROR.forEach(function (name) {
      const rows = (e.data.tabs || {})[name];
      if (!rows || !rows.length) { return; }
      const sh = ss.getSheetByName(name);
      sh.clearContents();
      sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows.map(function (r) { return r.map(safeCell_); }));
      sh.getRange(1, 1, 1, rows[0].length).setFontWeight('bold');
      sh.setFrozenRows(1);
    });
    status_('Synced ' + stamp_() + '. Copy made by the portal at ' + e.data.generated + '.');
  } finally { lock.releaseLock(); }
}

function call_(key, method, path, body) {
  try {
    const opt = {method: method, muteHttpExceptions: true, headers: {Authorization: 'Bearer ' + key}};
    if (body) { opt.contentType = 'application/json'; opt.payload = JSON.stringify(body); }
    const res = UrlFetchApp.fetch(PORTAL_URL + path, opt), code = res.getResponseCode();
    if (code === 401) { return {ok: false, why: 'sync key missing or wrong'}; }
    if (code !== 200) { return {ok: false, why: 'HTTP ' + code}; }
    return {ok: true, data: JSON.parse(res.getContentText())};
  } catch (err) { return {ok: false, why: String(err).slice(0, 120)}; }
}

// New homeowner requests from the website forms sheet ("Homeowner requests" tab).
function formsQuotes_() {
  const id = PropertiesService.getScriptProperties().getProperty('FORMS_SHEET_ID');
  if (!id) { return {rows: [], lastRow: 0}; }
  let sh;
  try { sh = SpreadsheetApp.openById(id).getSheetByName('Homeowner requests'); } catch (err) { status_('Can’t open the forms sheet. Share it with this Google account or fix FORMS_SHEET_ID.'); return {rows: [], lastRow: 0}; }
  if (!sh || sh.getLastRow() < 2) { return {rows: [], lastRow: 0}; }
  const data = sh.getDataRange().getValues(), head = data[0];
  const col = function (name) { return head.indexOf(name); };
  const from = Math.max(1, Number(PropertiesService.getScriptProperties().getProperty('FORMS_LAST_ROW') || 1));
  const rows = [];
  for (let i = from; i < data.length; i++) {
    const r = data[i], lead = String(r[col('Lead ID')] || '').trim(), st = String(r[col('Status')] || '');
    if (!lead || st === 'Duplicate' || st === 'Bad lead') { continue; }
    rows.push({lead_id: lead, received: day_(r[col('Received')]), name: r[col('Name')], phone: r[col('Phone')], trade: r[col('Service')], zip: r[col('ZIP')], details: r[col('Details')]});
  }
  return {rows: rows, lastRow: data.length};
}

function offlineQuotes_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(OFF_Q), data = sh.getDataRange().getValues(), rows = [], where = {};
  for (let i = 1; i < data.length; i++) {
    const r = data[i];
    if (String(r[10] || '') !== '' || (!r[2] && !r[3])) { continue; }
    let lead = String(r[0] || '').trim();
    if (!lead) { lead = 'OFF-' + Utilities.formatDate(new Date(), 'America/Chicago', 'yyMMddHHmm') + '-' + (i + 1); sh.getRange(i + 1, 1).setValue(lead); }
    rows.push({lead_id: lead, received: day_(r[1]), name: r[2], phone: r[3], email: r[4], trade: r[5], address: r[6], city: r[7], zip: r[8], details: r[9], source: 'offline'});
    where[lead.toUpperCase()] = i + 1;
  }
  return {rows: rows, where: where};
}
function writeQuoteResults_(where, results) {
  const sh = SpreadsheetApp.getActive().getSheetByName(OFF_Q);
  Object.keys(where).forEach(function (lead) { if (results[lead]) { sh.getRange(where[lead], 11).setValue(results[lead] + ' · ' + stamp_()); } });
}

function offlineChanges_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(OFF_C), data = sh.getDataRange().getValues(), out = [];
  for (let i = 1; i < data.length; i++) {
    const r = data[i];
    if (!r[0] || String(r[5] || '') !== '') { continue; }
    out.push({row: i + 1, type: r[0], lead_id: r[1], email: r[2], value: r[3], note: r[4]});
  }
  return out;
}
function writeChangeResults_(results) {
  const sh = SpreadsheetApp.getActive().getSheetByName(OFF_C);
  Object.keys(results).forEach(function (row) { sh.getRange(Number(row), 6).setValue(results[row] + ' · ' + stamp_()); });
}

function ensureTabs_() {
  const ss = SpreadsheetApp.getActive();
  let rm = ss.getSheetByName(README);
  if (!rm) {
    rm = ss.insertSheet(README, 0);
    rm.getRange(1, 1, 9, 1).setValues([
      ['Downstreet portal backup'],
      ['Status: (filled in by each sync)'],
      [''],
      ['Contractors, Quotes, Jobs and Invoices are copied from the portal every 10 minutes and rewritten each time. Don’t edit them.'],
      ['If the portal is down, work from those tabs. Log what you do on the two Offline tabs:'],
      ['Offline quotes: a homeowner request taken by phone or text. Leave Lead ID blank to get one made for you.'],
      ['Offline changes: Type Match (Lead ID + Pro email), Available (Pro email + Value Yes or No), or Quote status (Lead ID + Value New, Closed or Spam).'],
      ['The next sync after the portal is back sends those rows in and writes a Result on each. Rows with a Result are done.'],
      ['This sheet holds homeowner and contractor contact details. Keep it shared only with people who work for Downstreet.']
    ]);
    rm.getRange(1, 1).setFontWeight('bold').setFontSize(14);
    rm.setColumnWidth(1, 900);
  }
  MIRROR.forEach(function (name) { if (!ss.getSheetByName(name)) { ss.insertSheet(name); } });
  [[OFF_Q, OFF_Q_HEAD], [OFF_C, OFF_C_HEAD]].forEach(function (t) {
    let sh = ss.getSheetByName(t[0]);
    if (!sh) {
      sh = ss.insertSheet(t[0]);
      sh.getRange(1, 1, 1, t[1].length).setValues([t[1]]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
  });
  const oc = ss.getSheetByName(OFF_C);
  oc.getRange('A2:A1000').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Match', 'Available', 'Quote status'], true).build());
  const blank = ss.getSheetByName('Sheet1');
  if (blank && ss.getSheets().length > 1 && blank.getLastRow() === 0) { ss.deleteSheet(blank); }
}

function status_(msg) { SpreadsheetApp.getActive().getSheetByName(README).getRange(2, 1).setValue('Status: ' + msg); }
// Text a homeowner typed could start with = and run as a formula in this sheet (for example one that
// sends the sheet's contents to another website). A leading apostrophe keeps it plain text.
function safeCell_(v) { return typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
function stamp_() { return Utilities.formatDate(new Date(), 'America/Chicago', 'MMM d, h:mm a') + ' CT'; }
function day_(v) {
  if (v instanceof Date) { return Utilities.formatDate(v, 'America/Chicago', 'yyyy-MM-dd'); }
  const s = String(v || '');
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : '';
}
