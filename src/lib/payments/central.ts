import "server-only";
import { centralCheckout } from "@/config/product";

/**
 * Live-sale status of this product in the central ProdXStore checkout (pxs_products.sales_enabled).
 * Read-only public data. Any error or timeout counts as "not on sale".
 */
export async function centralSalesOpen(): Promise<boolean> {
  try {
    const res = await fetch(centralCheckout.productApi, {
      headers: { apikey: centralCheckout.publishableKey },
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!res.ok) return false;
    const [p] = (await res.json()) as { sales_enabled?: boolean; is_active?: boolean; price_paise?: number }[];
    return Boolean(p?.is_active && p?.sales_enabled && p?.price_paise === 49900);
  } catch {
    return false;
  }
}

/** The site's own Razorpay checkout is retired; it runs only in the local payment test suite. */
export const localCheckoutEnabled = () => process.env.LOCAL_CHECKOUT === "yes" && process.env.VERCEL_ENV === undefined;
