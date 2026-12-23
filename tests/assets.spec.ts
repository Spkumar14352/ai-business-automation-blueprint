import { test, expect, type Page } from "@playwright/test";

// Runs against the owner's committed images (ProdXStore_Website_Images_v1.1).
// The empty / added / replaced / removed / invalid scenarios are covered at
// generator level in tests/assets/registry.test.mjs.

const SLOTS = ["heroBundle", "heroBackground", "excelWorkbooks", "promptVault", "agentTemplates", "workflowLibrary", "n8nStarterPack", "ebookInterior", "freeSample", "completeBundle"];

async function loadAll(page: Page) {
  await page.goto("/");
  // Scroll through so lazy images load, then check none is broken.
  for (let y = 0; y < 30000; y += 700) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(40); }
  await page.evaluate(() => window.scrollTo(0, 0));
}

test("every slot renders its image in the right section", async ({ page, isMobile }) => {
  await loadAll(page);
  for (const s of SLOTS) await expect(page.locator(`[data-slot="${s}"]`).first(), s).toBeAttached();
  await expect(page.locator("#overview [data-slot=heroBackground]")).toBeAttached();
  await expect(page.locator("#resources [data-slot=n8nStarterPack]")).toBeVisible();
  await expect(page.locator("#chapters [data-slot=ebookInterior]")).toBeVisible();
  await expect(page.locator("#sample [data-slot=freeSample]")).toBeVisible();
  // Phones already show the bundle in the hero, so the pricing copy is desktop-only.
  await expect(page.locator("#pricing [data-slot=completeBundle]")).toBeVisible({ visible: !isMobile });
  const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src));
  expect(broken).toEqual([]);
});

test("mockups are labelled; actual previews are separate", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#overview figcaption", { hasText: /illustrative bundle/i })).toBeVisible();
  await expect(page.locator("#resources figcaption", { hasText: "Illustrative mockup · not a screenshot of the actual Excel files" })).toBeVisible();
  await expect(page.locator("#resources figcaption", { hasText: "Configuration templates, not deployed agents" })).toBeVisible();
  await expect(page.locator("#resources figcaption", { hasText: /n8n import and runtime testing pending/i })).toBeVisible();
  await expect(page.locator("#preview").getByText(/actual pages from the package, not mockups/i)).toBeVisible();
  await expect(page.locator("#preview ul img")).toHaveCount(3);
  await expect(page.locator("#preview").getByText(/mention nine companion resources/i)).toBeVisible();
  await page.goto("/details");
  await expect(page.locator("[data-slot=ebookCover] figcaption")).toContainText(/eBook PDF keeps its own cover/i);
});

test("text-heavy graphics link to their full-size file", async ({ page, request }) => {
  await page.goto("/");
  const link = page.locator("[data-slot=promptVault]").getByRole("link", { name: /view full size/i });
  const href = await link.getAttribute("href");
  expect(href).toMatch(/^\/product\/prompt-vault\.webp\?v=/);
  expect((await request.get(href!)).status()).toBe(200);
});

test("ten bonus resources and ten n8n JSON templates are shown", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#bonuses li")).toHaveCount(10);
  await expect(page.locator("#resources").getByText("n8n starter JSON templates")).toBeVisible();
});

test("hero image loads with priority; below-the-fold images are lazy", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator("#overview figure img").first();
  await expect(hero).not.toHaveAttribute("loading", "lazy");
  await expect(page.locator("#resources [data-slot=promptVault] img")).toHaveAttribute("loading", "lazy");
});

test("n8n starter templates are clearly not production automations", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#resources").getByText("Starter templates, not production automations.")).toBeVisible();
});

test("preview lightbox opens, pages and closes with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.locator("#preview").getByRole("button", { name: /open preview/i }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAttribute("aria-label", /Preview 1 of 3: Actual page from the eBook: Chapter opening/);
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toHaveAttribute("aria-label", /Preview 2 of 3: Actual page from the eBook: Tool comparison/);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("free sample downloads", async ({ page, request }) => {
  await page.goto("/");
  const link = page.locator("#sample").getByRole("link", { name: /download the free sample/i });
  await expect(link).toHaveAttribute("href", "/samples/Free_Sample.pdf");
  const res = await request.get("/samples/Free_Sample.pdf");
  expect(res.status()).toBe(200);
  const body = await res.body();
  expect(body.subarray(0, 5).toString()).toBe("%PDF-");
  // The approved sample (sha256 from Product_Manifest_v1.1.json).
  const { createHash } = await import("node:crypto");
  expect(createHash("sha256").update(body).digest("hex")).toBe("296d57d317b573c528323adf07139046e2cb3acfffd74423da80428d3ad68b15");
});

test("image optimizer serves registered URLs and refuses unregistered query strings", async ({ page, request }) => {
  await page.goto("/");
  const src = await page.locator("#resources [data-slot=promptVault] img").getAttribute("src");
  expect(src).toContain("/_next/image");
  expect((await request.get(src!)).status()).toBe(200);
  const forged = `/_next/image?url=${encodeURIComponent("/product/prompt-vault.webp?v=forged")}&w=640&q=75`;
  expect((await request.get(forged)).status()).toBe(400);
});

test("checkout still goes to the central ProdXStore checkout", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("a[href='https://pay.prodxstore.com/checkout/ai-business-automation-blueprint']").first()).toBeAttached();
  const res = await page.request.get("/checkout", { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect(res.headers().location).toBe("https://pay.prodxstore.com/checkout/ai-business-automation-blueprint");
});

test("full-page screenshot", async ({ page }, info) => {
  await loadAll(page);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `docs/screenshots/website-images-v1.1/full-page-${info.project.name}.png`, fullPage: true });
});
