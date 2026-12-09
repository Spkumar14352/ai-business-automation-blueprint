import { z } from "zod";
import { verifyCheckout } from "@/lib/orders";
import { clientIp, json, rateLimited } from "@/lib/http";

const body = z.object({
  orderId: z.string().uuid(),
  token: z.string().min(20).max(100),
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().min(1).max(256),
});

/** Verifies Checkout's success callback, then confirms the payment state with Razorpay. */
export async function POST(req: Request) {
  if (rateLimited(`verify:${clientIp(req)}`, 30, 10 * 60_000)) return json({ ok: false, error: "rate_limited" }, 429);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ ok: false, error: "invalid" }, 400);
  try {
    const r = await verifyCheckout(parsed.data);
    return json(r, r.ok ? 200 : 400);
  } catch (e) {
    console.error("[checkout] verify failed:", (e as Error).message);
    return json({ ok: false, error: "server" }, 502);
  }
}
