import { test, expect, type Page } from "@playwright/test";

/** Phase 1.1 responsive checks at the owner's seven widths. Runs once (desktop project). */
const widths = [320, 360, 390, 414, 768, 1024, 1440];

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
  await page.goto("/");
}

test.describe("responsive", () => {
  test.skip(({ isMobile }) => isMobile, "viewport sweep runs in the desktop project");

  for (const w of widths) {
    test(`${w}px: no overflow, hero readable, CTA and price in first screen`, async ({ page }) => {
      await open(page, w);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

      const h1 = page.locator("h1");
      await expect(h1).toBeVisible();
      // No single word wider than the viewport (headline wraps cleanly).
      const h1Box = await h1.boundingBox();
      expect(h1Box!.x + h1Box!.width).toBeLessThanOrEqual(w);

      const vh = page.viewportSize()!.height;
      const cta = page.locator("#overview a.bg-lime").first();
      await expect(cta).toBeVisible();
      const ctaBox = await cta.boundingBox();
      expect(ctaBox!.y + ctaBox!.height, "primary CTA inside first screen").toBeLessThanOrEqual(vh);
      expect(ctaBox!.height, "touch target").toBeGreaterThanOrEqual(44);

      await expect(page.locator("#overview").getByText(/₹499|\$9\.99/).first()).toBeVisible();

      // Bundle visual begins within the first screen on every width.
      // (the owner's hero-bundle image when present, otherwise the drawn mockup).
      const bundle = await page.locator("#overview figure").first().boundingBox();
      expect(bundle!.y, "bundle starts in first screen").toBeLessThan(vh);
      await expect(page.locator("#overview figcaption").first()).toContainText(/illustrative/i);
    });

    test(`${w}px: navigation and pricing card`, async ({ page }) => {
      await open(page, w);
      if (w < 1024) {
        await page.getByRole("button", { name: "Open menu" }).click();
        const menu = page.locator("#mobile-menu");
        await expect(menu).toBeVisible();
        await expect(menu.getByRole("link", { name: "Pricing", exact: true })).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(menu).toHaveCount(0);
      } else {
        await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
      }
      await page.locator("#pricing").scrollIntoViewIfNeeded();
      const card = page.locator("#pricing");
      await card.getByRole("radio", { name: /international/i }).click();
      await expect(card.getByText("$9.99").first()).toBeVisible();
      await card.getByRole("radio", { name: /india/i }).click();
      await expect(card.getByText("₹499").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  test("mobile sticky CTA hides at the top, shows mid-page, hides at pricing", async ({ page }) => {
    await open(page, 390);
    const bar = page.locator("div.fixed.bottom-0");
    await expect(bar).toHaveAttribute("aria-hidden", "true");
    await page.locator("#audit").scrollIntoViewIfNeeded();
    await expect(bar).toHaveAttribute("aria-hidden", "false");
    await page.locator("#pricing").scrollIntoViewIfNeeded();
    await expect(bar).toHaveAttribute("aria-hidden", "true");
  });

  test("automation assessment works with keyboard on mobile width", async ({ page }) => {
    await open(page, 360);
    const select = page.getByLabel("Nature of the work: Responding to customer enquiries");
    await select.focus();
    await select.selectOption("personal");
    await expect(page.locator("aside[aria-labelledby='audit-result']").getByText("Responding to customer enquiries")).toHaveCount(0);
  });

  test("keyboard focus is visible on interactive elements", async ({ page }) => {
    await open(page, 1440);
    await page.keyboard.press("Tab"); // skip link
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
    expect(outline).not.toBe("none");
  });

  test("reduced motion disables smooth scrolling and transitions", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, 390);
    const behaviour = await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
    expect(behaviour).toBe("auto");
  });
});
