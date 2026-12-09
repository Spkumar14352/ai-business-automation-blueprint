import { createHmac } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { APIRequestContext, Page } from "@playwright/test";
import { testEnv } from "../../playwright.payments.config";

export const MOCK = testEnv.RAZORPAY_API_BASE;
export const PRICE = 49900;

export interface StoreFile {
  orders: { id: string; status: string; buyer_email: string; amount_minor: number; currency: string; provider_order_id: string; provider_payment_id: string | null; duplicate_payment_ids: string[]; amount_refunded_minor: number; test_mode: boolean }[];
  events: { event_id: string; processed_at: string | null }[];
  grants: { id: string; order_id: string; expires_at: string; download_count: number; max_downloads: number; revoked_at: string | null; email_sent_at: string | null }[];
  downloads: unknown[];
}
export const readStore = (): StoreFile => (existsSync(testEnv.STORE_FILE) ? JSON.parse(readFileSync(testEnv.STORE_FILE, "utf8")) : { orders: [], events: [], grants: [], downloads: [] });
export const writeStore = (s: StoreFile) => writeFileSync(testEnv.STORE_FILE, JSON.stringify(s, null, 2));

export interface Mail { to: string; subject: string; text: string; html: string }
export const outbox = (): Mail[] =>
  existsSync(testEnv.EMAIL_OUTBOX_FILE) ? readFileSync(testEnv.EMAIL_OUTBOX_FILE, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
export const mailsTo = (email: string) => outbox().filter((m) => m.to === email);
export const linkFrom = (m: Mail) => m.text.match(/https?:\/\/\S+\/download#token=[A-Za-z0-9_-]+/)?.[0] ?? null;

export const uniqueEmail = (tag: string) => `buyer+${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;

export const signPayment = (orderId: string, paymentId: string) =>
  createHmac("sha256", testEnv.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");

export async function registerPayment(request: APIRequestContext, p: { id: string; order_id: string; amount?: number; currency?: string; status: string; amount_refunded?: number; error_code?: string; error_description?: string }) {
  await request.post(`${MOCK}/__payments`, { data: { amount: PRICE, currency: "INR", ...p } });
}

export async function webhook(request: APIRequestContext, body: unknown, eventId: string, opts: { badSignature?: boolean } = {}) {
  const raw = JSON.stringify(body);
  const sig = createHmac("sha256", testEnv.RAZORPAY_WEBHOOK_SECRET).update(raw).digest("hex");
  return request.post("/api/webhooks/razorpay", {
    data: raw,
    headers: { "content-type": "application/json", "x-razorpay-signature": opts.badSignature ? "0".repeat(64) : sig, "x-razorpay-event-id": eventId },
  });
}

export const paymentEvent = (event: string, payment: Record<string, unknown>) => ({ entity: "event", event, payload: { payment: { entity: payment } } });

/** Starts a checkout through the API exactly as the browser does. */
export async function startCheckout(request: APIRequestContext, email: string, extra: Record<string, unknown> = {}) {
  const res = await request.post("/api/checkout", { data: { region: "in", name: "Test Buyer", email, acceptTerms: true, ...extra } });
  const body = await res.json();
  if (res.status() === 200 && !body.orderId) throw new Error(`checkout start failed: ${JSON.stringify(body)}`);
  return { status: res.status(), body };
}

export type FakeOutcome = "success" | "failed" | "dismiss";

/**
 * Replaces Razorpay's checkout.js (an external script) with a stand-in that
 * behaves like the real widget's callbacks. On "success" a captured payment is
 * registered with the API mock and the handler receives a correctly signed
 * response, which the server then verifies like a real one.
 */
export async function fakeRazorpay(page: Page, outcome: FakeOutcome, request: APIRequestContext, paymentStatus = "captured") {
  await page.exposeFunction("__pxdPay", async (orderId: string, amount: number) => {
    const id = `pay_TEST${Date.now()}${Math.floor(Math.random() * 1e6)}`;
    await registerPayment(request, { id, order_id: orderId, amount, status: paymentStatus });
    return { razorpay_order_id: orderId, razorpay_payment_id: id, razorpay_signature: signPayment(orderId, id) };
  });
  const script = `
    window.Razorpay = function (options) {
      var failedCb = null;
      this.on = function (ev, cb) { if (ev === "payment.failed") failedCb = cb; };
      this.open = function () {
        window.__pxdOptions = { key: options.key, amount: options.amount, currency: options.currency, order_id: options.order_id, prefill: options.prefill };
        setTimeout(async function () {
          if (${JSON.stringify(outcome)} === "success") options.handler(await window.__pxdPay(options.order_id, options.amount));
          else if (${JSON.stringify(outcome)} === "failed") { failedCb && failedCb({ error: { code: "BAD_REQUEST_ERROR", description: "Payment failed (test)" } }); options.modal && options.modal.ondismiss && options.modal.ondismiss(); }
          else options.modal.ondismiss();
        }, 50);
      };
    };`;
  await page.route("https://checkout.razorpay.com/v1/checkout.js", (r) => r.fulfill({ contentType: "application/javascript", body: script }));
}

export async function fillCheckout(page: Page, email: string) {
  await page.goto("/checkout");
  await page.getByLabel("Full name").fill("Test Buyer");
  await page.getByLabel("Email for delivery").fill(email);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /pay .* securely/i }).click();
}
