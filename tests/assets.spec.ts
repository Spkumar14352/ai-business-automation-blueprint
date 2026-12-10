import { test, expect, type Page } from "@playwright/test";

// Runs only against a build made with tests/assets/fixtures.mjs (ASSET_FIXTURES=1).
// Without fixtures, storefront.spec.ts covers the empty-folder state.
test.skip(!process.env.ASSET_FIXTURES, "needs a build with fixture images");

const SLOTS = ["heroBundle", "heroBackground", "ebookCover", "excelWorkbooks", "promptVault", "agentTemplates", "workflowLibrary", "n8nStarterPack", "ebookInterior", "freeSample", "completeBundle"];

async function loadAll(page: Page) {
  await page.goto("/");
  // Scroll through so lazy images load, then check none is broken.
  for (let y = 0; y < 30000; y += 700) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(40); }
  await page.evaluate(() => window.scrollTo(0, 0));
}

test("every slot renders its image in the right section", async ({ page }) => {
  await loadAll(page);
  for (const s of SLOTS) await expect(page.locator(`[data-slot="${s}"]`).first(), s).toBeAttached();
  await expect(page.locator("#overview [data-slot=heroBackground]")).toBeAttached();
  await expect(page.locator("#resources [data-slot=n8nStarterPack]")).toBeVisible();
  await expect(page.locator("#chapters [data-slot=ebookInterior]")).toBeVisible();
  await expect(page.locator("#sample [data-slot=freeSample]")).toBeVisible();
  await expect(page.locator("#pricing [data-slot=completeBundle]")).toBeVisible();
  const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src));
  expect(broken).toEqual([]);
});

test("mockups are labelled; actual previews are separate", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#resources figcaption", { hasText: "Illustrative mockup" })).toHaveCount(5);
  await expect(page.locator("#preview").getByText(/actual pages from the package, not mockups/i)).toBeVisible();
  await expect(page.locator("#preview img")).toHaveCount(2);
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
  await expect(dialog).toHaveAttribute("aria-label", /Preview 1 of 2/);
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toHaveAttribute("aria-label", /Preview 2 of 2/);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("free sample downloads", async ({ page, request }) => {
  await page.goto("/");
  const link = page.locator("#sample").getByRole("link", { name: /download the free sample/i });
  await expect(link).toHaveAttribute("href", "/samples/Free_Sample.pdf");
  const res = await request.get("/samples/Free_Sample.pdf");
  expect(res.status()).toBe(200);
  expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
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
  await page.screenshot({ path: `test-results/asset-fixtures-${info.project.name}.png`, fullPage: true });
});
