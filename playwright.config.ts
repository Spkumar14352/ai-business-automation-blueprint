import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT || 3100);

export default defineConfig({
  testDir: "tests",
  // Payment tests need their own server env: see playwright.payments.config.ts.
  testIgnore: ["payments/**", "mocks/**"],
  timeout: 30_000,
  // Machine-readable results for reports; list output for humans.
  reporter: [["list"], ["json", { outputFile: "test-results/playwright.json" }]],
  use: { baseURL: `http://localhost:${port}`, launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : undefined },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npx next start -p ${port}`,
    port,
    reuseExistingServer: true,
    // Phase 1 tests run with no secrets: pre-launch, no database, admin closed.
    env: { ADMIN_USER: "", ADMIN_PASSWORD: "" },
  },
});
