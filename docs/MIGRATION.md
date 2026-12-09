# Migration to a dedicated single-product repository

Date: 9 Dec 2026. Source: `Spkumar14352/prodxstore-storefront`, branch `phase-2-product-and-sales` at `85fed90`
(PR #5 closed unmerged; branch preserved, old repository not modified). Target: this repository.

## 1. What was carried over unchanged

- Design system and all landing components (`src/components/**`, `src/app/globals.css`, self-hosted fonts).
- Razorpay TEST-mode checkout: server-side orders, server-set ₹499, signature verification, verified and
  idempotent webhooks, failure/cancel/late-capture handling, duplicate protection, refunds (`src/lib/payments`,
  `src/app/api/checkout/**`, `src/app/api/webhooks/razorpay`).
- Secure delivery: private bucket, hashed expiring tokens, atomic claims, 60-second signed URLs, order recovery
  (`src/lib/delivery.ts`, `src/lib/storage.ts`, `src/app/api/download/**`, `src/app/api/order-recovery`).
- Supabase migration `supabase/migrations/20261209000000_pxd_storefront.sql` and SQL verification scripts.
- Transactional emails, admin panel, launch-mode gating, legal drafts, all Playwright suites, CI workflow,
  `npm run check:private`.
- Phase history moved to `docs/history/`. Old evidence reports and screenshots stay in the old repository.

## 2. What changed for the single-product site

| Area | Change |
|---|---|
| Catalogue | `/products` removed → 308 to `/`. `/products/ai-business-automation-blueprint` → 308 to `/details` (spec page). |
| Branding | Wordmark "Automation**Blueprint**" (shortens to "Blueprint" below 360px), OG image, `brand.siteName`, page titles `… | AI Business Automation Blueprint`, admin realm. Footer no longer says "ProdXStore is the official store". |
| Structured data | Product JSON-LD `url` is the site root. |
| Sitemap | `/`, `/details` and the content/policy pages. |
| Config | `package.json` name, `.env.example` site URL and sender example for `blueprint.prodxstore.com`, README. |
| Tests | Route list updated; new checks for the 308 redirects and for no catalogue links. |

Release flags are unchanged: `release.published = false`, `release.salesEnabled = false`. No live keys anywhere.

## 3. Product assets: still outstanding

`Product_Manifest.json`, the cover, mockup, 7-page sample PDF and preview images were **not available** to this
session (not attached, not in the old repository, not found in Google Drive). The site therefore keeps the
approved Edition 1.0 counts and the labelled placeholders from Phase 2. When the files are supplied:

| File | Destination | Then set |
|---|---|---|
| Product_Manifest.json | `content/Product_Manifest.json` (public metadata only) | chapter titles, bonus list, preview list in `src/config/product.ts` |
| Sample PDF (free) | `public/samples/ai-business-automation-blueprint-sample.pdf` | `product.sample.file` |
| Cover / mockup | `public/product/…` | `product.coverImage`, `product.bundleImage` |
| Interior previews | `public/product/previews/…` | `previewTabs[].assets` |
| Paid ZIP | **Never in git.** Private Supabase bucket `pxd-products` at `PRODUCT_ZIP_PATH` | — |

## 4. Deployment

- Vercel team `prasannaskvd-7818's projects`, project **`ai-business-automation-blueprint`**
  (`prj_VsR5CUX4bfO69SyqbxMkOcy9Dbdw`), separate from `prodxstore-storefront`, `prodxstore-pay` and the others.
- Preview: deployed from this repository's migration branch. Vercel Authentication protects preview URLs.
- Env vars on the project (Preview): `LAUNCH_MODE=prelaunch`, `ALLOW_INDEXING=no`, `CHECKOUT_TEST_MODE=no`.
  Test checkout on the preview additionally needs the owner's `rzp_test_` keys and Supabase/Resend values
  (names in `.env.example`); then set `CHECKOUT_TEST_MODE=yes` for Preview only.

### Proposed subdomain `blueprint.prodxstore.com` (prepared, not connected)
1. Owner approves.
2. Vercel → project `ai-business-automation-blueprint` → Domains → add `blueprint.prodxstore.com`.
3. At the DNS host for `prodxstore.com`, add the record Vercel shows (normally `CNAME blueprint → cname.vercel-dns.com`).
   Leave the apex, `creatorfloai` and `pay` records untouched.
4. Set `NEXT_PUBLIC_SITE_URL=https://blueprint.prodxstore.com` for Production.
5. `ALLOW_INDEXING=yes` only at public launch, after all release gates in `docs/history/PHASE-2.md` §6 pass.

No domain was added, no DNS changed and nothing was purchased during this migration.

## 5. Verification (this environment, 9 Dec 2026)

| Check | Result | Evidence |
|---|---|---|
| TypeScript | pass | `docs/reports/migration/typecheck.txt` |
| ESLint | pass | `eslint.txt` |
| Production build | pass | `build.txt` |
| Storefront Playwright (desktop + Pixel 7) | 95 passed, 19 skipped by design | `playwright.txt` |
| Payment and delivery Playwright (Razorpay API mock) | 29 passed | `payments.txt` |
| No paid files public or in git | pass | `check-private.txt` |

## 6. Follow-up: checkout buttons, diagnostics, asset pipeline

See `docs/OWNER-SETUP.md` (remaining owner steps) and `docs/reports/fix/README.md` (verification).
