import "server-only";
import { cacheLife } from "next/cache";
import { centralCheckout } from "@/config/product";

/**
 * Live-sale status of this product in the central ProdXStore checkout (pxs_products.sales_enabled).
 * Read-only public data. null means the checkout did not answer (error or timeout),
 * which is different from an explicit "not on sale".
 */
export async function centralSalesOpen(): Promise<boolean | null> {
  try {
    const res = await fetch(centralCheckout.productApi, {
      headers: { apikey: centralCheckout.publishableKey },
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const [p] = (await res.json()) as { sales_enabled?: boolean; is_active?: boolean; price_paise?: number }[];
    return Boolean(p?.is_active && p?.sales_enabled && p?.price_paise === 49900);
  } catch {
    return null;
  }
}

/** The site's own Razorpay checkout is retired; it runs only in the local payment test suite. */
export const localCheckoutEnabled = () => process.env.LOCAL_CHECKOUT === "yes" && process.env.VERCEL_ENV === undefined;

export type CentralAddon = { id: string; title: string; description: string | null; price_paise: number; product_name: string };

/**
 * Optional checkout add-ons the central checkout offers right now for live buyers (pxs-checkout "offers").
 * Public data, cached for 5 minutes. Any error or timeout counts as "no add-on", so the section stays hidden,
 * and that result is kept for only a minute so the section comes back quickly.
 */
export async function centralAddons(): Promise<CentralAddon[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const none = (): CentralAddon[] => {
    cacheLife({ stale: 30, revalidate: 60, expire: 300 });
    return [];
  };
  try {
    const res = await fetch(centralCheckout.offersApi, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: centralCheckout.publishableKey },
      body: JSON.stringify({ action: "offers", slug: "ai-business-automation-blueprint" }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return none();
    const data = (await res.json()) as { sales_open?: boolean; offers?: CentralAddon[] };
    if (data.sales_open === false || !Array.isArray(data.offers)) return none();
    return data.offers.filter((o) => o && typeof o.price_paise === "number" && o.price_paise > 0 && typeof o.product_name === "string");
  } catch {
    return none();
  }
}
