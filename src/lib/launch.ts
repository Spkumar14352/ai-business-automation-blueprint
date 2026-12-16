import "server-only";
import { chapters, product, release } from "@/config/product";
import { policies } from "@/config/site";

/**
 * Centralised launch state.
 *
 * The site runs in pre-launch mode unless ALL of these hold:
 *  1. LAUNCH_MODE=live
 *  2. LAUNCH_OWNER_APPROVED=yes (an explicit, separate owner sign-off)
 *  3. every readiness check below passes
 *
 * If LAUNCH_MODE=live is set but a check fails, the site stays in pre-launch
 * and /admin lists what is missing.
 */

import { localCheckoutEnabled } from "@/lib/payments/central";
export type { LaunchMode } from "./launch-types";
import type { LaunchMode } from "./launch-types";

export interface ReadinessCheck {
  id: string;
  label: string;
  ok: boolean;
}

/**
 * Launch-list sign-up is open only when a database is configured AND the owner
 * switches it on. Until then the UI shows a clear "not open yet" state instead
 * of a form that would fail.
 */
export function isLaunchListOpen(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) && process.env.LAUNCH_LIST_ENABLED === "yes";
}

/** The support form uses the same database; it is shown only when one is configured. */
export function isSupportFormOpen(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/*
 * Live purchase availability depends on these checks AND on release.salesEnabled /
 * release.published (both false in code), AND, at request time, on
 * checkoutAvailability() in src/lib/payments/availability.ts, which refuses
 * live keys anywhere but a live production deployment. These checks cover the
 * India (Razorpay) launch only; International (Gumroad) stays disabled and is
 * reported separately in /admin (internationalCheckout), so it never blocks India.
 */
export function readinessChecks(): ReadinessCheck[] {
  const env = process.env;
  const counts = Object.values(product.counts);
  return [
    { id: "owner", label: "Owner approval recorded (LAUNCH_OWNER_APPROVED=yes)", ok: env.LAUNCH_OWNER_APPROVED === "yes" },
    { id: "published", label: "Product marked published (release.published, owner decision)", ok: release.published },
    { id: "sales", label: "Sales enabled (release.salesEnabled, owner decision)", ok: release.salesEnabled },
    { id: "manifest", label: "All product quantities approved in the manifest", ok: counts.every((c) => c.approved) },
    { id: "chapters", label: "All 14 chapter titles entered from the approved manifest", ok: chapters.every((c) => Boolean(c.title)) },
    { id: "cover", label: "Approved cover image added", ok: Boolean(product.coverImage) },
    { id: "sample", label: "Free sample PDF added", ok: Boolean(product.sample.file) },
    { id: "version", label: "Product version set", ok: Boolean(product.version) },
    { id: "policies", label: "Privacy, terms, refund and licence approved", ok: Object.values(policies.approved).every(Boolean) },
    { id: "support", label: "Support email configured", ok: Boolean(env.NEXT_PUBLIC_SUPPORT_EMAIL) },
    // Payment, delivery and email now run on the central checkout (pay.prodxstore.com), which
    // has its own release gate (pxs_products.sales_enabled). These checks apply only when this
    // site's own local checkout is enabled (local test suite), never on Vercel.
    ...(localCheckoutEnabled() ? localCheckoutChecks(env) : []),
  ];
}

function localCheckoutChecks(env: NodeJS.ProcessEnv): ReadinessCheck[] {
  return [
    {
      id: "razorpay",
      label: "Razorpay keys and webhook secret configured",
      ok: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET && env.RAZORPAY_WEBHOOK_SECRET),
    },
    {
      id: "supabase",
      label: "Supabase service connection configured",
      ok: Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY),
    },
    { id: "delivery", label: "Signed download secret configured", ok: (env.DOWNLOAD_TOKEN_SECRET ?? "").length >= 32 },
    { id: "zip", label: "Private product ZIP path configured (PRODUCT_ZIP_PATH)", ok: Boolean(env.PRODUCT_ZIP_PATH) },
    { id: "email", label: "Transactional email provider configured (EMAIL_PROVIDER=resend, RESEND_API_KEY, EMAIL_FROM)", ok: env.EMAIL_PROVIDER === "resend" && Boolean(env.RESEND_API_KEY && env.EMAIL_FROM) },
    { id: "live-keys", label: "Razorpay LIVE keys in production (rzp_live_)", ok: (env.RAZORPAY_KEY_ID ?? "").startsWith("rzp_live_") },
  ];
}

export function getLaunchMode(): LaunchMode {
  if (process.env.LAUNCH_MODE !== "live") return "prelaunch";
  return readinessChecks().every((c) => c.ok) ? "live" : "prelaunch";
}

export function isLive(): boolean {
  return getLaunchMode() === "live";
}

/** Values shown to visitors: in live mode only approved counts are rendered. */
export function visibleCount(spec: { value: number; approved: boolean }, mode: LaunchMode): number | null {
  if (mode === "live" && !spec.approved) return null;
  return spec.value;
}

/** True only on the real production deployment at the production domain. */
export function isIndexable(): boolean {
  return process.env.VERCEL_ENV === "production" && process.env.ALLOW_INDEXING === "yes";
}

/**
 * Absolute site origin for canonical URLs, Open Graph images, the sitemap and
 * structured data. Set NEXT_PUBLIC_SITE_URL (production:
 * https://ai-business-automation.prodxstore.com). Without it, Vercel builds
 * fall back to the project's production domain or the deployment URL, so a
 * deployed page never points at localhost.
 */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

/**
 * International (USD, Gumroad) checkout. Disabled for the initial India launch:
 * it opens only when a Gumroad URL is set AND INTL_SALES_ENABLED=yes AND the
 * site is live. It is independent of India checkout.
 */
export function internationalCheckout(): { open: boolean; reason: string } {
  if (!process.env.GUMROAD_PRODUCT_URL) return { open: false, reason: "GUMROAD_PRODUCT_URL not set" };
  if (process.env.INTL_SALES_ENABLED !== "yes") return { open: false, reason: "INTL_SALES_ENABLED is not yes" };
  if (!isLive()) return { open: false, reason: "site is not live" };
  return { open: true, reason: "open" };
}
