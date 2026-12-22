# aineandco.com, coming soon

A single page for AÏNE while the full website is finished: the wordmark, Debel photographed, and a sign-up for news of when commissions open. Sign-ups go to the Waiting list in the AÏNE back office.

## Going live (once)

### 1. The waiting list in Supabase

In Supabase, open **SQL Editor**, paste the whole of `backoffice/supabase/migrations/0002_waitlist.sql` from the `aine` repository, and run it. Then run **Advisors, Security Advisor**: it will mention that `join_waitlist` can be called without signing in. That is intended; it can only add an email.

### 2. Pages

In this repository, open **Settings, Pages**:

- **Source:** GitHub Actions.
- **Custom domain:** `aineandco.com`, then **Save**.
- **Enforce HTTPS:** tick it once the check goes green (the certificate can take up to an hour).

### 3. Namecheap

In Namecheap, open **Domain List**, **Manage** next to `aineandco.com`, then **Advanced DNS**.

First remove Namecheap's parking records if they are there: the **URL Redirect Record** for `@` and the **CNAME** for `www` pointing to `parkingpage.namecheap.com`.

Then add:

| Type | Host | Value |
|---|---|---|
| A Record | `@` | `185.199.108.153` |
| A Record | `@` | `185.199.109.153` |
| A Record | `@` | `185.199.110.153` |
| A Record | `@` | `185.199.111.153` |
| CNAME Record | `www` | `mazformers.github.io.` |

Leave TTL on Automatic. GitHub sends `www.aineandco.com` on to `aineandco.com` by itself.

Leave every other record alone: `office` (the back office), `send.mail`, `resend._domainkey.mail` and `_dmarc` (sign-in emails), and the `_github-pages-challenge` record (domain verification).

Changes usually show within an hour; Namecheap allows up to 48.

## Changing things

- **Photos:** put new originals in, update the list at the top of `tools/photos.py`, run `python3 tools/photos.py`, then `node --test 'tests/*.test.mjs'`.
- **Words:** edit `site/index.html`. The tests check the agreed lines, so update `tests/page.test.mjs` with them.
- Every push to `main` runs the tests and publishes.

Fonts are Cormorant and Cormorant Garamond under the SIL Open Font License (`site/fonts/OFL.txt`).
