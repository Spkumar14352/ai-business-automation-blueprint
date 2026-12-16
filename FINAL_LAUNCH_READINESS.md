# Final launch readiness: The AI Business Automation Blueprint v1.1

Checked: 16 December 2026 (IST). **Updated 17:45 IST for the India-only launch** (see "India-only update" below).
Live site: https://ai-business-automation.prodxstore.com
Checkout: https://pay.prodxstore.com/checkout/ai-business-automation-blueprint

## India-only update (16 Dec, evening)

| Item | Status |
|---|---|
| Launch market | India only: ₹499, server price 49900 paise INR, central Razorpay checkout. International checkout is off. |
| Region selector and USD wording | Removed from the header, mobile menu, pricing, FAQ, terms, privacy, refund and order-recovery pages (Blueprint PR #9). Other products are untouched. |
| Central checkout page | Its Terms and Refund links pointed to the unused `blueprint.prodxstore.com` domain (and `/refund`); now `ai-business-automation.prodxstore.com/terms` and `/refund-policy`. "Nine bonus resources" is now "10 bonus resources, including six Excel workbooks and ten n8n starter workflow templates". Deployed to pay.prodxstore.com (`dpl_95xz5nGgkx2LKnEFAsJX8tUY7VVz`), committed to ProdxStore-Store PR #3 (`92f8785`). Mega Vault checkout unchanged (still "Pay ₹399 securely"). |
| v1.1 ZIP | Uploaded by the owner as `…v1.1 (1).zip` (browser duplicate name); renamed in the Supabase dashboard to `ai-business-automation-blueprint/v1.1/ProdX_Digital_AI_Business_Automation_Blueprint_v1.1.zip`. Size 2,078,498 bytes matches the manifest. **SHA-256 is still to be confirmed from the first sandbox download.** |
| Delivery mapping | Switched to v1.1 at 11:58 UTC with the size-guarded update (section 7, step 2). The v1.0 file stays in the bucket for rollback. |
| "Not on sale yet" on the checkout | Expected and correct: `sales_enabled = false`. It changes only at activation (section 9). |
| Lost download links | The site now sends buyers to support email. The old recovery form couldn't see central-checkout orders, which clears blocker B8. |
| Supabase function secrets (names only) | Present: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` (live). **Missing:** `RAZORPAY_TEST_KEY_ID`, `RAZORPAY_TEST_KEY_SECRET`, `RAZORPAY_TEST_WEBHOOK_SECRET`, `PXS_TEST_ACCESS_KEY`, **`RESEND_API_KEY`**. Without Resend, no order emails are sent by the central checkout for any product; buyers see the link only on the confirmation page. |
| Supabase plan | The project's organisation is on the Free plan. Free projects can be paused after a period of inactivity, which would stop checkout. Check this before launch. |

Still open: B2 (sandbox purchase), B3 (email), B4 (policies), B5 (support email), B6 (GST), B7 (hosting plans: Vercel and Supabase). B1 (v1.1 file) is done pending the SHA check in the sandbox download. B8 is resolved.

## Decision: NO-GO for commercial launch

The website is ready. The purchase path is not yet proven, for three reasons:

1. **The v1.1 customer ZIP isn't in private storage.** The checkout would currently deliver v1.0.
2. **No real Razorpay sandbox purchase has been possible.** The Razorpay test keys and test access key aren't configured in Supabase.
3. **The policies are drafts.** Privacy, terms, refund and licence pages are all marked "Draft, not yet approved", and no support email is shown on the site.

Each of these needs an action from the owner; see section 7. Once they're done, the remaining checks take about an hour, and the launch is two switches (section 9).

---

## 1. Completed technical changes

| Area | Change | Status |
|---|---|---|
| SEO / social | Set `NEXT_PUBLIC_SITE_URL=https://ai-business-automation.prodxstore.com` for Production in Vercel | Live |
| SEO / social | Rebuilt production so the canonical link, Open Graph and Twitter images, sitemap and structured data use the real domain | Live (verified, section 4) |
| SEO / social | `siteUrl()` now falls back to Vercel's production domain or the deployment URL, never `localhost`, if the variable is ever missing (commit `4b9617f`) | In PR, tested |
| Launch gate | The site's own "live" check no longer requires the old local-checkout settings (Razorpay keys, email, ZIP path, download secret on Vercel). Payments and delivery now run on the central checkout. Owner approval, published, sales-enabled, policies, support email and content checks are unchanged. | In PR, tested |
| Indexing | Kept off: `robots.txt` blocks everything, plus the `noindex` meta tag and `X-Robots-Tag` header (`ALLOW_INDEXING=no`) | Live |
| Central checkout | The database update `20261209_pxs_blueprint_test_env` was already applied (all 7 new columns present); nothing re-applied | Verified |
| Central checkout | `pxs-checkout` v7 and `pxs-razorpay-webhook` v7 are identical to PR #3 head `bc97607` in ProdxStore-Store | Verified |
| Central checkout | Blueprint product record correct (see section 5) | Verified |

Nothing else was changed. The payment architecture, other products, live orders and the images are untouched.

## 2. Commits and deployments

| Item | Reference |
|---|---|
| Blueprint `main` before this work | `705371f` (PR #7: images v1.1 and asset registry) |
| This PR (branch `launch-readiness`) | `4b9617f` "Never emit localhost in deployed metadata", plus the launch-gate fix, this report and screenshots |
| Production deployment with the site URL set | `dpl_BQysYebp9fAABqYAPvr49V4wRM6C` (rebuild of `705371f`), aliased to ai-business-automation.prodxstore.com |
| Previous production deployment (rollback target) | `dpl_k64r4XyVE6iozh4ktQh8qHnzgffc` |
| Central checkout code | ProdxStore-Store PR #3, head `bc97607`: **still open**. Its code is already live on Supabase, so merging it only makes the repository match production. |
| Supabase functions | `pxs-checkout` v7, `pxs-razorpay-webhook` v7 (deployed 9 Dec) |

## 3. Screenshots (live site)

Taken on the live domain in Chrome, in `docs/launch/screenshots/`:

- Desktop: `live-desktop-01-hero.jpg`, `live-desktop-02-resources.jpg`, `live-desktop-03-free-sample.jpg`, `live-desktop-04-lightbox.jpg`
- Tablet (820 px, left) and phone (390 px, right), side by side: `live-tablet-mobile-01-hero.jpg` to `live-tablet-mobile-05-intro-cover.jpg`

Chrome's window couldn't be resized, so the tablet and phone views are the live site loaded in same-site frames at those widths.

### Website checks on the live site

| Check | Result |
|---|---|
| 11 marketing image slots | All render; 15/15 images load at desktop width, none broken |
| 3 actual interior previews | Load; the lightbox opens, steps 1 → 2 with the arrow key and closes with Escape; the full-size image loads |
| Free sample | `/samples/Free_Sample.pdf` returns 200, 154,980 bytes, SHA-256 `296d57d3…68b15`, matching Product_Manifest_v1.1 |
| Tablet and phone | No sideways scrolling at 820 px or 390 px; menu button and sticky buy bar shown; every image loads when scrolled into view |
| Navigation | All 8 section anchors resolve; all 16 internal links return 200 |
| Purchase buttons | All 5 "Checkout — ₹499" buttons go to `https://pay.prodxstore.com/checkout/ai-business-automation-blueprint`; `/checkout` redirects there too |
| Old local checkout | Can't run on any Vercel deployment (`localCheckoutEnabled()` needs `VERCEL_ENV` to be unset) |
| Console | No errors |
| Claims | No testimonials, reviews or ratings; no savings or income guarantee. The only "guarantee" wording is the disclaimer that results aren't guaranteed. The Blueprint's delivery email note points to the refund policy and makes no money-back promise. |
| Wording to review (owner) | The pricing section says "regional pricing for India and international customers", but international (USD) checkout is disabled. |

## 4. SEO verification (live, after the rebuild)

From `https://ai-business-automation.prodxstore.com/` (full head excerpt in `docs/launch/seo-live-head.txt`):

| Item | Live value |
|---|---|
| Canonical | `https://ai-business-automation.prodxstore.com` |
| `og:title` / `og:description` | "The AI Business Automation Blueprint" / product description |
| `og:image` | `https://ai-business-automation.prodxstore.com/opengraph-image?…`, which returns 200 `image/png` (1200×630, 48,847 bytes) |
| Twitter/X | `summary_large_image`, with the same title, description and absolute image |
| Sitemap | 9 URLs, all on `https://ai-business-automation.prodxstore.com` |
| Robots | `User-Agent: * / Disallow: /`, plus meta `noindex, nofollow, nocache` and header `X-Robots-Tag: noindex, nofollow` |
| Structured data | `Product`, with the canonical URL and ProdX Digital as the brand. It has no price ("offers") while sales are off. |
| Stray domains | `localhost`: 0; `vercel.app`: 0; old `blueprint.prodxstore.com`: 0 |

Social previews will work once the page is shared. Crawlers that respect `noindex` still read the Open Graph tags.

## 5. Payment test evidence

**No real Razorpay sandbox transaction has been made.** The live functions answer "Test payments are not configured", so test mode is off.

### Live checks against the deployed functions

These were run on 16 Dec from the checkout page in Chrome. None created an order or charge.

| Check | Expected | Live result |
|---|---|---|
| Test purchase without a key | refused | 503 "Test payments are not configured" (test secrets missing) |
| Test purchase with a wrong key | refused | 503 (same reason) |
| Live purchase of the Blueprint | refused while sales are off | 400 "This product is not on sale yet" |
| Forged payment confirmation (bad signature) | rejected | 400 "Payment could not be verified" |
| Unknown download link | rejected | 410 "This download link is not valid" |
| Malformed download link | rejected | 404 |
| Admin resend without login | refused | 403 |
| Internal delivery call without the service key | refused | 403 |
| Private file table read with the public key | refused | `permission denied for table pxs_product_files` |
| ZIP via a public storage URL | not reachable | 400 (bucket `pxd-products` is private) |
| Product record via the public API | correct | `slug ai-business-automation-blueprint, price_paise 49900, currency INR, is_active true, sales_enabled false` |

### Product record (database)

`product_code prodx-ai-business-automation-blueprint` · `slug ai-business-automation-blueprint` · `INR` · `49900` paise · active · `sales_enabled false` · `show_in_store false` · phone optional · download link 7 days / 5 downloads · download page `/blueprint/d/`.

Package revision: delivery currently maps to **v1.0** (see section 6).

Other products and orders are unchanged: 6 other products, 1 pending live order, and 6 live transactions (5 successful, 1 failed). No test rows exist.

### Mocked and local tests (not real sandbox transactions)

| Suite | What it covers | Result (16 Dec, this branch) |
|---|---|---|
| Blueprint payments suite (mock Razorpay server) | Signature check, verified payment → confirmation → email → ZIP download, failed and cancelled payments, duplicate webhooks, refunds revoking access, unauthorised downloads | 34 passed |
| Central checkout harness (ProdxStore-Store PR #3, `tests/blueprint-integration/`) | Test and live separation, idempotent webhooks, cross-product access, refund revocation, checks on amount, currency and order | 36/36 and 16/16 SQL checks (run on 9 Dec) |
| Blueprint storefront and assets | Pages, layout, images, sample | 115 passed, 11 asset tests passed |

These prove the logic only. A real sandbox run is still required (section 7, step 4).

## 6. Download and email delivery evidence

| Item | Finding |
|---|---|
| v1.0 ZIP | Present: `pxd-products/ai-business-automation-blueprint/v1.0/ProdX_Digital_AI_Business_Automation_Blueprint_v1.0.zip`, 2,030,792 bytes. Keep it as the rollback copy. |
| **v1.1 ZIP** | **Missing.** `ai-business-automation-blueprint/v1.1/ProdX_Digital_AI_Business_Automation_Blueprint_v1.1.zip` isn't in the bucket. Expected from the manifest: 2,078,498 bytes, SHA-256 `4658487e592c6e85e8cec062dc6c0994b6c26e8937cb102b2837cddffa83c8b8`. |
| Delivery mapping | Still points to v1.0. It was **not** switched, because pointing it at a missing file would break downloads. |
| Email | Can't be confirmed: no Blueprint order has reached delivery, and the only existing order has no email status. `RESEND_API_KEY` must be present in Supabase, with the sender `orders@prodxstore.com` verified in Resend. |
| Exposure | ZIP not in GitHub or any `public/` folder (build check passes); bucket private; signed links last 60 seconds. |

## 7. Remaining manual steps (owner)

Steps 1 to 4 are required before launch. Steps 5 to 9 are decisions only the owner can make.

1. **Upload the v1.1 ZIP** to Supabase Storage → bucket `pxd-products` → `ai-business-automation-blueprint/v1.1/ProdX_Digital_AI_Business_Automation_Blueprint_v1.1.zip`. Check it first on your computer: `sha256sum` (Windows: `certutil -hashfile <file> SHA256`) must print `4658487e…83c8b8`.
2. **Switch delivery to v1.1.** This only happens if the file is there at exactly the manifest size; I can run it on request:
   ```sql
   update public.pxs_product_files f
   set object_path = 'ai-business-automation-blueprint/v1.1/ProdX_Digital_AI_Business_Automation_Blueprint_v1.1.zip', updated_at = now()
   where f.product_id = (select id from public.pxs_products where slug = 'ai-business-automation-blueprint')
     and exists (select 1 from storage.objects o
                 where o.bucket_id = 'pxd-products'
                   and o.name = 'ai-business-automation-blueprint/v1.1/ProdX_Digital_AI_Business_Automation_Blueprint_v1.1.zip'
                   and (o.metadata->>'size')::bigint = 2078498)
   returning object_path;
   ```
   Rollback: the same statement with the `v1.0/…v1.0.zip` path (no file check needed).
3. **Add the test-payment settings.** In Supabase → Edge Functions → Secrets, add:
   - `RAZORPAY_TEST_KEY_ID` (starts with `rzp_test_`)
   - `RAZORPAY_TEST_KEY_SECRET`
   - `RAZORPAY_TEST_WEBHOOK_SECRET`
   - `PXS_TEST_ACCESS_KEY` (any random string, at least 24 characters)
   - `RESEND_API_KEY`, if it isn't there already

   Then, in Razorpay **Test Mode** → Webhooks, add `https://xjqbhktzhhivbpgnqwgm.supabase.co/functions/v1/pxs-razorpay-webhook` with the same webhook secret, for the events `payment.captured`, `payment.failed` and `refund.processed`. Never paste these values in chat.
4. **Make a real sandbox purchase.** Open `https://pay.prodxstore.com/checkout/ai-business-automation-blueprint#test=<your access key>` and pay ₹499 with a Razorpay test card or UPI. Then tell me, and I'll verify all 11 points from the database, logs and download:
   - order for 49900 INR, payment captured, signature verified, `payment_env = test` with a `PXS-TEST-` order number
   - confirmation page, email, download grant
   - the downloaded ZIP's SHA-256 against `4658487e…`

   Then repeat with a failing test card and a closed payment window, resend one webhook from the Razorpay dashboard (a duplicate), and refund the test payment (the download link must then return 410).
5. **Approve the policies.** Privacy, terms, refund and licence are drafts. Once approved, set `policies.approved` in `src/config/site.ts`, and fill in `refundDraft` and the summaries with your decisions.
6. **Order recovery.** The terms send buyers to `/order-recovery`, but that page only searches this site's old local orders, not central checkout orders. Decide whether that wording should point to the support email instead, which the central system already handles: HQ can resend links.
7. **Support email.** Set `NEXT_PUBLIC_SUPPORT_EMAIL` in Vercel; it's required by the site's launch check. The checkout and emails use `prodxstoresupport@gmail.com`.
8. **Invoices and tax.** The checkout issues `PXS-INV-` invoice numbers. The Blueprint has no GST note (`gst_note` is empty) and the page doesn't say whether the price includes tax. Decide the GST position with your accountant before launch.
9. **Hosting plan.** Vercel's Hobby plan is for non-commercial use only. Check that the team "prasannaskvd-7818's projects" is on Pro (or move the project to one) before selling.

Optional clean-up: the Blueprint Vercel project still holds old settings from the retired local checkout (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `DOWNLOAD_TOKEN_SECRET`, `PRODUCT_ZIP_PATH`, `SUPABASE_PRODUCT_BUCKET`). The site no longer uses them for payments, and removing them reduces risk. Also merge ProdxStore-Store PR #3, and this PR.

## 8. Release blockers

| # | Blocker | Who |
|---|---|---|
| B1 | ~~v1.1 ZIP not uploaded~~ Uploaded, renamed and mapped (16 Dec); SHA-256 to be confirmed in the sandbox download | Done; verify in step 4 |
| B2 | No real sandbox transaction: test secrets and test webhook missing | Owner (step 3), then a joint test (step 4) |
| B3 | Customer email not proven | Owner confirms `RESEND_API_KEY` and the sender domain; proven in step 4 |
| B4 | Privacy, terms, refund and licence not approved | Owner / legal |
| B5 | Support email not shown on the site | Owner (step 7) |
| B6 | GST / invoice position undecided | Owner / accountant |
| B7 | Commercial hosting plan unconfirmed | Owner |
| B8 | ~~Order-recovery wording points to a page that can't find central orders~~ Now points to support email (PR #9) | Done |

Not blockers: Razorpay live mode is already working for the other ProdXStore products (live captured payments are recorded), and the Blueprint's live purchase path is correctly held closed by `sales_enabled = false`.

## 9. Commercial activation and rollback

Only after B1 to B8 are cleared, with explicit owner approval.

**Activate (in this order):**

1. Confirm delivery points to v1.1 and the sandbox evidence is complete.
2. In the Blueprint repo:
   - set `release.published = true` and `release.salesEnabled = true` (`src/config/product.ts`)
   - set `policies.approved` (`src/config/site.ts`)
   - merge; Vercel deploys production
3. In Vercel (Production):
   - set `LAUNCH_OWNER_APPROVED=yes` and `LAUNCH_MODE=live`
   - when you want search engines, also set `ALLOW_INDEXING=yes`
   - redeploy

   Check `/admin` diagnostics: every launch check should be green.
4. Open the central checkout:
   ```sql
   update public.pxs_products set sales_enabled = true
   where slug = 'ai-business-automation-blueprint' and price_paise = 49900 and currency = 'INR'
   returning slug, sales_enabled;
   ```
   (Optionally set `show_in_store = true` to list it on prodxstore.com.)
5. Make one real ₹499 purchase. Check the order, email, download and ZIP checksum, then refund it if you wish.

**Rollback (any order; each step is independent and immediate):**

- Stop sales right away (takes effect at once): `update public.pxs_products set sales_enabled = false where slug = 'ai-business-automation-blueprint';` The central checkout refuses new orders at once, and the site's buttons show "Not on sale yet" from the next page load (the site rechecks on every load).
- Hide from search: set `ALLOW_INDEXING=no` (and `LAUNCH_MODE=prelaunch`) in Vercel, then redeploy.
- Site rollback: in Vercel, promote the previous production deployment (e.g. `dpl_BQysYebp9fAABqYAPvr49V4wRM6C`).
- Delivery rollback to v1.0: run the step 2 statement with the v1.0 path. Existing download links then serve v1.0.
- Paid orders and invoices are never deleted by any of these steps.

## 10. Final decision

**NO-GO** until blockers B1 to B8 are cleared.

The website, SEO and the code side of the checkout are ready. What's missing is the v1.1 file, a real sandbox purchase, and the owner's legal, tax, support and hosting decisions.
