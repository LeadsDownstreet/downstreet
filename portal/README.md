# Downstreet Pro portal (contractor accounts)

Each contractor signs in and sees only their own jobs: the homeowner's contact details while a job is
open, where it stands, what they collected and the fee. They update a job (booked, quoted, won, lost,
bad lead), and a won job makes an invoice they pay by card or bank transfer through Stripe.
You add contractors and jobs on the admin pages, mark payments that came another way and cancel or reopen invoices.

It's a separate small app so the public site can't break. It runs on Cloudflare's free plan:
a Worker (`src/worker.js`) and a D1 database (`downstreet-portal`). Address while testing:
`https://downstreet-portal.downstreetleads.workers.dev`.

## How it works

| Piece | Choice |
|---|---|
| Sign-in | Email a 6-digit code (10 minutes, 5 tries). No passwords are stored. Or a one-time sign-in link you make on the admin page and text to the pro (works once, for 7 days). Sessions last 30 days. |
| Privacy | Every contractor page reads only that contractor's rows. Homeowner contact details show only while the job is open or awaiting the fee. Pages are `noindex` and never cached. |
| Fees | 20% of the first $10,000 collected and 10% above, per job. Due 7 days after Downstreet's invoice, which the portal makes when a job is marked Won. |
| Card / bank | Stripe Checkout, once a Stripe secret key is added (test mode first). Paid card invoices mark themselves paid. |
| Languages | English and Spanish (pro picks; admin pages are English). |
| Jobs data | Lives in the portal's database. You add jobs on /admin/jobs, using the lead ID from the forms sheet. |

## Demo mode

`DEMO_MODE = "1"` lets the made-up `@example.com` accounts see their sign-in code on screen:
`demo-pro@example.com` (a contractor), `demo-roofer@example.com` (a second contractor) and
`demo-admin@example.com` (admin). Before real use: run `remove-demo.sql` and set `DEMO_MODE` to `0`.

## Turn on email sign-in (free, sends from your Google account)

1. Signed in to the Google account the codes should come from, open script.google.com → **New project**.
2. Paste `mailer/Mailer.gs`, save, then run **setup** once and allow the email permission.
3. **Deploy → New deployment → Web app**: Execute as **Me**, Who has access **Anyone**. Copy the URL.
4. Add it to the Worker as the variable `MAILER_URL` (Cloudflare → Workers → downstreet-portal →
   Settings → Variables).

Google allows about 100 emails a day from a free Gmail account. Resend works too
(`RESEND_API_KEY` secret + `MAIL_FROM` variable) if you outgrow that.

## Turn on card and bank payments

Add the secret `STRIPE_SECRET_KEY` to the Worker (test key first). Optional, for bank payments that
clear days later: add a Stripe webhook to `/stripe/webhook` for `checkout.session.completed`,
`checkout.session.async_payment_succeeded` and `checkout.session.async_payment_failed`, and save its
signing secret as `STRIPE_WEBHOOK_SECRET`.

## Trades, availability and matching (Dec 25)

- **Pros** set every trade they take on **My profile**, mark one as **Specialized**, and say whether
  they're taking new jobs (with an optional note like "Back after Jan 6").
- **Admin → Contractors** has one search box for a trade (English or Spanish), a name or a company.
  Each result is a card with the pro's Specialized trade, all their trades, availability, open jobs and
  what they owe. Specialized and available pros come first.
- **Admin → Quote requests** holds homeowner requests. Open one to see the pros who take that trade,
  ranked available → specialized → fewest open jobs, and press **Send to …**. That makes a job in the
  pro's portal with the homeowner's details. **Take it back** works until the pro updates the job.
  The portal doesn't text or email the pro yet, so call or text them too.

## Google Sheet backup

A sheet in the business Google account holds a copy of contractors, quote requests, jobs and invoices.
`sheet-sync/Sync.gs` runs inside that sheet every 10 minutes:

1. It sends anything new to the portal: rows on **Offline quotes** and **Offline changes**
   (Match, Available, Quote status), and new homeowner requests from the website forms sheet when
   `FORMS_SHEET_ID` is set. Each row gets a Result.
2. It copies the portal's data into the **Contractors**, **Quotes**, **Jobs** and **Invoices** tabs,
   rewriting them each time.

If the portal is down, step 2 is skipped and the tabs keep the last good copy. Work from those and log
changes on the Offline tabs; they go in once the portal is back. It talks to `/sync/export` and
`/sync/import` with a sync key made on **Admin → Sheet backup** (stored hashed; no Google service
account needed).

Setup: open the sheet → Extensions → Apps Script → paste `sheet-sync/Sync.gs` → Project Settings →
Script properties: `SYNC_KEY` (and optionally `FORMS_SHEET_ID`) → run `setup`.

Existing databases need `migrate-hub.sql` once (new installs get it in `schema.sql`).

## Security (Dec 25)

- **Sign-in:** no passwords. A 6-digit code works once, for 10 minutes, with 5 tries; at most 5 codes an hour per email and 15 per network. Pros stay signed in on their device for 30 days, admins for 12 hours. Signing out or turning an account off ends its sessions.
- **What's stored hashed:** sign-in codes (salted, and keyed with the `HASH_KEY` secret once it's set), session tokens, sign-in links and the sheet sync key. None of them can be read back from the database.
- **What's stored encrypted (AES-256-GCM, once `DATA_KEY` is set):** homeowner name, phone, email, address and job details on quote requests and jobs, contractor phone numbers, and queued sign-in emails. Contractor name, company and email stay readable because sign-in and search use them. See `src/secure.js`.
- **Demo safety:** the made-up `@example.com` accounts stop working by themselves as soon as a real contractor or a real website request is stored, even if `DEMO_MODE` is left on.

Turn the encryption on (Cloudflare dashboard, Workers, downstreet-portal, Settings, Variables and Secrets, add as **Secret**):

1. `DATA_KEY`: 64 hex characters, for example from `openssl rand -hex 32`. Keep a copy in a password manager. If it's lost, encrypted records can't be read again, so never change it once real data is in.
2. `HASH_KEY`: any long random string, for example from `openssl rand -hex 32`.
3. Open Admin. If it says older records are stored without encryption, press **Encrypt them now**.

The Google Sheet backup gets readable copies (that's its job), so keep that sheet unshared and the Google account behind it on 2-step verification.

### Admin second sign-in step (Dec 25)

After the emailed code, every real admin (any email not @example.com) proves it's them a second way before any admin page opens: a **passkey** (Face ID, fingerprint or the phone's screen lock), or a 6-digit code from an **authenticator app**. Setting up the first one also shows 8 one-time **recovery codes**. Code: `src/admin2fa.js`; database change: `migrate-admin-2fa.sql`.

- The first admin sign-in goes straight to Admin, then Sign-in security. Add a passkey on your phone, save the recovery codes in a password manager, then add an authenticator app as a backup.
- Admin sessions last 12 hours and only work in the browser that signed in.
- Making a sign-in link, making a sheet sync key, and adding or removing a sign-in check ask for the second step again if it's older than 10 minutes. Other parts (like homeowner chats) can do the same with `needFreshMfa(ctx, back)` and log each read with `logAdminAccess(ctx, 'admin_read', what)`.
- 5 wrong second-step tries end the session; 10 in an hour lock admin sign-in for an hour.
- Every admin sign-in is logged (Admin, Sign-in security shows the last 15) and emailed to that admin once email sign-in is on.
- One person per admin account. Never share an admin login: add each person as their own admin.
- Passkeys belong to this portal's address. If the portal moves to a new address (like pro.downstreetleads.com), add the passkey again there.

Tests that run without installing anything: `tests/security/run.sh` (Node 22 and Python 3).

## Files

```
src/index.js      entry point
src/worker.js     sign-in, jobs, invoices, payments, admin jobs and invoices
src/hub.js        trades, availability, quote requests, matching, sheet sync
sheet-sync/Sync.gs  Apps Script for the Google Sheet backup
migrate-hub.sql   adds the Dec 25 tables to an existing database
seed-demo-hub.sql made-up demo trades and quote requests
schema.sql        database tables
seed-demo.sql     made-up demo data
remove-demo.sql   removes the demo data
mailer/Mailer.gs  Apps Script that emails sign-in codes
src/secure.js     encryption at rest and keyed hashes
src/admin2fa.js   admin passkeys, authenticator codes, recovery codes, admin sign-in log
wrangler.toml     for local testing: npx wrangler dev
tests/e2e.py      125 end-to-end checks against a running copy
```

## Invoice-due notices and reminders (Dec 25)

- A fee is due 7 days after the invoice is made (`DUE_DAYS` in `src/dues.js`). Changing the job amount later keeps the date.
- Pros see a notice at the top of My jobs and Invoices for every open invoice: amount, due date, days left, and a Pay button. After the date it turns red and says how many days late, and the invoice shows "Overdue".
- Email reminders run once a day at 8 AM Fort Worth time (cron `0 14 * * *`): 3 days before, on the day, the day after, then 7 and 14 days late. Each goes once, and they stop when the invoice is paid or canceled. They send nothing until the email sender (`MAILER_URL` or Resend) is set up, and never to @example.com test accounts.
- Admin → Invoices → Reminder shows the exact email a pro gets and lets an admin send it now.
- Run `migrate-dues.sql` once on an existing database. `seed-demo-dues.sql` gives the test account John Doe one overdue invoice and one due in 5 days.

## Phone app (Dec 25)

- The portal can be added to a phone's home screen (`/manifest.webmanifest`, icons drawn in `src/phone.js`, a small service worker that keeps only an offline page; job pages are never stored on the phone).
- Job cards are bigger on phones. A new job has a one-tap **Accept job** button; after that the card shows a **Call** button. Admins see "Accepted" with the date on the Jobs list. Run `migrate-phone.sql` once on an existing database.
- Apple Pay and Google Pay: Stripe Checkout shows them by itself when they're on in the Stripe Dashboard (Settings → Payment methods); the portal doesn't limit payment methods.
- On iPhone, the home screen app keeps its own sign-in, so a pro signs in once inside the app.

## Homeowner chat (Dec 25)

- Each job has a chat between the homeowner and the pro. Pros open it from the job card (**Messages**). Homeowners sign in at **/h** with a 6-digit emailed code, the same way pros do, and see only the jobs whose homeowner email matches theirs.
- Messages are encrypted where they're stored (once `DATA_KEY` is set). The homeowner email on a job is encrypted too, with a hash kept for lookups.
- Admins can read any chat at Admin → Chats for disputes, but can't write in them. Every time an admin opens a chat it's logged with their email, and the chat page lists who opened it.
- New messages show up every 5 seconds while the chat is open. No notifications go out yet; that waits on the email sender.
- A job gets a homeowner email when a quote request with an email is matched, or when an admin adds it on the job page.
- Run `migrate-chat.sql` once on an existing database. `seed-demo-chat.sql` makes Sky Sample (sky.sample@example.com) the homeowner on John Doe's gutter job.
