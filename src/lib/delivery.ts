import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { getStore, type Order } from "@/lib/store";
import type { ClaimResult } from "@/lib/store/types";
import { sendEmail } from "@/lib/email";
import { downloadInstructionsEmail, orderRecoveryEmail } from "@/lib/email/templates";
import { siteUrl } from "@/lib/launch";
import { signedDownloadUrl } from "@/lib/storage";

/**
 * Delivery for direct (Razorpay) purchases.
 *
 * - One grant per paid order. The buyer receives a random 256-bit token; only
 *   its peppered SHA-256 hash is stored.
 * - Claiming a download is atomic (pxd_claim_download): the order must be paid
 *   (or only partially refunded), the grant unrevoked, unexpired and under its
 *   download limit. A full refund revokes access.
 * - The ZIP itself is served through a 60-second signed URL to private storage.
 */

export const GRANT_DAYS = Number(process.env.DOWNLOAD_GRANT_DAYS || 7);
export const GRANT_LIMIT = Number(process.env.DOWNLOAD_GRANT_LIMIT || 5);
const MAX_RECOVERIES = Number(process.env.DOWNLOAD_MAX_RECOVERIES || 3);

export function hashSecret(kind: "download" | "checkout", token: string): string {
  const pepper = process.env.DOWNLOAD_TOKEN_SECRET ?? "";
  return createHash("sha256").update(`${kind}:${pepper}:${token}`).digest("hex");
}

export function newToken(): string {
  return randomBytes(32).toString("base64url");
}

export function orderRef(order: Pick<Order, "id">): string {
  return `PXD-${order.id.replace(/-/g, "").slice(0, 10).toUpperCase()}`;
}

function downloadLink(token: string): string {
  return `${siteUrl()}/download#token=${token}`;
}

/** Create the grant for a newly paid order and email the link. Idempotent per order. */
export async function issueDownloadGrant(order: Order): Promise<void> {
  const store = getStore();
  if (!store) throw new Error("store_unavailable");
  const token = newToken();
  const expires = new Date(Date.now() + GRANT_DAYS * 86_400_000);
  const grant = await store.insertGrant({ order_id: order.id, token_hash: hashSecret("download", token), expires_at: expires.toISOString(), max_downloads: GRANT_LIMIT });
  if (grant === "exists") return; // already fulfilled
  const sent = await sendEmail({ to: order.buyer_email, ...downloadInstructionsEmail({ link: downloadLink(token), expires, limit: GRANT_LIMIT, test: order.test_mode }) });
  if (sent.sent) await store.updateGrant(grant.id, { email_sent_at: new Date().toISOString() });
}

export type DownloadClaim = { ok: true; url: string } | { ok: false; reason: Exclude<ClaimResult, "ok"> | "unavailable" };

export async function claimDownload(token: string, meta: { ip?: string; userAgent?: string }): Promise<DownloadClaim> {
  const store = getStore();
  if (!store || (process.env.DOWNLOAD_TOKEN_SECRET ?? "").length < 32) return { ok: false, reason: "unavailable" };
  // Fetch a signed URL first only for configuration errors; the claim itself is what counts a download.
  const { result } = await store.claimDownload(hashSecret("download", token), meta.ip ?? null, meta.userAgent?.slice(0, 300) ?? null);
  if (result !== "ok") return { ok: false, reason: result };
  const url = await signedDownloadUrl();
  return url ? { ok: true, url } : { ok: false, reason: "unavailable" };
}

/**
 * Order recovery: rotate the token of the newest paid order for this email and
 * send a fresh link. The old link stops working; the download count is kept so
 * recovery can't bypass the limit. Resolves silently either way, so the
 * response never reveals whether an email has bought.
 */
export async function recoverOrder(email: string, slug: string): Promise<void> {
  const store = getStore();
  if (!store) return;
  // Live orders first; test orders only matter on test deployments.
  const order = (await store.findPaidOrder(email, slug, false)) ?? (await store.findPaidOrder(email, slug, true));
  if (!order) return;
  const grant = await store.getGrantByOrder(order.id);
  if (!grant) {
    await issueDownloadGrant(order);
    return;
  }
  if (grant.revoked_at || grant.recovery_count >= MAX_RECOVERIES) return;
  const token = newToken();
  const expires = new Date(Date.now() + GRANT_DAYS * 86_400_000);
  await store.updateGrant(grant.id, { token_hash: hashSecret("download", token), expires_at: expires.toISOString(), recovery_count: grant.recovery_count + 1 });
  await sendEmail({ to: email, ...orderRecoveryEmail({ link: downloadLink(token), expires, remaining: Math.max(0, grant.max_downloads - grant.download_count) }) });
}

export async function revokeAccess(orderId: string): Promise<void> {
  const store = getStore();
  const grant = store ? await store.getGrantByOrder(orderId) : null;
  if (store && grant && !grant.revoked_at) await store.updateGrant(grant.id, { revoked_at: new Date().toISOString() });
}
