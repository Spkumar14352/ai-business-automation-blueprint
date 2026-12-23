import { test, expect } from "@playwright/test";

// Meta's script is never fetched for real: a blank stand-in keeps every fbq() call in fbq.queue.
test.beforeEach(async ({ page }) => {
  await page.route("https://connect.facebook.net/**", (r) => r.fulfill({ body: "", contentType: "text/javascript" }));
});
const queue = (page: import("@playwright/test").Page) =>
  page.evaluate(() => ((window as unknown as { fbq?: { queue: unknown[][] } }).fbq?.queue ?? []).map((a) => [...a]));

test("tracking is off by default: no banner, no Meta script, privacy policy unchanged", async ({ page }) => {
  let metaRequests = 0;
  page.on("request", (r) => { if (r.url().includes("facebook")) metaRequests++; });
  await page.goto("/");
  await page.waitForTimeout(500);
  await expect(page.locator("#consentbar")).toHaveCount(0);
  await expect(page.locator("[data-cookie-settings]")).toBeHidden();
  expect(metaRequests).toBe(0);
  await page.goto("/privacy");
  await expect(page.getByText("Analytics or advertising tools will only be enabled after this policy is updated")).toBeVisible();
});

test("campaign tags follow the visitor to the checkout", async ({ page }) => {
  await page.goto("/?utm_source=instagram&utm_medium=reel&utm_campaign=bp_dec&other=1");
  await page.waitForLoadState("networkidle");
  await page.goto("/details"); // tags kept for the session
  await page.waitForLoadState("networkidle");
  let target = "";
  await page.route("https://pay.prodxstore.com/**", (r) => { target = r.request().url(); return r.fulfill({ body: "ok" }); });
  await page.evaluate(() => {
    const a = document.createElement("a");
    a.href = "https://pay.prodxstore.com/checkout/ai-business-automation-blueprint"; a.id = "t"; a.textContent = "go";
    document.body.appendChild(a);
  });
  await page.click("#t");
  await expect.poll(() => target).toContain("utm_source=instagram");
  expect(target).toContain("utm_medium=reel");
  expect(target).toContain("utm_campaign=bp_dec");
  expect(target).not.toContain("other=");
});

test.describe("with the pixel switched on", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => { (window as unknown as { __pxsTrack: unknown }).__pxsTrack = { pixelId: "TESTPIXEL", hosts: ["localhost", "127.0.0.1"] }; });
  });

  test("asks first; Allow loads the pixel and sends PageView + ViewContent", async ({ page }) => {
    await page.goto("/");
    const bar = page.locator("#consentbar");
    await expect(bar).toBeVisible();
    expect(await page.evaluate(() => "fbq" in window)).toBe(false);
    await bar.getByRole("button", { name: "Allow" }).click();
    await expect(bar).toHaveCount(0);
    const q = await queue(page);
    expect(q[0]).toEqual(["init", "TESTPIXEL"]);
    expect(q.filter((c) => c[1] === "PageView")).toHaveLength(1);
    const vc = q.find((c) => c[1] === "ViewContent")!;
    expect(vc[2]).toMatchObject({ content_ids: ["ai-business-automation-blueprint"], value: 499, currency: "INR" });
    await expect(page.locator("[data-cookie-settings]")).toBeVisible();
  });

  test("No thanks: nothing loads, choice remembered, can be changed", async ({ page }) => {
    await page.goto("/");
    await page.locator("#consentbar").getByRole("button", { name: "No thanks" }).click();
    await page.reload();
    await page.waitForTimeout(400);
    await expect(page.locator("#consentbar")).toHaveCount(0);
    expect(await page.evaluate(() => "fbq" in window)).toBe(false);
    await page.locator("[data-cookie-settings] button").click();
    await expect(page.locator("#consentbar")).toBeVisible();
  });

  test("an existing fbq stub (e.g. from an extension) does not stop Meta's script loading", async ({ page }) => {
    let loads = 0;
    await page.route("https://connect.facebook.net/**", (r) => { loads++; return r.fulfill({ body: "", contentType: "text/javascript" }); });
    await page.addInitScript(() => {
      const n = function (...a: unknown[]) { (n as unknown as { queue: unknown[] }).queue.push(a); } as unknown as { queue: unknown[]; loaded: boolean; version: string };
      n.queue = []; n.loaded = true; n.version = "2.0";
      (window as unknown as { fbq: unknown }).fbq = n;
    });
    await page.goto("/");
    await page.locator("#consentbar").getByRole("button", { name: "Allow" }).click();
    await expect.poll(() => loads).toBe(1);
    expect((await queue(page))[0]).toEqual(["init", "TESTPIXEL"]);
  });
});
