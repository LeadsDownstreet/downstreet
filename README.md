# Downstreet website

Two sites in one repository, served by GitHub Pages from the `docs/` folder:

| Site | For | Address |
|---|---|---|
| **Downstreet** | Homeowners asking for a pro | `/` |
| **Downstreet Pro** | Contractors getting booked jobs | `/pro/` |

Every tab has its own web address (for example `/pro/pricing/`), so pages can be linked from ads,
shared, bookmarked and found by search engines. Each page's text is written into its HTML at build
time, so it shows instantly; the calculators, forms and menus then run in the browser.

## What's where

```
src/home.dc.html     the homeowner site (same file as its board on the design canvas)
src/pro.dc.html      the contractor site (same file as its board on the design canvas)
src/runtime.js       runs those page files as a normal website
tools/build.py       builds docs/ from src/
tools/check.py       clicks through the built site and reports anything broken
apps-script/         saves form submissions into a Google Sheet (setup steps inside)
docs/                the built website. GitHub Pages serves this folder. Don't edit by hand,
                     except docs/assets/config.js
```

## Changing the site

1. Edit `src/home.dc.html` or `src/pro.dc.html`. You can also redesign on the canvas and copy the
   board's file over the one in `src/` (keep the `dsSubmit(...)` lines; they send the forms).
2. Rebuild and check:

   ```bash
   pip install playwright && playwright install chromium   # first time only
   python3 tools/build.py
   python3 tools/check.py
   ```

   With `terser` installed (`npm install -g terser`), the build also shrinks the JavaScript. Without it
   the site still works, the files are just a little bigger.

3. Commit `src/` and `docs/` together and push. GitHub Pages updates in a minute or two.

## Speed

Fonts are served from this site (`src/fonts/`, copied to `docs/assets/fonts/`), not from Google Fonts,
so a page never waits on another company's servers. The build swaps any Google Fonts link in `src/`
for these, and adds a size-matched stand-in font so text doesn't jump while the real one loads.
The 3D house on the Pro home page loads after the page has shown (or right away if someone touches it).

## Forms

Forms post to the Google Apps Script URL in `docs/assets/config.js`. Until that's set, they work on
the page but submissions aren't saved. Setup: `apps-script/README.md`.

## Domain

The site lives at **https://downstreetleads.com** (bought at Cloudflare). `docs/CNAME` tells GitHub
Pages to serve that address, and Cloudflare's DNS points it here: four A records for `@`
(185.199.108.153, .109.153, .110.153, .111.153) and a CNAME for `www` to `leadsdownstreet.github.io`,
all set to DNS only. `python3 tools/build.py` builds for this address by default.

## Still to fill before running ads

Placeholders still in the copy: `[PHONE]`, `[EMAIL]`, `[List your cities]`, `[PRIVACY]`, `[TERMS]`,
how pros are vetted, and two Pro FAQ answers. The Pro terms (one pro per trade per area, 7-day status
reports, automatic bad-lead credits, 12-month attribution, 30 days' notice) need your confirmation,
and the call/text consent text under the homeowner form should get a lawyer's read.
