import { z } from "zod";
import { supabaseAdmin, TABLES } from "@/lib/supabase/server";
import { clientIp, emailSchema, json, rateLimited, ref } from "@/lib/http";
import { sendEmail } from "@/lib/email";
import { supportAcknowledgementEmail } from "@/lib/email/templates";

const body = z.object({
  name: z.string().trim().min(1).max(120),
  email: emailSchema,
  topic: z.enum(["order", "download", "product", "refund", "other"]),
  message: z.string().trim().min(10).max(4000),
  orderRef: z.string().trim().max(64).optional(),
  company: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  if (rateLimited(`support:${clientIp(req)}`, 5, 10 * 60_000)) return json({ error: "rate_limited" }, 429);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid" }, 400);
  const reference = ref("PXD");
  const db = supabaseAdmin();
  if (!db) return json({ error: "not_configured" }, 503);
  const { company: _hp, orderRef, ...rest } = parsed.data;
  void _hp;
  const { error } = await db.from(TABLES.support).insert({ ...rest, order_ref: orderRef ?? null, reference });
  if (error) return json({ error: "server" }, 500);
  await sendEmail({ to: parsed.data.email, ...supportAcknowledgementEmail(reference) });
  return json({ ok: true, reference, stored: true });
}
