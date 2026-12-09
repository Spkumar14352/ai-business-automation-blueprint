# Central checkout integration: verification (9 Dec 2026)

**All of this is local or mock testing. No real Razorpay sandbox transaction has been made yet.** The
central checkout changes have not been applied to the live Supabase project or pay.prodxstore.com (owner
approval pending); see docs/CENTRAL-CHECKOUT.md.

| Check | Result | Kind |
|---|---|---|
| Blueprint site typecheck, lint, build, private-files check | pass | local |
| Blueprint storefront Playwright (buttons → central checkout, /checkout redirect, desktop + mobile) | 93 passed | local |
| Retired local checkout suite (LOCAL_CHECKOUT=yes only) | 34 passed | mock Razorpay |
| Central migration on a local Postgres copy of the pxs_* schema | 16/16 | local DB |
| pxs-checkout + pxs-razorpay-webhook (real function code, local DB, mocked Razorpay/Storage/Resend) | 36/36 | mock |
| pay/blueprint.html rendered, desktop + mobile, mocked backend | 5/5 | mock |

Screenshots: `docs/screenshots/central/`.
