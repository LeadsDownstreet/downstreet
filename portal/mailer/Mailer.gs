/**
 * Downstreet Pro portal mailer (Google Apps Script).
 *
 * Sends the portal's sign-in codes from your Google account, for free.
 * The portal only sends this script a random id. The script then fetches the message from the
 * portal address written below, so nobody else can use it to send mail.
 *
 * Setup: see portal/README.md, "Turn on email sign-in".
 */
const PORTAL_URL = 'https://downstreet-portal.downstreetleads.workers.dev';

function doPost(e) {
  let id = '';
  try { id = JSON.parse(e.postData.contents).id; } catch (err) {}
  if (!/^[a-f0-9]{48}$/.test(id)) { return out({ok: false}); }
  const r = UrlFetchApp.fetch(PORTAL_URL + '/mail/outbox/' + id, {muteHttpExceptions: true});
  if (r.getResponseCode() !== 200) { return out({ok: false}); }
  const m = JSON.parse(r.getContentText());
  if (!m.to || !m.subject || !m.body) { return out({ok: false}); }
  MailApp.sendEmail({to: m.to, subject: m.subject, body: m.body, name: 'Downstreet Pro'});
  return out({ok: true});
}

function doGet() { return out({ok: true, mailer: 'downstreet-portal'}); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Run once from the editor so Google asks for the email permission.
function setup() { return 'Emails left today: ' + MailApp.getRemainingDailyQuota(); }
