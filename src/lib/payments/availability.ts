import "server-only";
import { release } from "@/config/product";
import { isLive } from "@/lib/launch";
import { getStore } from "@/lib/store";
import { storageConfigured } from "@/lib/storage";
import { razorpayKeys } from "./razorpay";
import { localCheckoutEnabled } from "./central";

export type CheckoutAvailability =
  | { mode: "live" | "test" }
  | { mode: "closed"; reason: "sales_disabled" | "not_configured" | "live_keys_blocked" | "central_checkout" };

/**
 * Decides, at request time, whether India (Razorpay) checkout can run.
 *
 * LIVE (real money) needs ALL of: production deployment, live keys,
 * release.salesEnabled=true, release.published=true and launch mode "live"
 * (owner approval + every readiness check). Nothing in code enables this.
 *
 * TEST needs: a non-production deployment, rzp_test_ keys and
 * CHECKOUT_TEST_MODE=yes. Test mode never takes real money and works while
 * sales_enabled=false, so the full flow can be verified on a preview.
 *
 * Live keys on a non-live setup are refused outright, so a misconfigured
 * preview can never charge a real card.
 */
export function checkoutAvailability(): CheckoutAvailability {
  // Payments moved to the central ProdXStore checkout (pay.prodxstore.com). This site's own
  // Razorpay flow stays off everywhere except the local payment test suite.
  if (!localCheckoutEnabled()) return { mode: "closed", reason: "central_checkout" };
  const keys = razorpayKeys();
  const ready = keys.configured && getStore() !== null && storageConfigured() && (process.env.DOWNLOAD_TOKEN_SECRET ?? "").length >= 32;
  if (!ready) return { mode: "closed", reason: "not_configured" };

  const production = process.env.VERCEL_ENV === "production";
  if (keys.testMode) {
    return !production && process.env.CHECKOUT_TEST_MODE === "yes" ? { mode: "test" } : { mode: "closed", reason: "sales_disabled" };
  }
  if (production && release.salesEnabled && release.published && isLive()) return { mode: "live" };
  return { mode: "closed", reason: release.salesEnabled ? "live_keys_blocked" : "sales_disabled" };
}
