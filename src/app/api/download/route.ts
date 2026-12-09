import { z } from "zod";
import { claimDownload } from "@/lib/delivery";
import { clientIp, json, rateLimited } from "@/lib/http";

const body = z.object({ token: z.string().min(20).max(200) });

/** Claims one download for a valid token and returns a 60-second URL to the private ZIP. */
export async function POST(req: Request) {
  const ip = clientIp(req);
  if (rateLimited(`download:${ip}`, 20, 10 * 60_000)) return json({ ok: false, reason: "rate_limited" }, 429);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ ok: false, reason: "not_found" }, 400);
  try {
    const result = await claimDownload(parsed.data.token, { ip, userAgent: req.headers.get("user-agent") ?? undefined });
    return json(result, result.ok ? 200 : result.reason === "unavailable" ? 503 : 403);
  } catch (e) {
    console.error("[download] claim failed:", (e as Error).message);
    return json({ ok: false, reason: "unavailable" }, 503);
  }
}
