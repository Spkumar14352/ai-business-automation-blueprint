# Central ProdXStore checkout for the Blueprint

Payments for The AI Business Automation Blueprint now run only on the central ProdXStore checkout:
**https://pay.prodxstore.com/checkout/ai-business-automation-blueprint**

Every purchase button on this site links there. This site's own Razorpay checkout is retired: `/checkout`
redirects to the central page, the local order API refuses orders, and the old code runs only in the local
payment test suite (`LOCAL_CHECKOUT=yes`, which is ignored on Vercel). There is one active payment processor.

## Where the central checkout lives

| Part | Source | Runs on |
|---|---|---|
| Checkout page | `Spkumar14352/ProdxStore-Store` → `pay/blueprint.html`, `pay/vercel.json` | Vercel project `prodxstore-pay` (pay.prodxstore.com) |
| Order API, verification, delivery | `supabase/functions/pxs-checkout` | Supabase project `xjqbhktzhhivbpgnqwgm` |
| Razorpay webhook | `supabase/functions/pxs-razorpay-webhook` | same |
| Migration (additive) | `supabase/migrations/20261209_pxs_blueprint_test_env.sql` | same |

Product registered in `pxs_products`: product code `prodx-ai-business-automation-blueprint`, slug
`ai-business-automation-blueprint`, ₹499 (49900 paise, INR), hidden from the store, **live sales off**
(`sales_enabled = false`). The private ZIP stays in the `pxd-products` bucket and is referenced from
`pxs_product_files`, which only the server can read.

## Test vs live

- Test payments use separate Razorpay TEST keys, are stored with `payment_env = 'test'`, get `PXS-TEST-`
  order and invoice numbers, are hidden from HQ (admin.prodxstore.com) by database policy, and send
  `[TEST ORDER]` emails. A test webhook can't change a live order. Test payments are never imported.
- Only someone with the test access key can start a test payment:
  `https://pay.prodxstore.com/checkout/ai-business-automation-blueprint#test=<PXS_TEST_ACCESS_KEY>`
  (the part after `#` never reaches any server and is removed from the address bar).
- Live sales open only when the owner sets `sales_enabled = true` for this product. The site's buttons then
  read "Buy Now — ₹499" automatically.

Setup steps and the Razorpay webhook configuration are in the ProdxStore-Store change
(`docs/blueprint-integration/OWNER-SETUP.md`).
