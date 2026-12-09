import "server-only";
import { z } from "zod";

/** Best-effort per-instance rate limit. Use a shared store (e.g. Upstash) before high traffic. */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max: number, windowMs: number): boolean {
  // Automated local test runs only; never honoured on a Vercel deployment.
  if (process.env.RATE_LIMIT_DISABLED === "yes" && !process.env.VERCEL_ENV) return false;
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export const emailSchema = z.string().trim().toLowerCase().email().max(254);

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function ref(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}
