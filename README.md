# The AI Business Automation Blueprint — dedicated sales site

Single-product sales website for **The AI Business Automation Blueprint** (Edition 1.0), published by ProdX Digital.
Repository: `Spkumar14352/ai-business-automation-blueprint` · Vercel project: `ai-business-automation-blueprint`
Proposed domain (not yet connected): https://blueprint.prodxstore.com

`prodxstore.com` and the `Spkumar14352/prodxstore-storefront` repository are reserved for the future
multi-product storefront. All commits and PRs for this ebook belong in this repository only.

**Status: pre-launch.** Razorpay checkout, verified webhooks, private delivery and emails are built and tested in
TEST mode. `release.salesEnabled` and `release.published` are `false`; no live payments. See `docs/MIGRATION.md`
and the history in `docs/history/`.

## Stack
Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Lucide icons ·
self-hosted fonts (Instrument Serif, Manrope, IBM Plex Mono via Fontsource) · Playwright tests.
Supabase (orders, private product bucket) is used once its env vars are set; without them the site runs read-only.

## Run locally
```bash
npm install
cp .env.example .env.local   # optional; defaults work for Phase 1
npm run dev                  # http://localhost:3000
```
Production build: `npm run build && npm start`.

## Checks
```bash
npm run typecheck
npm run lint
npm run build
npx playwright install chromium   # once (or set CHROME_PATH to a local Chrome)
npm run test:e2e                  # starts `next start` on :3100, desktop + mobile projects
npm run test:payments             # payment + delivery flow on :3200 with a local Razorpay API mock (no network)
npm run check:private             # fails if a paid ZIP is in public/ or git
```

## Where to edit content
| What | File |
| --- | --- |
| Product name, counts (with `approved` flags), chapters, preview assets, sample PDF | `src/config/product.ts` |
| Prices and payment provider per region | `src/config/pricing.ts` + env |
| Brand, author, support, social links, policy approvals, refund draft values | `src/config/site.ts` |
| FAQ answers | `src/config/faq.ts` |
| Verified testimonials (hidden while empty) | `src/data/testimonials.ts` |
| Launch mode and readiness checks | `src/lib/launch.ts` + env |

Unapproved counts are shown as “planned” in pre-launch and hidden in live mode.
Chapter titles show a “to be confirmed” placeholder until real titles are entered.

## Deploying (Vercel preview)
1. Vercel project **`ai-business-automation-blueprint`**, connected to this repository (production branch `main`).
   It is separate from the reserved `prodxstore-storefront` project and from `prodxstore-pay`.
2. Set env vars from `.env.example` for Preview. For test checkout on a preview: `rzp_test_` keys and
   `CHECKOUT_TEST_MODE=yes`. Leave `ALLOW_INDEXING=no`, `LAUNCH_MODE=prelaunch`.
3. Preview deployments send `X-Robots-Tag: noindex` and `robots.txt` disallows everything.
4. Subdomain `blueprint.prodxstore.com` is **proposed, not connected**. Steps when the owner approves (docs/MIGRATION.md §4):
   add the domain to this Vercel project, then add the CNAME record Vercel shows at the DNS host for `prodxstore.com`.
   Do not touch the apex `prodxstore.com`, `creatorfloai.prodxstore.com` or `pay.prodxstore.com` records.

## Security notes
- No secrets in the client. Only `NEXT_PUBLIC_*` values reach the browser.
- `/admin` returns 404 unless `ADMIN_USER`/`ADMIN_PASSWORD` are set (see `src/proxy.ts`).
- Paid files live only in a private Supabase bucket; downloads use expiring, hashed tokens and 60-second signed URLs.
- Live Razorpay keys are refused unless production + `release.salesEnabled` + `release.published` + live launch mode.
- Database schema: `supabase/migrations/` (apply to a new Supabase project for this storefront).
