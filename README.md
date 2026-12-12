# Grammar Daily

English grammar practice, free to start: short lessons, flashcards, irregular verbs, check-ups, and read-and-listen texts.
It runs in the browser, works offline, and can be added to an iPhone or Android home screen. No account is needed: progress is saved on the device, with a backup file you save yourself. An optional account (sign in with Google or an emailed code, see `ACCOUNTS-SETUP.md`) can also keep a private copy of progress; it stays off until a Supabase project is connected. The optional English/Russian Translate tool sends the text you type to the free MyMemory service, only when you press Translate.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Landing page |
| `app.html` | The study app |
| `data.json` | All lessons, cards, verbs and texts |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline support and home-screen install |
| `fonts/` | Self-hosted fonts (no outside requests) |
| `privacy.html`, `terms.html`, `refund.html`, `cookies.html`, `licenses.html`, `404.html` | Legal pages and not-found page |
| `supabase/setup.sql`, `ACCOUNTS-SETUP.md` | Database setup and the steps to turn on accounts |
| `LICENSE.txt` | All rights reserved, with the font licences noted |
| `SECURITY.md` | How to report a security problem, what is protected and the known limits |

It is plain static files, so any static host works (GitHub Pages, Netlify, Cloudflare Pages).
All links are relative, so it also works from a sub-folder such as `/grammar-daily/`.

## Publish with GitHub Pages

1. Settings → Pages.
2. Source: Deploy from a branch. Branch: `main`, folder: `/ (root)`. Save.
3. Wait a minute, then open the address shown at the top of that page.

## Premium (soft gate)

The 118 main lessons, flashcards, verbs, texts and the daily goal are free. Premium adds a mistakes notebook, "Say it back" speaking practice, a module of advanced lessons, and removes the free daily limits (3 check-ups and 5 online translations a day).

- Premium is unlocked with a free access code, or with a paid plan ($4.99 a month through Stripe, see `PAYMENTS-SETUP.md`). Paying needs an account.
- Codes are made with `scripts/make_codes.py` (kept outside this repo, together with the plain list of codes). Only salted SHA-256 hashes are published inside `app.html`.
- This is a client-side gate and can be bypassed by anyone who edits their own browser storage or reads `data.json`. Real enforcement needs accounts and a server.
- The Premium button for paying stays disabled until `PRO.pay` in `app.html` holds your Stripe Payment Link. `supabase/functions/stripe-webhook` switches Premium on and off for payers.
- Before many people pay, consider moving the 8 Premium lessons out of the public `data.json` into the database, so that only Premium accounts can load them.

