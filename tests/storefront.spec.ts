import { policies } from "../src/config/site";
import { initialCheckoutState, resolveCheckoutState } from "../src/lib/checkout-state";
import { test, expect } from "@playwright/test";

const CENTRAL = "https://pay.prodxstore.com/checkout/ai-business-automation-blueprint";

const routes = [
  "/", "/details", "/payment/success", "/payment/failed",
  "/download", "/order-recovery", "/sample", "/support", "/about", "/privacy", "/terms", "/refund-policy", "/license",
];

test.describe("routes", () => {
  for (const r of routes) {
    test(`${r} renders with one h1 and no horizontal overflow`, async ({ page }) => {
      const res = await page.goto(r);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("unknown route shows custom 404", async ({ page }) => {
    const res = await page.goto("/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: /doesn.t exist/i })).toBeVisible();
  });
});

test("every internal link resolves", async ({ page, request }) => {
  await page.goto("/");
  const hrefs = await page.$$eval("a[href^='/']", (as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!.split("#")[0] || "/"))]);
  for (const h of hrefs) {
    const res = await request.get(h);
    expect(res.status(), h).toBe(200);
  }
});

test("in-page nav anchors exist", async ({ page }) => {
  await page.goto("/");
  for (const id of ["overview", "included", "preview", "how-it-works", "pricing", "faq", "sample", "launch-list"]) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test.describe("pre-launch mode", () => {
  test("banner shown and no purchase CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/not on sale yet/i).filter({ visible: true }).first()).toBeVisible();
    await expect(page.locator("a[href^='/checkout']")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /get the complete blueprint/i })).toHaveCount(0);
  });

  test("/checkout redirects to the central ProdXStore checkout", async ({ request }) => {
    for (const path of ["/checkout", "/checkout?region=in"]) {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status()).toBe(307);
      expect(res.headers()["location"]).toBe(CENTRAL);
    }
  });

  test("payment routes refuse to sell without configuration", async ({ request }) => {
    const cfg = await (await request.get("/api/checkout/config")).json();
    // The site's own checkout is retired: config always points at the central checkout. Its mode mirrors the
    // central checkout's live sale switch (pxs_products.sales_enabled), so it is "live" or "closed" depending on that.
    expect(cfg).toMatchObject({ provider: "central", url: CENTRAL, price: "₹499", currency: "INR" });
    // "unknown" when the central checkout can't be reached (for example, a test run without network).
    expect(["live", "closed", "unknown"]).toContain(cfg.mode);
    if (cfg.mode === "closed") expect(cfg.reason).toBe("sales_disabled");
    const start = await request.post("/api/checkout", { data: { region: "in", name: "A", email: "a@example.com", acceptTerms: true } });
    expect(start.status()).toBe(409);
    expect((await request.post("/api/webhooks/razorpay", { data: {} })).status()).toBe(503);
    expect((await request.post("/api/download", { data: { token: "A".repeat(43) } })).status()).toBe(503);
    expect((await request.get("/api/download/file")).status()).toBe(404);
  });

  test("structured data has no offers, ratings or reviews", async ({ page }) => {
    await page.goto("/");
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
    expect(ld["@type"]).toBe("Product");
    expect(ld.offers).toBeUndefined();
    expect(ld.aggregateRating).toBeUndefined();
    expect(ld.review).toBeUndefined();
  });

  test("no money-back guarantee language", async ({ page }) => {
    for (const r of ["/", "/refund-policy"]) {
      await page.goto(r);
      await expect(page.getByText(/money-back|satisfaction guarantee|guaranteed refund/i)).toHaveCount(0);
    }
  });
});

test.describe("India-only pricing", () => {
  for (const tz of ["Asia/Kolkata", "Europe/London", "America/New_York"]) {
    test(`shows ₹499 INR with no region selector (${tz})`, async ({ browser }) => {
      const ctx = await browser.newContext({ timezoneId: tz });
      const page = await ctx.newPage();
      await page.goto("/");
      await expect(page.getByRole("radiogroup")).toHaveCount(0);
      await expect(page.getByText(/Intl \$|\$9\.99|USD|Gumroad/)).toHaveCount(0);
      const card = page.locator("#pricing");
      await expect(card.getByText("₹499").first()).toBeVisible();
      await expect(card.getByText(/Indian rupees/)).toBeVisible();
      await ctx.close();
    });
  }

  test("no international or USD wording on customer pages", async ({ page }) => {
    for (const r of ["/", "/terms", "/privacy", "/refund-policy", "/order-recovery", "/support", "/details"]) {
      await page.goto(r);
      await expect(page.locator("main")).not.toContainText(/Gumroad|USD|\$9\.99|international (customers|buyers|purchases)/i);
    }
  });

  test("lost links go to support, not the retired recovery form", async ({ page }) => {
    await page.goto("/order-recovery");
    await expect(page.getByRole("link", { name: /@/ })).toHaveAttribute("href", /^mailto:/);
    await expect(page.locator("main form")).toHaveCount(0);
  });
});

test("FAQ accordion is keyboard operable", async ({ page }) => {
  await page.goto("/#faq");
  const q = page.getByRole("button", { name: "Is coding knowledge required?" });
  await expect(q).toHaveAttribute("aria-expanded", "false");
  await q.focus();
  await page.keyboard.press("Enter");
  await expect(q).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/written for non-technical business owners/)).toBeVisible();
});

test("automation audit updates its result", async ({ page }) => {
  await page.goto("/details#audit");
  const result = page.locator("aside[aria-labelledby='audit-result']");
  await expect(result.getByText("Responding to customer enquiries")).toBeVisible();
  await page.getByLabel("Nature of the work: Responding to customer enquiries").selectOption("personal");
  await expect(result.getByText("Responding to customer enquiries")).toHaveCount(0);
  await expect(result.getByText(/doesn.t estimate time or money/)).toBeVisible();
});

test("closed launch list shows a status, not a form (no fake success)", async ({ page, request }) => {
  await page.goto("/#pricing");
  const box = page.locator("#launch-list");
  await expect(box.getByRole("status")).toContainText(/opens soon/i);
  await expect(box.locator("input[type=email]")).toHaveCount(0);
  const res = await request.post("/api/interest", { data: { email: "test@example.com" } });
  expect(res.status()).toBe(503);
});

test("every purchase button goes to the central ProdXStore checkout", async ({ page, isMobile }) => {
  await page.goto("/");
  const label = /Checkout — ₹499/;
  const hero = page.locator("#overview").getByRole("link", { name: label });
  await expect(hero).toBeVisible();
  await expect(hero).toHaveAttribute("href", CENTRAL);
  await expect(page.locator("#overview").getByText(/not on sale yet/i).first()).toBeVisible();
  if (!isMobile) await expect(page.locator("header").getByRole("link", { name: label })).toHaveAttribute("href", CENTRAL);
  await expect(page.locator("#pricing").getByRole("link", { name: label })).toHaveAttribute("href", CENTRAL);
  await expect(page.locator("section[aria-labelledby='final-title']").getByRole("link", { name: label })).toHaveAttribute("href", CENTRAL);
  if (isMobile) {
    await page.locator("#faq").scrollIntoViewIfNeeded();
    await expect(page.locator("div.fixed.bottom-0").getByRole("link", { name: label })).toHaveAttribute("href", CENTRAL);
  }
  await expect(page.locator("a[href^='/checkout']")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /buy now/i })).toHaveCount(0);
});

test("manifest v1.1 content, actual previews and the free sample", async ({ page }) => {
  await page.goto("/");
  // 14 chapter titles from the v1.1 manifest, with no placeholder panels
  await expect(page.locator("#chapters ol[aria-label='Chapters'] li")).toHaveCount(14);
  await expect(page.locator("#chapters").getByText("Understanding AI business automation")).toBeVisible();
  await expect(page.locator("#chapters").getByText("30-day business transformation plan")).toBeVisible();
  await expect(page.getByText(/development placeholder/i)).toHaveCount(0);
  await expect(page.getByText(/table of contents pending approval/i)).toHaveCount(0);
  // all 10 bonus resources, including the n8n pack
  await expect(page.locator("#bonuses li")).toHaveCount(10);
  await page.locator("#bonuses summary").click();
  await expect(page.locator("#bonuses").getByText("n8n Starter Automation Pack")).toBeVisible();
  await expect(page.getByText(/title to be confirmed/i)).toHaveCount(0);
  // actual eBook pages in one gallery tab (no empty tabs)
  await expect(page.locator("#preview [role=tab]")).toHaveCount(1);
  await expect(page.locator("#preview ul img")).toHaveCount(3);
  // "coming soon" phrasing is not repeated across the page
  expect(await page.getByText(/coming soon/i).count()).toBeLessThanOrEqual(1);
  await page.goto("/sample");
  await expect(page.getByText(/sample pdf in final review/i)).toHaveCount(0);
});

test("owner-confirmed counts are shown without planned labels", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/planned specification/i)).toHaveCount(0);
  expect(await page.locator("#included").getByText(/planned/i).count()).toBe(0);
  for (const t of ["Chapters", "AI prompts", "Automation workflows", "Agent configurations"]) {
    await expect(page.getByLabel("Product contents at a glance").getByText(t, { exact: true })).toBeVisible();
  }
  await expect(page.locator("#pricing").getByText("87-page premium eBook (14 chapters)")).toBeVisible();
  await expect(page.locator("#pricing").getByText("10 bonus resources")).toBeVisible();
  await page.goto("/details");
  await expect(page.getByText("Automate Your Business. Build Your AI Workforce. Work Smarter.")).toBeVisible();
  await expect(page.getByText("Edition 1.0")).toBeVisible();
});

test("home page stays short: package described once, price before the detail sections", async ({ page }) => {
  await page.goto("/");
  // 14 sections, plus the checkout add-on while the central checkout offers it.
  expect(await page.locator("main > section:not(#checkout-addon)").count()).toBeLessThanOrEqual(14);
  const top = (id: string) => page.locator(id).evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
  expect(await top("#included")).toBeLessThan(await top("#pricing"));
  for (const id of ["#demo", "#sample", "#chapters", "#preview", "#examples", "#faq"]) expect(await top("#pricing"), id).toBeLessThan(await top(id));
});

test("a launched site never shows 'not on sale' while loading or when the status is unavailable", () => {
  expect(initialCheckoutState("live")).toBe("live");
  expect(resolveCheckoutState("live", undefined)).toBe("live");
  expect(resolveCheckoutState("live", "unknown")).toBe("live");
  // An explicit "closed" from the central checkout still stops the sale wording.
  expect(resolveCheckoutState("live", "closed")).toBe("closed");
  // Pre-launch never claims to be on sale by itself.
  expect(initialCheckoutState("prelaunch")).toBe("loading");
  expect(resolveCheckoutState("prelaunch", "unknown")).toBe("closed");
});

test("pricing has no variable-tax wording", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#pricing")).not.toContainText(/applicable taxes/i);
});

test("policies are linked beside the purchase button", async ({ page }) => {
  await page.goto("/");
  const links = page.locator("#pricing").getByRole("navigation", { name: "Before you buy" });
  for (const [name, href] of [["Refund policy", "/refund-policy"], ["Licence", "/license"], ["Support", "/support"]]) {
    await expect(links.getByRole("link", { name })).toHaveAttribute("href", href);
  }
});

test("support form is replaced by a status while no database is configured", async ({ page }) => {
  await page.goto("/support");
  await expect(page.getByText(/contact form isn.t connected yet/i)).toBeVisible();
  await expect(page.locator("textarea")).toHaveCount(0);
});

test("legal pages show the draft marker exactly while not approved", async ({ page }) => {
  const pages = { privacy: "/privacy", terms: "/terms", refund: "/refund-policy", licence: "/license" } as const;
  for (const [key, route] of Object.entries(pages) as [keyof typeof pages, string][]) {
    await page.goto(route);
    await expect(page.getByText(/draft, not yet approved/i)).toHaveCount(policies.approved[key] ? 0 : 1);
    if (policies.approved[key]) await expect(page.getByText("[to be confirmed]")).toHaveCount(0);
  }
});

test("admin is closed when no credentials are configured", async ({ request }) => {
  const res = await request.get("/admin");
  expect(res.status()).toBe(404);
});

test.describe("SEO", () => {
  test("title, description and canonical", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("The AI Business Automation Blueprint | ProdX Digital");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /practical AI business automation/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  });

  test("non-production builds are not indexable", async ({ request, page }) => {
    const res = await request.get("/");
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
    await page.goto("/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/Disallow: \//);
  });
});

test("mobile menu opens, closes with Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.locator("#mobile-menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
});

test.describe("single-product site", () => {
  test("old catalogue URLs redirect permanently", async ({ request }) => {
    const a = await request.get("/products", { maxRedirects: 0 });
    expect(a.status()).toBe(308);
    expect(a.headers()["location"]).toMatch(/\/$/);
    const b = await request.get("/products/ai-business-automation-blueprint", { maxRedirects: 0 });
    expect(b.status()).toBe(308);
    expect(b.headers()["location"]).toMatch(/\/details$/);
  });

  test("no links to a product catalogue", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("a[href^='/products']")).toHaveCount(0);
    await expect(page.getByText(/all products/i)).toHaveCount(0);
  });
});

test.describe("conversion polish", () => {
  test("workflow walkthrough scores the complete enquiry and holds the incomplete one", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const demo = page.locator("#demo");
    await demo.getByRole("button", { name: /run the walkthrough/i }).click();
    await expect(demo.getByRole("status")).toContainText("Suggested score 92 of 100 (High)");
    await demo.getByText("L-0002 · budget unknown").click();
    await demo.getByRole("button", { name: /run the walkthrough/i }).click();
    await expect(demo.getByRole("status")).toContainText(/no final score/i);
    await expect(demo.getByRole("note")).toContainText(/not a live automation/i);
    await expect(demo.getByRole("note")).toContainText(/manual triggers and synthetic sample data/i);
  });

  test("walkthrough is keyboard operable", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const run = page.locator("#demo").getByRole("button", { name: /run the walkthrough/i });
    await run.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#demo").getByRole("status")).toContainText("92");
  });

  test("no empty testimonial section, no invented claims", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /what buyers say/i })).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText(/money-back|guaranteed (savings|results)|you will (earn|save)|\d+\+? (happy )?customers|limited time|offer ends|was ₹/i);
    await expect(page.locator("#examples").getByText(/illustrative examples/i)).toBeVisible();
    await expect(page.locator("#examples").getByText(/not customer results/i)).toBeVisible();
  });

  test("pricing summarises the whole bundle", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("#pricing");
    await expect(card.getByText("Everything in the bundle")).toBeVisible();
    await expect(card.getByText(/n8n Starter Automation Pack \(10 JSON starter templates\)/)).toBeVisible();
    await expect(card.getByText(/One ZIP download with a private link/)).toBeVisible();
  });

  test("chapter explorer expands with page ranges", async ({ page }) => {
    await page.goto("/");
    const ch = page.locator("#chapters");
    await expect(ch.getByText("Pages 4–8 · 5 pages")).toBeVisible();
    await ch.getByRole("button", { name: /Building your AI toolkit on a budget/ }).click();
    await expect(ch.getByText("Pages 9–15 · 7 pages")).toBeVisible();
    await expect(ch.getByText("Pages 4–8 · 5 pages")).toBeHidden();
  });
});

test("optional checkout add-on preview is separate from the Blueprint bundle", async ({ page }) => {
  await page.goto("/");
  const addon = page.locator("#checkout-addon");
  // Shown only while the central checkout offers the add-on; hidden when it is off or unreachable.
  if ((await addon.count()) === 0) return;
  await expect(addon.getByText("Optional add-on", { exact: true })).toBeVisible();
  await expect(addon.getByText("Not included in the Blueprint")).toBeVisible();
  await expect(addon.locator("h2")).toContainText(/\+₹\d+/);
  await expect(addon.locator("img")).toHaveAttribute("alt", /Template Kit/);
  // Never listed among the bundle contents or bonuses.
  await expect(page.locator("#pricing")).not.toContainText("Template Kit");
  await expect(page.locator("#checkout-addon a, #checkout-addon button")).toHaveCount(0);
});
