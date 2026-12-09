import { z } from "zod";
import { cancelCheckout } from "@/lib/orders";
import { json } from "@/lib/http";

const body = z.object({ orderId: z.string().uuid(), token: z.string().min(20).max(100) });

/** The buyer closed Checkout without paying. */
export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ ok: false }, 400);
  return json({ ok: await cancelCheckout(parsed.data.orderId, parsed.data.token) });
}
