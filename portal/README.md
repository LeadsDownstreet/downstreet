# Downstreet Pro portal (contractor accounts)

Each contractor signs in and sees only their own jobs: the homeowner's contact details while a job is
open, where it stands, what they collected and the fee. They update a job (booked, quoted, won, lost,
bad lead), and a won job makes an invoice they can pay by card or bank (Stripe) or by Zelle.
You add contractors and jobs on the admin pages, confirm Zelle payments and cancel or reopen invoices.

It's a separate small app so the public site can't break. It runs on Cloudflare's free plan:
a Worker (`src/worker.js`) and a D1 database (`downstreet-portal`). Address while testing:
`https://downstreet-portal.downstreetleads.workers.dev`.

## How it works

| Piece | Choice |
|---|---|
| Sign-in | Email a 6-digit code (10 minutes, 5 tries). No passwords are stored. Or a one-time sign-in link you make on the admin page and text to the pro (works once, for 7 days). Sessions last 30 days. |
| Privacy | Every contractor page reads only that contractor's rows. Homeowner contact details show only while the job is open or awaiting the fee. Pages are `noindex` and never cached. |
| Fees | 20% of the first $10,000 collected and 10% above, per job. Due 7 days after the collected date. |
| Card / bank | Stripe Checkout, once a Stripe secret key is added (test mode first). Paid card invoices mark themselves paid. |
| Zelle | The pay page shows where to send it and the invoice number for the memo. The pro presses "I sent it", and you mark it paid. |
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
signing secret as `STRIPE_WEBHOOK_SECRET`. Set `ZELLE_TO` to the email or phone pros should Zelle.

## Files

```
src/worker.js     the whole app (no build step)
schema.sql        database tables
seed-demo.sql     made-up demo data
remove-demo.sql   removes the demo data
mailer/Mailer.gs  Apps Script that emails sign-in codes
wrangler.toml     for local testing: npx wrangler dev
tests/e2e.py      38 end-to-end checks against a running copy
```
