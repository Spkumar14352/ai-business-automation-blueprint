# Checkout and visuals fix: verification (9 Dec 2026)

## What was run here
| Check | Result | File |
|---|---|---|
| TypeScript, ESLint, production build | pass | `typecheck.txt`, `eslint.txt`, `build.txt` |
| No paid files in public/ or git | pass | `check-private.txt` |
| Storefront Playwright, desktop + Pixel 7 (no keys: checkout closed) | 95 passed, 19 skipped by design | `playwright.txt` |
| Payment and delivery Playwright (test keys + `CHECKOUT_TEST_MODE=yes`) | 34 passed, 1 skipped by design | `payments.txt` |

**These are mock integration tests.** They use the production build, fake `rzp_test_` keys, a local Razorpay
API mock and a stand-in for `checkout.js` that returns correctly signed responses. **No real Razorpay sandbox
transaction has been made**: that needs the owner's test keys on the preview (docs/OWNER-SETUP.md §8).

Covered by the payment suite: purchase buttons in the header, hero, pricing, final CTA (desktop) and the hero and
sticky bar (mobile) read "Test Checkout — ₹499" with the no-real-money note and go to `/checkout?region=in`;
a full purchase starting from the landing page; server-created INR 499 order (client amount ignored);
success → emails → ZIP download; failed and cancelled payments; late capture after cancel; forged/invalid
signature rejected; duplicate webhook processed once; duplicate captures flagged; unauthorized, forged and expired
downloads rejected; download limit; recovery; refunds; admin diagnostics behind login with no secret values in
the HTML.

## Product visuals
The owner's files were not supplied, so the committed site still shows the labelled placeholders
(`src/config/assets.json` is empty). The import path was verified in a throwaway copy with files clearly
marked **TEST FIXTURE** (never committed): hero image rendered, 14 chapter titles, 9 bonus cards, gallery tabs
with only filled categories, lightbox open + zoom, sample PDF served, no overflow at 390px.

## Screenshots (`docs/screenshots/fix/`)
Local production build with test keys (mock gateway): `landing-test-checkout-desktop.png`,
`landing-test-checkout-mobile.png`, `sticky-test-checkout-mobile.png`, `admin-diagnostics-desktop.png`.

Real Vercel preview (`ai-business-automation-blueprint-96eirnlf7.vercel.app`, commit 2e5aa54), no keys set yet:
`vercel-preview-desktop-no-keys.jpg`. `/api/checkout/config` returns `closed / not_configured` and `/admin` is 404
(no admin login set), both as designed until the owner adds the variables in docs/OWNER-SETUP.md.
