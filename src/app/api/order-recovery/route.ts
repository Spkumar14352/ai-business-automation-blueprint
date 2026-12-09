import { z } from "zod";
import { product } from "@/config/product";
import { recoverOrder } from "@/lib/delivery";
import { getStore } from "@/lib/store";
import { clientIp, emailSchema, json, rateLimited } from "@/lib/http";

const body = z.object({ email: emailSchema, company: z.string().max(0).optional() });

/** Always answers the same way, so it can't be used to check who bought. */
export async function POST(req: Request) {
  if (rateLimited(`recover:${clientIp(req)}`, 3, 15 * 60_000)) return json({ ok: false, error: "rate_limited" }, 429);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ ok: false, error: "invalid" }, 400);
  if (!getStore()) return json({ ok: false, error: "not_configured" }, 503);
  await recoverOrder(parsed.data.email, product.slug).catch((e) => console.error("[recovery]", (e as Error).message));
  return json({ ok: true });
}
