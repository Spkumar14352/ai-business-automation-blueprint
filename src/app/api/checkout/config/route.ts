import { connection } from "next/server";
import { checkoutAvailability } from "@/lib/payments/availability";
import { formatPrice, regions } from "@/config/pricing";
import { json } from "@/lib/http";

/** Whether checkout can run on this deployment right now, and in which mode. No secrets. */
export async function GET() {
  await connection();
  const a = checkoutAvailability();
  return json({ ...a, price: formatPrice(regions.in), currency: regions.in.currency });
}
