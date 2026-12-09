import { z } from "zod";
import { isRegionKey } from "@/config/pricing";
import { startCheckout } from "@/lib/orders";
import { clientIp, emailSchema, json, rateLimited } from "@/lib/http";

const body = z.object({
  region: z.string().refine(isRegionKey),
  email: emailSchema,
  name: z.string().trim().min(1).max(120),
  /** Buyer accepted the terms, refund policy and licence. Required. */
  acceptTerms: z.literal(true),
});

/**
 * Starts India checkout. The browser sends only region and buyer details,
 * never a price: the amount comes from server config (src/config/pricing.ts).
 */
export async function POST(req: Request) {
  if (rateLimited(`checkout:${clientIp(req)}`, 10, 10 * 60_000)) return json({ error: "rate_limited" }, 429);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid" }, 400);
  try {
    const result = await startCheckout({ email: parsed.data.email, name: parsed.data.name, region: parsed.data.region as "in" | "intl" });
    if (result.kind === "unavailable") return json(result, 409);
    if (result.kind === "already_purchased") return json(result, 409);
    return json(result);
  } catch (e) {
    console.error("[checkout] start failed:", (e as Error).message);
    return json({ error: "server" }, 502);
  }
}
