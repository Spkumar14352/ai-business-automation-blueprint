import { connection } from "next/server";
import { checkoutAvailability } from "@/lib/payments/availability";
import { formatPrice, regions } from "@/config/pricing";
import { json } from "@/lib/http";
import { centralCheckout } from "@/config/product";
import { centralSalesOpen, localCheckoutEnabled } from "@/lib/payments/central";

/** Whether checkout can run on this deployment right now, and in which mode. No secrets. */
export async function GET() {
  await connection();
  const base = { price: formatPrice(regions.in), currency: regions.in.currency };
  if (!localCheckoutEnabled()) {
    // Central checkout: buttons link to pay.prodxstore.com; "live" only when it is on sale there.
    const open = await centralSalesOpen();
    return json({ mode: open ? "live" : "closed", reason: open ? undefined : "sales_disabled", provider: "central", url: centralCheckout.url, ...base });
  }
  return json({ ...checkoutAvailability(), provider: "local", url: "/checkout?region=in", ...base });
}
