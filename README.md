# Fair Split

Split bills and invoices between people **fairly, by income share** — each person
pays in proportion to their slice of the combined income, not an equal split.

**Live app:** https://xcloudy75z.github.io/fair-split/

Add it to your phone's home screen (Share → *Add to Home Screen*) and it installs
like a normal app and works offline.

## How it works

- **Settings** — set the number of people, then each person's name and monthly income.
- **Home** — add a bill/invoice amount; the split for each person appears underneath,
  plus a running grand total across all bills.

The split for each person is `their income ÷ total income × bill`, rounded so the
shares always add up **exactly** to the bill.

All data is stored **only in your browser on your device** — no account, no cloud,
no backup.

## Project layout

- `site/` — the actual app (deployed to GitHub Pages)
  - `index.html` — the whole app (HTML + CSS + JS)
  - `manifest.webmanifest`, `sw.js`, `icons/` — PWA install + offline support
- `scripts/make-icons.js` — regenerates the PNG icons from geometry (`node scripts/make-icons.js`)
- `.github/workflows/deploy.yml` — publishes `site/` to GitHub Pages on every push to `main`
- `docs/` — design spec

## Deploying a change

Commit and push to `main`; GitHub Actions publishes `site/` automatically.
