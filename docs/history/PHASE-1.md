# Phase 1 report: premium landing page

Date: 5 December 2026. Status: complete, awaiting owner review. Phase 2 has not started.

## 1–2. Previews
Screenshots are in `docs/screenshots/` (desktop 1440 px wide, mobile 390 px wide, full page and first screen).
They were taken from a local production build (`next build && next start`). Nothing is deployed.

## 3. Implemented sections (home page, in order)
| # | Section | Notes |
| --- | --- | --- |
| 01 | Navigation | ProdXStore wordmark, 6 anchor links, IN ₹ / Intl $ switch, CTA. Sticky, compact mobile menu (Esc closes). Pre-launch bar above it. |
| 02 | Hero | Brief's eyebrow, headline, copy and benefits. CSS-drawn bundle labelled "Illustrative mockup · not actual product screenshots". |
| 03 | Statistics strip | Chapters, prompts, workflows, agent configs from the manifest, labelled "planned". |
| 04 | Pain points | Six problems, plain language, no fear tactics. |
| 05 | Product introduction | Guidance, templates and workflows, plus a "What it isn't" card. |
| 06 | Bundle bento grid | 7 cards, asymmetric, eBook card in lime (from the reference). Counts come from the manifest. |
| 07 | Chapter explorer | 14 accessible accordions. Titles show "to be confirmed" with a "Table of contents pending approval" badge. |
| 08 | Preview studio | 6 keyboard-navigable tabs. With no assets each tab shows "preview coming soon". A lightbox with zoom, full screen, arrow keys and swipe is built and appears when assets are added. |
| 09 | Free sample | Download is disabled until a sample PDF exists. Optional update sign-up with a separate, unticked consent box. |
| 10 | Automation audit | Interactive version of the reference's audit table: frequency + judgement → Automate first / AI-assisted / Keep human, top 3 priorities and matching resources. Says it does not estimate savings. |
| 11 | Before and after | Five comparisons, with a line saying results vary. |
| 12 | How it works | The three steps from the brief. |
| 13 | Use cases | Six audiences, badged "Illustrative scenarios". |
| 14 | Who it's for | Fit and not-a-fit lists from the brief. |
| 15 | Publisher and author | ProdX Digital copy from the brief. Author block shows "details coming soon" until filled. |
| 16 | Pricing | ₹499 INR / $9.99 USD, region suggested from browser time zone or locale (never treated as billing country), manual switch saved. One-time, no subscription, third-party tool and tax notes. In pre-launch this shows the launch-list form instead of a buy button. No discounts or timers. |
| 17 | Trust | Built but hidden. Shows only verified testimonials or a released version number. |
| 18 | FAQ | All 14 questions. Licence, updates and refund answers say "being finalised" until approved values are set. |
| 19 | Final CTA | Lime band, brief's headline, regional price. |
| 20 | Footer | Brand, product, company and policy links. Email and social links appear only when configured. |
| – | Mobile sticky CTA | Appears after the hero and hides near pricing and the footer. |

Other pages: `/products`, `/products/ai-business-automation-blueprint`, `/checkout`, `/payment/success`, `/payment/failed`,
`/download`, `/order-recovery`, `/sample`, `/support`, `/about`, `/privacy`, `/terms`, `/refund-policy`, `/license`, `/admin`, custom 404.
Checkout, payment, download and recovery pages are honest pre-launch templates. They take no payment and serve no files.

## 4. Design decisions
- Kept from the reference: near-black background, electric lime, serif headlines with italic lime emphasis, lime eBook bento card, audit verdict pills, three-step journey, single-card pricing, lime final CTA band.
- Changed: tighter Swiss-style grid with hairline rules instead of floating cards; mono metadata labels for counts and section numbers; 4–6 px radii instead of soft rounded cards; a layered bundle composition instead of a single floating book; an interactive audit instead of a static table.
- Type: Instrument Serif (display), Manrope (body), IBM Plex Mono (labels). Self-hosted with Fontsource, so there are no Google Fonts requests at runtime.
- Colours: the brief's palette with muted/faint text lightened to pass WCAG AA (muted 8.6:1, faint ≈5:1 on cards).
- Honesty rules built into the code: unapproved counts are labelled "planned" and hidden in live mode; JSON-LD has no offers, ratings or reviews in pre-launch; no guarantee or refund promise anywhere.
- Copy: I wrote the section copy not supplied by the brief (pain points, use cases, FAQ answers and so on). Please review it.

## 5. Source files
76 files under `src/`, plus `tests/storefront.spec.ts`, `playwright.config.ts`, `.env.example`, `README.md`, this report.
Key ones: `src/config/product.ts` (manifest), `src/config/pricing.ts`, `src/config/site.ts` (brand, author, policies, refund draft values),
`src/config/faq.ts`, `src/lib/launch.ts` (launch state + readiness), `src/proxy.ts` (noindex + admin gate), `src/components/landing/*`.
`docs/phase4-drafts/` holds payment, delivery and database drafts written before the Phase 1 scope arrived. They are excluded from the build and untested.

## 6. Run locally
See `README.md`: `npm install && npm run dev`.

## 7. Final product assets needed
- Approved manifest: final counts for chapters, prompts, workflows, agent configs, workbooks and examples, plus a version number.
- The 14 official chapter titles, with a short description and learning outcomes for each (optional).
- eBook cover art (at least 1200 px tall), and real bundle renders if you want them to replace the CSS mockup.
- Preview images for each of the 6 preview tabs (PNG/WebP, about 1600 px wide).
- Free sample PDF (selected pages only).
- Logo files (SVG) if you have a mark beyond the wordmark.
- Author name, photo, bio, experience and LinkedIn URL (optional).
- Support email address and any real social profiles.
- Approved wording for licence, refund, updates, privacy and terms. The refund draft covers the five cases you listed, and the values marked "[to be confirmed]" are in `refundDraft`.

## 8. Testing results (local, 5 Dec 2026)
- `tsc --noEmit`: pass. `eslint`: pass. `next build`: pass (24 routes, all static except 2 API routes).
- Playwright: 71 passed, 1 skipped (mobile-only test on desktop), across desktop Chrome 1440×900 and Pixel 7.
  Covers: all 15 routes render with one h1 and no horizontal overflow; all internal links return 200; 404 page; nav anchors;
  pre-launch banner and no buy CTA; checkout refuses sale; payment API routes absent; JSON-LD has no offers or ratings;
  no money-back wording; INR/USD switch and persistence; time-zone suggestion; FAQ keyboard; audit result updates;
  launch-list form reports it isn't connected (no fake success); consent unticked and optional; preview tabs keyboard;
  legal pages marked draft; /admin closed without credentials; title, description, canonical, OG image; noindex header, meta and robots.txt.
- Lighthouse 12 (local production build, one run each, simulated throttling):
  mobile: Performance 90, Accessibility 97, Best Practices 100, SEO 66; LCP 2.6 s, CLS 0.008, TBT 240 ms.
  desktop: Performance 100, Accessibility 97, Best Practices 100, SEO 66; LCP 0.6 s, CLS 0.018.
  SEO is 66 only because indexing is blocked on purpose outside production. The remaining accessibility flag
  (low-contrast decorative step numbers) has since been fixed but not re-measured. These are local numbers, not field data or a deployed URL.
- Not tested yet: real iOS Safari and Android devices, screen readers, tablet breakpoints by hand.

## 9. Known limitations
- Not deployed and not in GitHub CI yet. No Vercel project was created.
- Launch-list and support forms are wired to API routes but no database is connected, so they show "isn't open yet".
- No analytics (GA4, Meta Pixel, UTM) yet; that is Phase 5 and stays off until configured and consented.
- Admin is a read-only readiness page behind HTTP Basic auth and closed by default. Supabase Auth comes in Phase 5.
- Rate limiting is in-memory per server instance (fine for Phase 1, not for production traffic).
- Launch state is read at build time, so changing env vars needs a redeploy.
- The live prodxstore.com and its subdomains could not be inspected from this environment (network blocked). Nothing there was touched.

## 10. Pending phases
- Phase 2: real chapter data, preview assets, sample PDF viewer, asset management.
- Phase 3: final legal text, live-mode switch tested end to end, Vercel preview deployment.
- Phase 4: Razorpay (orders, signature and webhook verification, idempotency), Gumroad redirect, private storage, signed downloads, order recovery. Drafts are in `docs/phase4-drafts/`; needs a Supabase project decision (recommend a new one, separate from the older ProdXStore database).
- Phase 5: Supabase-auth admin, order overview, transactional email provider, GA4 / Search Console / Meta Pixel with consent.
- Phase 6: launch QA, security review, owner approval, then domain connection with your explicit go-ahead.
