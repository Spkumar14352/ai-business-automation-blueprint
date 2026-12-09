import { z } from "zod";
import { reportFailure } from "@/lib/orders";
import { json } from "@/lib/http";

const body = z.object({
  orderId: z.string().uuid(),
  token: z.string().min(20).max(100),
  code: z.string().max(80).optional(),
  description: z.string().max(300).optional(),
});

/** Checkout reported a failed attempt. Informational: a later capture still completes the order. */
export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ ok: false }, 400);
  const { orderId, token, code, description } = parsed.data;
  return json({ ok: await reportFailure(orderId, token, [code, description].filter(Boolean).join(": ") || "payment_failed") });
}
