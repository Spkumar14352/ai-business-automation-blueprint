import { defineConfig, devices } from "@playwright/test";
import { resolve } from "node:path";

/**
 * Payment and delivery tests. Runs the production build with Razorpay TEST
 * keys (fake values), a local Razorpay API mock, the file store, local private
 * storage and an email outbox. No real Razorpay, Supabase or email service is
 * contacted, and no real money or customer is involved.
 */
const port = 3200;
const mockPort = 3299;
const data = resolve(".test-data");

export const testEnv = {
  RAZORPAY_KEY_ID: "rzp_test_PXDLOCALKEY01",
  RAZORPAY_KEY_SECRET: "test_key_secret_for_local_tests_only",
  RAZORPAY_WEBHOOK_SECRET: "test_webhook_secret_for_local_tests",
  RAZORPAY_API_BASE: `http://localhost:${mockPort}`,
  CHECKOUT_TEST_MODE: "yes",
  // The site's own checkout is retired (central pay.prodxstore.com); kept only for these tests.
  LOCAL_CHECKOUT: "yes",
  STORE_DRIVER: "file",
  STORE_FILE: `${data}/store.json`,
  STORAGE_DRIVER: "local",
  PRIVATE_FILES_DIR: `${data}/private`,
  PRODUCT_ZIP_PATH: "ai-business-automation-blueprint/v1.0/AI-Business-Automation-Blueprint-v1.0.zip",
  DOWNLOAD_TOKEN_SECRET: "local-test-download-secret-0123456789abcdef",
  EMAIL_PROVIDER: "outbox",
  EMAIL_OUTBOX_FILE: `${data}/outbox.jsonl`,
  NEXT_PUBLIC_SITE_URL: `http://localhost:${port}`,
  RATE_LIMIT_DISABLED: "yes",
  // Fake local-only admin login so the diagnostics panel can be tested.
  ADMIN_USER: "owner",
  ADMIN_PASSWORD: "local-test-admin-password",
};

export default defineConfig({
  testDir: "tests/payments",
  globalSetup: "./tests/payments/global-setup.ts",
  timeout: 45_000,
  workers: 1,
  fullyParallel: false,
  reporter: [["list"], ["json", { outputFile: "test-results/payments.json" }]],
  use: {
    baseURL: `http://localhost:${port}`,
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : undefined,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
  ],
  webServer: [
    { command: "node tests/mocks/razorpay-mock.mjs", url: `http://localhost:${mockPort}/health`, reuseExistingServer: false, env: { ...testEnv, MOCK_PORT: String(mockPort) } },
    { command: `npx next start -p ${port}`, port, reuseExistingServer: false, env: testEnv },
  ],
});
