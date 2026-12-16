> **Superseded (9 Dec 2026).** Payments moved to the central ProdXStore checkout. See `docs/CENTRAL-CHECKOUT.md`.
> The Razorpay, webhook and download steps below no longer apply to this site. The product-files steps (§1) still do.

# Owner setup: test checkout on the Vercel preview

Everything in the code is done. These are the remaining owner actions, in order. Never paste a secret into
chat, an issue, a commit or a `NEXT_PUBLIC_` variable. Enter secrets only in the Vercel, Supabase, Razorpay
and Resend dashboards.

Vercel project: **ai-business-automation-blueprint** (team *prasannaskvd-7818's projects*).
Stable preview URL for test checkout (branch alias of `migrate-single-product-site`):
`https://ai-business-automation-b-git-2d0ca2-prasannaskvd-7818s-projects.vercel.app`

> Individual marketing images: see docs/ASSET-PLACEMENT.md for the folder-based slots (no import step needed).

## 1. Product files (needed for the visuals)

Put these in one folder on your computer and send them, or run the importer yourself:

| File | Used for |
|---|---|
| `Ebook_Cover_High_Resolution.png` | cover (`public/product/cover.webp`) |
| `Product_Cover_Mockup.png` | hero and bundle showcase (`public/product/mockup.webp`) |
| `Free_Sample.pdf` (7 pages) | free sample download (`public/samples/…-sample.pdf`) |
| `Interior_Preview_01_Chapter_Opening.png` | preview gallery, eBook pages |
| `Interior_Preview_02_Tool_Comparison.png` | preview gallery, eBook pages |
| `Interior_Preview_03_Workflow_Map.png` | preview gallery, Workflow maps |
| `Product_Manifest*.json` (e.g. `Product_Manifest_v1.1.json`) | 14 chapter titles with page numbers, 10 bonus resource descriptions and formats |
| *(optional)* `Interior_Preview_04_<Name>.png` … | more previews; names containing Workbook / Prompt / Agent go to those tabs |

```bash
npm run import:assets -- /path/to/folder   # resizes to WebP, copies the PDF, writes src/config/assets.json
npm run build && npm run test:e2e
```
The importer warns if there aren't 14 chapters, 10 bonuses or 7 sample pages. Paid files (ZIP, XLSX) are refused:
they belong only in private storage (step 3).

## 2. Database (Supabase)

1. Create a **new** Supabase project (don't reuse the older ProdXStore database). Region: Mumbai (ap-south-1).
2. Supabase dashboard → **SQL Editor** → New query → paste the whole file
   `supabase/migrations/20261209000000_pxd_storefront.sql` → **Run**. It is idempotent (safe to run twice).
   With the CLI instead: `supabase link --project-ref <ref>` then `supabase db push`.
3. Check: Table Editor shows `pxd_orders`, `pxd_payment_events`, `pxd_download_grants`, `pxd_download_events`,
   `pxd_interest_registrations`, `pxd_support_requests`; Storage shows a **private** bucket `pxd-products`.

## 3. Private product ZIP

Supabase → Storage → `pxd-products` → create folders `ai-business-automation-blueprint/v1.0/` and upload
`AI-Business-Automation-Blueprint-v1.0.zip`. Leave the bucket **private**. Don't add storage policies.

## 4. Razorpay (TEST mode)

1. Razorpay dashboard → switch to **Test Mode** → Account & Settings → API Keys → Generate Test Key.
2. Webhooks (still in Test Mode) → **Add New Webhook**:
   - **URL:** `https://ai-business-automation-b-git-2d0ca2-prasannaskvd-7818s-projects.vercel.app/api/webhooks/razorpay?x-vercel-protection-bypass=<YOUR_BYPASS_SECRET>`
     (see step 6 for the bypass secret; production later uses `https://blueprint.prodxstore.com/api/webhooks/razorpay` with no bypass)
   - **Secret:** a new random string (also goes into `RAZORPAY_WEBHOOK_SECRET`)
   - **Active events:** `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`
   - Alert email: yours.

## 5. Email (Resend)

Resend → Domains → add `blueprint.prodxstore.com` (or `prodxstore.com`) and add its DNS records → API Keys → create
a sending key. On previews, mail goes **only** to addresses in `EMAIL_TEST_ALLOWLIST`.

## 6. Vercel Deployment Protection (for webhooks)

Preview URLs are behind Vercel Authentication, so Razorpay's webhook would get a login page. Don't switch protection
off. Instead: Vercel → project → Settings → **Deployment Protection** → **Protection Bypass for Automation** →
Add secret. Use it **only** inside the Razorpay test webhook URL above. Don't share it or commit it. It lets requests
that carry it through; everyone else still needs a Vercel login. Revoke it after testing, or once the custom domain
(which is not protected) is live.

## 7. Environment variables (Vercel → Settings → Environment Variables)

Scope **Preview** only, unless noted. "Sensitive" means mark the variable as Sensitive in Vercel.

| Name | Value | Sensitive |
|---|---|---|
| `RAZORPAY_KEY_ID` | `rzp_test_…` from step 4 | no (public by design) |
| `RAZORPAY_KEY_SECRET` | test key secret from step 4 | **yes** |
| `RAZORPAY_WEBHOOK_SECRET` | webhook secret from step 4 | **yes** |
| `CHECKOUT_TEST_MODE` | `yes` (already set to `no`; change it last) | no |
| `SUPABASE_URL` | `https://<ref>.supabase.co` | no |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → service_role | **yes** |
| `SUPABASE_PRODUCT_BUCKET` | `pxd-products` | no |
| `PRODUCT_ZIP_PATH` | `ai-business-automation-blueprint/v1.0/AI-Business-Automation-Blueprint-v1.0.zip` | no |
| `DOWNLOAD_TOKEN_SECRET` | 48+ random characters (`openssl rand -base64 48`) | **yes** |
| `EMAIL_PROVIDER` | `resend` | no |
| `RESEND_API_KEY` | from step 5 | **yes** |
| `EMAIL_FROM` | `ProdX Digital <orders@blueprint.prodxstore.com>` (verified domain) | no |
| `EMAIL_TEST_ALLOWLIST` | your own address(es), comma-separated | no |
| `NEXT_PUBLIC_SITE_URL` | the preview URL above (Production later: `https://blueprint.prodxstore.com`) | no |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | public support address | no |
| `ADMIN_USER` / `ADMIN_PASSWORD` | admin login for `/admin` (password 12+ chars) | password **yes** |

Already set on the project (leave as is): `LAUNCH_MODE=prelaunch`, `LAUNCH_OWNER_APPROVED=no`, `ALLOW_INDEXING=no`,
`LAUNCH_LIST_ENABLED=no`. Don't set `STORE_DRIVER`, `STORAGE_DRIVER`, `RAZORPAY_API_BASE` or other test-only names: they
are refused on Vercel.

Then **redeploy** the preview (Deployments → latest preview → Redeploy) so the new values apply.

## 8. Check and run a sandbox purchase

1. Open `/admin` on the preview (your admin login). **Setup diagnostics** should show *Test checkout open*, database
   connected with migration tables, ZIP found, Razorpay *authenticated (test keys)*, email configured. Anything red or
   amber names exactly what's missing.
2. On the landing page the buttons read **Test Checkout — ₹499**. Buy with your allowlisted email and a Razorpay test
   card (Razorpay docs → Test card details), test UPI `success@razorpay`, or `failure@razorpay` for a failure.
3. Expect: success page → two `[TEST ORDER]` emails → download works. In Razorpay → Webhooks, deliveries show 200.
4. Also try: closing the payment window (cancelled page), a failed payment, and a refund from the Razorpay dashboard
   (access is revoked on a full refund).

## Live launch (later, only with your approval)

Everything in `docs/history/PHASE-2.md` §6, plus: live keys and a live webhook (to the custom domain) in the
**Production** environment only, `release.salesEnabled` and `release.published` set to `true` in a reviewed PR,
`LAUNCH_MODE=live`, `LAUNCH_OWNER_APPROVED=yes`. The buttons then read **Buy Now — ₹499**. `/admin` lists every
remaining blocker.
