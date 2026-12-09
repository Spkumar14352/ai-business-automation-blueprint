import { z } from "zod";
import { supabaseAdmin, TABLES } from "@/lib/supabase/server";
import { clientIp, emailSchema, json, rateLimited } from "@/lib/http";
import { isRegionKey } from "@/config/pricing";
import { sendEmail } from "@/lib/email";
import { isLaunchListOpen } from "@/lib/launch";
import { interestConfirmationEmail } from "@/lib/email/templates";

const body = z.object({
  email: emailSchema,
  region: z.string().optional(),
  /** Separate, explicit opt-in for product updates. Default false. */
  marketingConsent: z.boolean().default(false),
  source: z.enum(["prelaunch", "sample", "final-cta"]).default("prelaunch"),
  /** Honeypot: real users never fill this. */
  company: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  if (rateLimited(`interest:${clientIp(req)}`, 5, 10 * 60_000)) return json({ error: "rate_limited" }, 429);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid" }, 400);
  const { email, region, marketingConsent, source } = parsed.data;

  // Closed until a database is configured and LAUNCH_LIST_ENABLED=yes.
  if (!isLaunchListOpen()) return json({ error: "not_configured" }, 503);
  const db = supabaseAdmin();
  // Phase 1: no database is connected yet, so say so instead of pretending to save.
  if (!db) return json({ error: "not_configured" }, 503);
  const { error } = await db.from(TABLES.interest).upsert(
    {
      email,
      region: isRegionKey(region) ? region : null,
      marketing_consent: marketingConsent,
      consent_recorded_at: marketingConsent ? new Date().toISOString() : null,
      source,
    },
    { onConflict: "email" },
  );
  if (error) return json({ error: "server" }, 500);
  await sendEmail({ to: email, ...interestConfirmationEmail() });
  return json({ ok: true, stored: true });
}
