import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { onVercel } from "@/lib/store";

/**
 * Minimal Razorpay REST client (no SDK dependency), following Razorpay
 * Standard Checkout: create an order server-side, open checkout.js with the
 * order id, verify HMAC_SHA256(order_id|payment_id, key_secret), and treat the
 * webhook (HMAC_SHA256(raw_body, webhook_secret)) as the source of truth.
 *
 * Secrets stay on the server. Only RAZORPAY_KEY_ID (public by design) is
 * returned to the browser, and only in the checkout response.
 */

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  status: string;
  receipt?: string;
}

export interface RazorpayPayment {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  amount_refunded?: number;
  email?: string;
  error_code?: string | null;
  error_description?: string | null;
}

export function razorpayKeys() {
  const keyId = process.env.RAZORPAY_KEY_ID ?? "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET ?? "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  return {
    keyId,
    keySecret,
    webhookSecret,
    configured: Boolean(keyId && keySecret && webhookSecret),
    testMode: keyId.startsWith("rzp_test_"),
  };
}

/** API base. Overridable only off Vercel, so tests can point at a local mock. */
function apiBase(): string {
  const override = process.env.RAZORPAY_API_BASE;
  return override && !onVercel() ? override.replace(/\/$/, "") : "https://api.razorpay.com";
}

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const { keyId, keySecret } = razorpayKeys();
  const res = await fetch(`${apiBase()}/v1${path}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`razorpay_${method}_${path.split("/")[1]}_${res.status}`);
  return (await res.json()) as T;
}

export function createOrder(input: { amount: number; currency: string; receipt: string; notes: Record<string, string> }) {
  return call<RazorpayOrder>("POST", "/orders", input);
}

export function fetchPayment(paymentId: string) {
  if (!/^pay_[A-Za-z0-9]+$/.test(paymentId)) throw new Error("razorpay_bad_payment_id");
  return call<RazorpayPayment>("GET", `/payments/${paymentId}`);
}

function hmacHex(secret: string, data: string): string {
  return createHmac("sha256", secret).update(data).digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Checkout handler signature. `orderId` must be the one WE stored, not the browser's. */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
  const { keySecret } = razorpayKeys();
  if (!keySecret) return false;
  return safeEqualHex(hmacHex(keySecret, `${orderId}|${paymentId}`), signature);
}

/** Webhook signature over the exact raw request body. */
export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  const { webhookSecret } = razorpayKeys();
  if (!webhookSecret || !signature) return false;
  return safeEqualHex(hmacHex(webhookSecret, rawBody), signature);
}

/**
 * Admin diagnostics: confirms the configured keys authenticate, with a
 * read-only request (GET /v1/orders?count=1). Never returns key material.
 */
export async function pingRazorpay(): Promise<{ ok: boolean; detail: string }> {
  const k = razorpayKeys();
  if (!k.keyId || !k.keySecret) return { ok: false, detail: "keys not set" };
  try {
    await call<unknown>("GET", "/orders?count=1");
    return { ok: true, detail: `authenticated (${k.testMode ? "test" : "live"} keys)` };
  } catch (e) {
    const m = (e as Error).message;
    return { ok: false, detail: m.endsWith("_401") ? "keys rejected by Razorpay (401)" : "Razorpay API unreachable or error" };
  }
}
