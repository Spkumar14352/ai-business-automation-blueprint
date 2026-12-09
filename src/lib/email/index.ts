import "server-only";
import { appendFileSync } from "node:fs";

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Transactional email (order and request emails only, never marketing).
 *
 * Providers (EMAIL_PROVIDER):
 *  - "resend": sends through the Resend HTTP API with RESEND_API_KEY and
 *    EMAIL_FROM. On non-production deployments it only sends to addresses
 *    listed in EMAIL_TEST_ALLOWLIST (comma-separated), so test orders can be
 *    checked end to end without ever emailing a real customer.
 *  - "outbox": appends messages to EMAIL_OUTBOX_FILE (JSON lines). Local tests
 *    only; refused on Vercel.
 *  - unset: dry run, logs the subject only.
 */
export async function sendEmail(msg: EmailMessage): Promise<{ sent: boolean; reason?: string }> {
  const provider = process.env.EMAIL_PROVIDER;

  if (provider === "outbox" && !process.env.VERCEL_ENV && process.env.EMAIL_OUTBOX_FILE) {
    appendFileSync(process.env.EMAIL_OUTBOX_FILE, JSON.stringify({ ...msg, at: new Date().toISOString() }) + "\n");
    return { sent: true };
  }

  if (provider === "resend") {
    const key = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    if (!key || !from) return dryRun(msg, "resend_not_configured");
    const production = process.env.VERCEL_ENV === "production";
    const allow = (process.env.EMAIL_TEST_ALLOWLIST ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!production && !allow.includes(msg.to.toLowerCase())) return dryRun(msg, "recipient_not_allowlisted");
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [msg.to], subject: msg.subject, text: msg.text, html: msg.html, reply_to: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || undefined }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) {
        console.error(`[email] resend responded ${res.status} for "${msg.subject}"`);
        return { sent: false, reason: `resend_${res.status}` };
      }
      return { sent: true };
    } catch (e) {
      console.error(`[email] resend error for "${msg.subject}":`, (e as Error).message);
      return { sent: false, reason: "resend_error" };
    }
  }

  return dryRun(msg, "no_provider");
}

function dryRun(msg: EmailMessage, reason: string) {
  console.info(`[email:dry-run:${reason}] ${msg.subject}`);
  return { sent: false, reason };
}
