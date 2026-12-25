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
wrangler.toml     for local testing: npx wrangler dev
tests/e2e.py      82 end-to-end checks against a running copy
```
