# Phase 1.1: targeted design refinement

Status: submitted for owner review. Branch `phase-1.1-refinement`, based on `main` at `9d12f67`.
Phase 2 has not started and needs the owner's explicit approval.

Nothing in this phase enables sales, checkout, payments, delivery, a production database,
a Vercel deployment or any DNS change. prodxstore.com, creatorfloai.prodxstore.com and
pay.prodxstore.com were not touched.

## 1. What changed

### Mobile hero
- Below 640px the hero uses the shorter headline "Build a smarter business with AI." and the
  shorter copy "Practical AI workflows, reusable prompts and editable business resources for
  entrepreneurs and small businesses." (`product.mobileHeadline`, `product.mobileSummary`).
- The planned price line (₹499 / $9.99, "not on sale yet") sits directly under the CTAs, and the
  bundle visual follows immediately. Bundle top at 390px moved from 1,050px to 512px.
- The header shows a compact price pill on mobile that links to `#pricing`.
- The desktop hero keeps its original headline, copy and composition.

### Shorter mobile page
- Section padding is 3.25rem on mobile (desktop unchanged).
- Bento, audit, before/after, how-it-works, audience, about and FAQ use tighter mobile spacing.
- Use cases scroll horizontally on mobile (keyboard-focusable list).
- The chapter list starts collapsed. While chapter titles are unapproved it shows 14 numbered
  chips and one note, instead of 14 repeated "title coming soon" rows.
- Pricing notes move below the card on mobile; the price is reachable from the header pill,
  the hero CTA and the nav menu.
- Result: the mobile page is 31–33% shorter (see section 3).

### Bundle cover separation
- The cover now has a soft lime glow behind it, a lighter border, a lime ring and shadow,
  a diagonal highlight and a top hairline, so it separates from the dark background.
- The "Illustrative mockup · not actual product screenshots" disclosure is kept.
- Images are replaceable through config: `product.coverImage` (portrait, about 2:3) replaces the
  CSS cover, and `product.bundleImage` replaces the whole bundle composition.

### Placeholders
- No chapter titles, sample PDF content or screenshots were invented.
- Counts stay marked "planned" (`approved: false` in `src/config/product.ts`).
- The book preview shows one compact "Previews are in final review" panel instead of a
  repeated coming-soon message per tab. The sample PDF button appears only when a file exists.

### CTA integrity
- The launch list is closed unless `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and
  `LAUNCH_LIST_ENABLED=yes` are all set. It is closed in this build.
- When closed, the form is replaced by a clear status message ("Launch-list sign-up opens
  soon"), the primary CTA becomes "See planned pricing", and `/api/interest` returns
  503 `not_configured`. Nothing pretends a registration succeeded.
- The support page says the contact form isn't connected yet.
- `docs/LAUNCH-LIST.md` documents the database (separate Supabase project), table, environment
  variables, email and privacy steps needed to switch it on. No database was connected.

### Fonts
- Fonts are now self-hosted from `public/fonts` (latin and latin-ext subsets, which include ₹)
  and the two hero fonts are preloaded.

### Phase 4 requirement recorded
`src/lib/launch.ts` now records that live purchase must depend on verified payment and
fulfilment readiness, checked separately for India (Razorpay) and International (Gumroad).
One region being ready must not open checkout for the other.

## 2. Test results (actually executed in this environment)

All files are in `docs/reports/phase-1.1/`.

| Check | Result | File |
|---|---|---|
| TypeScript (`next typegen && tsc --noEmit`) | pass, exit 0 | typecheck.txt |
| ESLint | pass, exit 0 | eslint.txt |
| Production build | pass, exit 0 | build.txt |
| Playwright (desktop + mobile projects) | 93 passed, 0 failed, 19 skipped | playwright.txt, playwright.json |
| Lighthouse mobile | Performance 87, Accessibility 100, Best Practices 100, SEO 66 | lighthouse-mobile.json |
| Lighthouse desktop | Performance 100, Accessibility 100, Best Practices 100, SEO 66 | lighthouse-desktop.json |

- The 19 skips are by design: the responsive sweep runs in the desktop project at explicit
  widths and is skipped in the mobile project, plus the desktop-only and mobile-only tests.
- SEO 66 is expected: non-production builds send `noindex`, which Lighthouse penalises.
- New tests: `tests/responsive.spec.ts` checks 320, 360, 390, 414, 768, 1024 and 1440px for
  horizontal overflow, headline width, CTA in the first screen and at least 44px tall, price
  visible, bundle position, mockup disclosure, nav and mobile menu, currency switch, sticky CTA,
  audit keyboard use, visible focus and reduced motion. `tests/storefront.spec.ts` adds the
  closed launch-list status, 503 API, placeholder and "planned" label checks.
- Lighthouse ran against `next start` on localhost with its default simulated throttling.

## 3. Page height before and after

See `docs/reports/phase-1.1/page-heights.md` (raw: heights-before.json, heights-after.json).

| Width | Before | After | Change |
|---|---|---|---|
| 320 | 27,366 | 18,873 | −31.0% |
| 360 | 25,897 | 17,444 | −32.6% |
| 390 | 24,858 | 16,878 | −32.1% |
| 414 | 23,846 | 16,469 | −30.9% |
| 768 | 18,157 | 16,677 | −8.2% |
| 1024 | 15,386 | 14,111 | −8.3% |
| 1440 | 16,111 | 14,878 | −7.7% |

Horizontal overflow is 0px at every width.

## 4. Known limitations

- Mobile Lighthouse performance is 87 (LCP 3.4s simulated). The LCP element is the hero
  paragraph and almost all of it is render delay under simulated throttling, not a slow resource.
  Self-hosting and preloading fonts did not change it; `font-display: optional` moved it only to
  90 and risks fonts not showing on first visit, so it was not kept. Real-device field data after
  a preview deployment is the right next measurement.
- The cover, bundle and preview visuals are still CSS mockups, labelled as such, until real
  artwork and approved previews exist.
- Chapter titles, counts and the sample PDF remain unapproved placeholders.
- The launch list, support form, payments and delivery are not connected.
- Refund policy remains a draft, with no guarantee badge.
- The `@fontsource` packages are still in package.json but no longer imported; they can be
  removed in a later cleanup.
- Tags `v0.1.0-phase1` and `v0.1.0-phase1-ci` can't be created from this environment; the owner
  needs to push them.

## 5. Phase 2 readiness checklist

To be confirmed by the owner before Phase 2 starts:

- [ ] Phase 1.1 PR reviewed and merged.
- [ ] Mobile and desktop hero approved (screenshots supplied with this phase).
- [ ] Decision on the mobile Lighthouse score: accept 87 for now, or measure on a Vercel preview.
- [ ] Approved chapter titles, page count, prompt count and resource counts (or keep "planned").
- [ ] Final cover artwork, or approval to keep the CSS cover for now.
- [ ] Sample PDF and preview images, or approval to keep the compact placeholder.
- [ ] Author bio and credentials to publish.
- [ ] Support email address and response-time wording.
- [ ] Refund policy wording approved by the owner.
- [ ] Decision on the launch list: separate Supabase project and email provider
      (see `docs/LAUNCH-LIST.md`), or keep it closed.
- [ ] Explicit go-ahead for Phase 2 and its scope.
