# Phase 2: product integration and sales system

Status: submitted for owner review. Branch `phase-2-product-and-sales`, based on `main` at `2f8100a`.
**`release.salesEnabled = false` and `release.published = false`** (`src/config/product.ts`). Live payments are not
activated, nothing is published, no domain or DNS was changed, and no paid service was bought.

## 1. Product integration (Task 1)

Applied from the owner's brief (9 Dec 2026), marked approved:

| Item | Value |
|---|---|
| Title / subtitle | The AI Business Automation Blueprint · Automate Your Business. Build Your AI Workforce. Work Smarter. |
| Publisher / edition | ProdX Digital · Edition 1.0 (`product.version = "1.0"`) |
| Price | INR 499, server-controlled (`src/config/pricing.ts`) |
| eBook | 87 pages, 14 chapters |
| Contents | 50 prompts · 10 agent configuration templates · 20 workflow specifications · 9 bonus resources incl. 6 Excel workbooks |
| Free sample | 7 pages (`product.sample.pages = 7`) |

"Planned" labels disappear automatically because every displayed count is now approved. The unconfirmed
"Worked examples (5)" and "Audit checklists and implementation planner" items were **removed**; a "Bonus
resources (9)" item replaces them until the manifest lists the bonuses.

**Not integrated, because the files never reached the session:** `Product_Manifest.json`, the eBook cover, the product
mockup, the 7-page sample PDF and the three interior preview images. The site therefore keeps:
- the chapter grid with "Table of contents pending approval" (`chapters[].title` stays `null`),
- the CSS bundle mockup labelled "Illustrative mockup" (`product.coverImage` / `product.bundleImage` stay `null`),
- "Sample PDF in final review" (`product.sample.file` stays `null`),
- the compact "Previews are in final review" panel (`previewTabs[].assets` stay empty).

Where to put them: sample PDF → `public/samples/ai-business-automation-blueprint-sample.pdf` (public, free);
cover/mockup/previews → `public/product/…`, then set the paths in `src/config/product.ts`. Each is also a
launch readiness check in `/admin`.

## 2. Checkout and digital delivery (Task 2)

| Requirement | Implementation |
|---|---|
| Razorpay test mode | `rzp_test_` keys + `CHECKOUT_TEST_MODE=yes` on a non-production deployment (`src/lib/payments/availability.ts`). Live keys are refused unless production + `salesEnabled` + `published` + live launch mode. |
| Server-side order creation | `POST /api/checkout` → `startCheckout()` creates our order, then the Razorpay order via REST (`src/lib/payments/razorpay.ts`). |
| Server-controlled ₹499 | Amount comes from `regions.in` only; any client amount is ignored (tested). Razorpay's returned amount is checked. |
| Signature verification | `POST /api/checkout/verify`: HMAC-SHA256(`order_id|payment_id`) against **our stored** order id, then the payment is fetched from Razorpay; only `captured` fulfils. |
| Webhooks + idempotency | `POST /api/webhooks/razorpay`: raw-body HMAC, event id stored once (`pxd_payment_events`), steps idempotent, status-guarded transition into `paid`. |
| Order records | `pxd_orders` with statuses created / authorized / paid / failed / cancelled / refunded / partially_refunded / amount_mismatch / duplicate; test and live orders separated (`test_mode`). `/admin` shows recent orders and flags. |
| Private ZIP storage | Private Supabase bucket `pxd-products`, path from `PRODUCT_ZIP_PATH`. Nothing in `/public` or git (`npm run check:private` in CI). |
| Authorized, expiring download | Random 256-bit token (only its peppered hash stored), sent as `/download#token=…` (fragment, never logged); atomic claim (`pxd_claim_download`); default 7 days / 5 downloads; 60-second signed file URL. |
| Confirmation + delivery email | Two transactional emails on the transition to paid (Resend adapter). Test orders are tagged `[TEST ORDER]`; non-production sends only to `EMAIL_TEST_ALLOWLIST`. |
| Failed / cancelled | Checkout `payment.failed` and `ondismiss` → `/payment/failed?reason=…`; webhooks also mark failures. A later capture on the same Razorpay order still completes it. |
| Duplicate protection | Second checkout for a paid email is refused; unpaid orders are reused for 30 min; a partial unique index allows one paid order per buyer; extra captures are recorded as `duplicate_payment_ids` / status `duplicate` for refund, never re-delivered. |
| Refunds | `refund.processed`: full refund → `refunded`, grant revoked, refund email; partial → `partially_refunded`, access kept. Refunds of flagged duplicates don't touch access. |
| Order recovery | `POST /api/order-recovery` rotates the token (old link dies), keeps the download count, max 3 recoveries, same response for unknown emails. |

The old `docs/phase4-drafts/` were superseded and removed. The migration is `supabase/migrations/20261209000000_pxd_storefront.sql`.

## 3. Legal and support (Task 3)

No owner-approved policy text or support contact was supplied, so all four policies stay **Draft, not yet approved**
(`policies.approved.* = false`) and the support email stays unset. The drafts were updated to describe what the
code now does (Razorpay/Gumroad/Supabase/Vercel/email processors as "built to use", download logging, link expiry and
limits, server-set prices, duplicate-charge handling). Unresolved items still render as visible "[to be confirmed]"
markers. Checkout requires ticking agreement to the Terms, Refund Policy and Licence.

## 4. Verification (Task 4) — run in this environment on 9 Dec 2026

| Check | Result | Evidence |
|---|---|---|
| TypeScript | pass | `docs/reports/phase-2/typecheck.txt` |
| ESLint | pass | `eslint.txt` |
| Production build | pass, 0 warnings | `build.txt` |
| Storefront Playwright (desktop + Pixel 7) | 93 passed, 19 skipped by design | `playwright.txt`, `playwright.json` |
| Payment and delivery Playwright | 29 passed | `payments.txt`, `payments.json` |
| SQL migration on PostgreSQL 16 | applied; claim/expiry/limit/refund/revoke, unique indexes, RLS and grants verified | `sql.txt` |
| No paid files public | pass | `check-private.txt` |

Payment tests cover: test-mode config, server price, terms required, full browser purchase → confirmation → two emails
→ ZIP download (byte size matches), second purchase refused, duplicate webhook processed once, second captured payment
flagged, parallel duplicate order flagged and refund isolated, failed payment, cancelled payment, late capture after
cancel, failed webhook, forged signature, authorized-not-captured, cross-order replay, bad webhook signature, amount
mismatch, status needs the checkout token, unauthorized/forged/expired downloads, expired grant UI, recovery rotates the
link, download limit, full refund revokes access, partial refund keeps access, no ZIP in `/public`.

**How they ran:** against the real production build, with fake `rzp_test_` keys, a local Razorpay API mock
(`tests/mocks/razorpay-mock.mjs`), a stand-in for `checkout.js` that produces correctly signed responses, the local
file store, local private storage and an email outbox. **Not yet tested against the real services:** Razorpay's test
environment, the real `checkout.js` modal, Supabase PostgREST/Storage and Resend — this environment can't reach them
and no test keys were supplied. That end-to-end run on a preview is an owner action below.

Screenshots: `docs/screenshots/phase-2/` (product page desktop/mobile, test-mode checkout desktop/mobile, payment
confirmed, download ready, invalid link, cancelled) and the rendered order/download emails (token redacted).

## 5. Environment variables (names only)

Required for test checkout on a preview: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`,
`CHECKOUT_TEST_MODE=yes`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_PRODUCT_BUCKET`, `PRODUCT_ZIP_PATH`,
`DOWNLOAD_TOKEN_SECRET`, `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TEST_ALLOWLIST`,
`NEXT_PUBLIC_SITE_URL`.
Optional: `DOWNLOAD_GRANT_DAYS`, `DOWNLOAD_GRANT_LIMIT`, `DOWNLOAD_MAX_RECOVERIES`, `NEXT_PUBLIC_SUPPORT_EMAIL`,
`ADMIN_USER`, `ADMIN_PASSWORD`, `GUMROAD_PRODUCT_URL`.
Test-only (refused on Vercel): `STORE_DRIVER`, `STORE_FILE`, `STORAGE_DRIVER`, `PRIVATE_FILES_DIR`, `EMAIL_OUTBOX_FILE`,
`RAZORPAY_API_BASE`, `RATE_LIMIT_DISABLED`.
`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY` and
`DOWNLOAD_TOKEN_SECRET` are server-only; none is `NEXT_PUBLIC_`, and no response returns them (tested).

## 6. Release gates (all must be accepted before `salesEnabled` / `published` flip)

- [ ] Manifest, cover, mockup, sample PDF and preview images integrated and reviewed
- [ ] Owner-approved privacy, terms, refund and licence text; support email
- [ ] New Supabase project, migration applied, private bucket holds the final ZIP
- [ ] Resend (or chosen provider) domain verified, `EMAIL_FROM` set
- [ ] Razorpay TEST end-to-end on the preview: success, failure, cancel, webhook retries, refund, recovery
- [ ] Live Razorpay keys + live webhook, only in Production env
- [ ] Owner sets `release.salesEnabled` and `release.published` to `true` in a reviewed PR, and `LAUNCH_MODE=live`,
      `LAUNCH_OWNER_APPROVED=yes`
