import "server-only";
import { release } from "@/config/product";
import { getLaunchMode, internationalCheckout, readinessChecks } from "@/lib/launch";
import { checkoutAvailability } from "@/lib/payments/availability";
import { pingRazorpay, razorpayKeys } from "@/lib/payments/razorpay";
import { productFileExists, productZipPath, storageConfigured } from "@/lib/storage";
import { getStore } from "@/lib/store";
import { PRODUCT_BUCKET, TABLES, supabaseAdmin } from "@/lib/supabase/server";

/**
 * Owner diagnostics for /admin. Reports names and yes/no states only:
 * no secret value, prefix or length is ever returned.
 */

export type Status = "ok" | "missing" | "error" | "info";
export interface Item { label: string; status: Status; detail?: string }
export interface Group { title: string; items: Item[] }

const has = (k: string) => Boolean(process.env[k]?.trim());
const envItem = (k: string, required = true): Item => ({ label: k, status: has(k) ? "ok" : required ? "missing" : "info", detail: has(k) ? "set" : required ? "not set" : "optional, not set" });

const REASONS: Record<string, string> = {
  not_configured: "Razorpay keys + webhook secret, database, private storage (PRODUCT_ZIP_PATH) and DOWNLOAD_TOKEN_SECRET (32+ chars) must all be set.",
  sales_disabled: "Test keys present but this is production or CHECKOUT_TEST_MODE is not yes; or live keys while sales are disabled.",
  live_keys_blocked: "Live keys refused: live checkout needs production + release flags + live launch mode.",
};

export async function diagnostics(): Promise<{ checkout: Item; groups: Group[]; blockers: string[] }> {
  const a = checkoutAvailability();
  const env = process.env.VERCEL_ENV ?? "local";
  const checkout: Item =
    a.mode === "closed"
      ? { label: `Checkout closed (${a.reason})`, status: "missing", detail: REASONS[a.reason] }
      : { label: a.mode === "test" ? "Test checkout open (Razorpay TEST, no real money)" : "LIVE checkout open", status: "ok", detail: `Environment: ${env}` };

  const keys = razorpayKeys();
  const ping = keys.keyId && keys.keySecret ? await pingRazorpay() : { ok: false, detail: "keys not set" };
  const payment: Group = {
    title: "Payment gateway (Razorpay)",
    items: [
      envItem("RAZORPAY_KEY_ID"),
      envItem("RAZORPAY_KEY_SECRET"),
      envItem("RAZORPAY_WEBHOOK_SECRET"),
      { label: "Key mode", status: keys.keyId ? "info" : "missing", detail: keys.keyId ? (keys.testMode ? "test (rzp_test_)" : "live (rzp_live_)") : "no key" },
      { label: "CHECKOUT_TEST_MODE", status: process.env.CHECKOUT_TEST_MODE === "yes" ? "ok" : "info", detail: process.env.CHECKOUT_TEST_MODE === "yes" ? "yes" : "not yes (test checkout off)" },
      { label: "API authentication", status: ping.ok ? "ok" : keys.keyId ? "error" : "missing", detail: ping.detail },
    ],
  };

  const db = supabaseAdmin();
  const store = getStore();
  let dbItem: Item = { label: "Database connection", status: "missing", detail: "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set" };
  if (db) {
    try {
      const { error } = await db.from(TABLES.orders).select("id", { count: "exact", head: true });
      dbItem = error
        ? { label: "Database connection", status: "error", detail: /does not exist|PGRST205|schema cache/i.test(`${error.code} ${error.message}`) ? "connected, but the migration is not applied (pxd_orders missing)" : "query failed (check URL and service role key)" }
        : { label: "Database connection", status: "ok", detail: "connected, migration tables present" };
    } catch {
      dbItem = { label: "Database connection", status: "error", detail: "unreachable" };
    }
  } else if (store?.driver === "file") {
    dbItem = { label: "Database connection", status: "info", detail: "local file store (tests only)" };
  }
  const database: Group = { title: "Database (Supabase)", items: [envItem("SUPABASE_URL"), envItem("SUPABASE_SERVICE_ROLE_KEY"), dbItem] };

  let zip = false;
  try { zip = await productFileExists(); } catch { zip = false; }
  const storage: Group = {
    title: "Private product storage",
    items: [
      { label: "Bucket", status: "info", detail: PRODUCT_BUCKET },
      envItem("PRODUCT_ZIP_PATH"),
      { label: "Storage driver configured", status: storageConfigured() ? "ok" : "missing" },
      { label: "Product ZIP present at PRODUCT_ZIP_PATH", status: zip ? "ok" : productZipPath() ? "error" : "missing", detail: zip ? "found" : productZipPath() ? "not found in bucket" : "path not set" },
      { label: "DOWNLOAD_TOKEN_SECRET (32+ chars)", status: (process.env.DOWNLOAD_TOKEN_SECRET ?? "").length >= 32 ? "ok" : "missing" },
    ],
  };

  const provider = process.env.EMAIL_PROVIDER ?? "";
  const allow = (process.env.EMAIL_TEST_ALLOWLIST ?? "").split(",").filter((s) => s.trim()).length;
  const email: Group = {
    title: "Transactional email",
    items: [
      { label: "EMAIL_PROVIDER", status: provider === "resend" ? "ok" : "missing", detail: provider || "not set (emails are dry-run logged)" },
      envItem("RESEND_API_KEY"),
      envItem("EMAIL_FROM"),
      { label: "EMAIL_TEST_ALLOWLIST", status: env === "production" ? "info" : allow > 0 ? "ok" : "missing", detail: env === "production" ? "not used in production" : `${allow} address(es); previews only email these` },
    ],
  };

  const site: Group = {
    title: "Site and admin",
    items: [envItem("NEXT_PUBLIC_SITE_URL"), envItem("NEXT_PUBLIC_SUPPORT_EMAIL"), { label: "Launch mode", status: "info", detail: getLaunchMode() }, { label: "International checkout (Gumroad)", status: "info", detail: internationalCheckout().reason }],
  };

  const blockers = [
    ...(release.published ? [] : ["release.published is false (src/config/product.ts, owner decision)"]),
    ...(release.salesEnabled ? [] : ["release.salesEnabled is false (src/config/product.ts, owner decision)"]),
    ...(process.env.LAUNCH_MODE === "live" ? [] : ["LAUNCH_MODE is not live"]),
    ...(env === "production" ? [] : [`this is a ${env} deployment (live checkout runs only in production)`]),
    ...readinessChecks().filter((c) => !c.ok).map((c) => c.label),
  ];

  return { checkout, groups: [payment, database, storage, email, site], blockers: [...new Set(blockers)] };
}
