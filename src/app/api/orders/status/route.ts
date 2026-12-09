import { z } from "zod";
import { getOrderStatus } from "@/lib/orders";
import { clientIp, json, rateLimited } from "@/lib/http";

const body = z.object({ orderId: z.string().uuid(), token: z.string().min(20).max(100) });

/** Order status for the browser that started the checkout (it holds the checkout token). */
export async function POST(req: Request) {
  if (rateLimited(`status:${clientIp(req)}`, 120, 10 * 60_000)) return json({ error: "rate_limited" }, 429);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid" }, 400);
  const status = await getOrderStatus(parsed.data.orderId, parsed.data.token);
  return status ? json(status) : json({ error: "not_found" }, 404);
}
