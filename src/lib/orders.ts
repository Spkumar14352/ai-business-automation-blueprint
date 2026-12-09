import "server-only";
import { product } from "@/config/product";
import { formatPrice, regions } from "@/config/pricing";
import { getStore, type Order, type Store } from "@/lib/store";
import { sendEmail } from "@/lib/email";
import { purchaseConfirmationEmail, refundProcessedEmail } from "@/lib/email/templates";
import { hashSecret, issueDownloadGrant, newToken, orderRef, revokeAccess } from "@/lib/delivery";
import { checkoutAvailability } from "@/lib/payments/availability";
import {
  createOrder,
  fetchPayment,
  razorpayKeys,
  verifyPaymentSignature,
  verifyWebhookSignature,
  type RazorpayPayment,
} from "@/lib/payments/razorpay";

/**
 * Order lifecycle for India (Razorpay). Prices come only from server config.
 *
 *   created ──verify/webhook──▶ authorized ──capture──▶ paid ──refund──▶ refunded / partially_refunded
 *      │ └─dismiss─▶ cancelled      (a later successful attempt on the same Razorpay order still → paid)
 *      └─failure─▶ failed
 *   amount_mismatch: captured amount/currency differed from our order (never fulfilled)
 *   duplicate: a second order for a buyer who already has a paid one (flagged for refund)
 *
 * Fulfilment (grant + emails) happens exactly once: only the update that moves
 * an order INTO "paid" fulfils, and that update is conditional on the old status.
 */

const OPEN_ORDER_REUSE_MS = 30 * 60_000;

export type StartResult =
  | { kind: "razorpay"; keyId: string; razorpayOrderId: string; amountMinor: number; currency: string; orderId: string; checkoutToken: string; testMode: boolean; prefill: { name: string; email: string }; description: string }
  | { kind: "already_purchased" }
  | { kind: "unavailable"; reason: string };

export async function startCheckout(input: { email: string; name: string; region: "in" | "intl" }): Promise<StartResult> {
  const availability = checkoutAvailability();
  if (availability.mode === "closed") return { kind: "unavailable", reason: availability.reason };
  if (input.region !== "in") return { kind: "unavailable", reason: "region_not_supported" };
  const store = getStore()!;
  const testMode = availability.mode === "test";
  const pricing = regions.in;
  const email = input.email.toLowerCase();

  if (await store.findPaidOrder(email, product.slug, testMode)) return { kind: "already_purchased" };

  const checkoutToken = newToken();
  const tokenHash = hashSecret("checkout", checkoutToken);
  const now = new Date().toISOString();

  // Reuse a recent unpaid order (same price) so repeated clicks don't create many Razorpay orders.
  const open = await store.findOpenOrder(email, product.slug, testMode, new Date(Date.now() - OPEN_ORDER_REUSE_MS).toISOString());
  let order: Order;
  if (open && open.provider_order_id && open.amount_minor === pricing.amountMinor && open.currency === pricing.currency) {
    const updated = await store.updateOrder(open.id, { checkout_token_hash: tokenHash, buyer_name: input.name, terms_accepted_at: now }, ["created"]);
    if (!updated || updated === "conflict") return { kind: "unavailable", reason: "retry" };
    order = updated;
  } else {
    order = await store.insertOrder({
      product_slug: product.slug,
      region: "in",
      provider: "razorpay",
      currency: pricing.currency,
      amount_minor: pricing.amountMinor,
      buyer_email: email,
      buyer_name: input.name,
      test_mode: testMode,
      checkout_token_hash: tokenHash,
      terms_accepted_at: now,
    });
    const rzp = await createOrder({
      amount: pricing.amountMinor,
      currency: pricing.currency,
      receipt: orderRef(order),
      notes: { internal_order_id: order.id, product: product.slug },
    });
    if (rzp.amount !== pricing.amountMinor || rzp.currency !== pricing.currency) throw new Error("razorpay_order_amount_mismatch");
    const withId = await store.updateOrder(order.id, { provider_order_id: rzp.id }, ["created"]);
    if (!withId || withId === "conflict") throw new Error("order_link_failed");
    order = withId;
  }

  return {
    kind: "razorpay",
    keyId: razorpayKeys().keyId,
    razorpayOrderId: order.provider_order_id!,
    amountMinor: order.amount_minor,
    currency: order.currency,
    orderId: order.id,
    checkoutToken,
    testMode,
    prefill: { name: input.name, email },
    description: `${product.name} (${product.edition})`,
  };
}

/** Loads an order only for the browser holding its checkout token. */
async function orderForToken(store: Store, orderId: string, token: string): Promise<Order | null> {
  const order = await store.getOrder(orderId);
  if (!order || !order.checkout_token_hash) return null;
  return order.checkout_token_hash === hashSecret("checkout", token) ? order : null;
}

export interface PublicOrderStatus {
  status: Order["status"];
  reference: string;
  amount: string;
  email: string;
  testMode: boolean;
  deliveryEmailSent: boolean;
}

function maskEmail(e: string): string {
  const [u, d] = e.split("@");
  return `${u.slice(0, 2)}${"•".repeat(Math.max(1, u.length - 2))}@${d}`;
}

function amountLabel(order: Pick<Order, "amount_minor" | "currency">): string {
  return formatPrice({ ...regions.in, amountMinor: order.amount_minor, currency: order.currency as "INR" });
}

export async function getOrderStatus(orderId: string, token: string): Promise<PublicOrderStatus | null> {
  const store = getStore();
  if (!store) return null;
  const order = await orderForToken(store, orderId, token);
  if (!order) return null;
  const grant = order.status === "paid" ? await store.getGrantByOrder(order.id) : null;
  return {
    status: order.status,
    reference: orderRef(order),
    amount: amountLabel(order),
    email: maskEmail(order.buyer_email),
    testMode: order.test_mode,
    deliveryEmailSent: Boolean(grant?.email_sent_at),
  };
}

/** Browser callback after Checkout's success handler. Signature is checked against OUR stored order id. */
export async function verifyCheckout(input: { orderId: string; token: string; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
  const store = getStore();
  if (!store) return { ok: false as const, error: "unavailable" };
  const order = await orderForToken(store, input.orderId, input.token);
  if (!order || order.provider_order_id !== input.razorpay_order_id) return { ok: false as const, error: "not_found" };
  if (!verifyPaymentSignature(order.provider_order_id, input.razorpay_payment_id, input.razorpay_signature)) {
    return { ok: false as const, error: "bad_signature" };
  }
  // The signature proves authenticity; the payment's server-side state decides fulfilment.
  const payment = await fetchPayment(input.razorpay_payment_id);
  await applyPayment(store, order, payment);
  const status = await getOrderStatus(order.id, input.token);
  return { ok: true as const, status };
}

/** Checkout closed without paying. Only an unpaid "created" order can be cancelled. */
export async function cancelCheckout(orderId: string, token: string): Promise<boolean> {
  const store = getStore();
  if (!store) return false;
  const order = await orderForToken(store, orderId, token);
  if (!order) return false;
  await store.updateOrder(order.id, { status: "cancelled" }, ["created"]);
  return true;
}

/** Client-reported failure. Informational only: a later capture still wins. */
export async function reportFailure(orderId: string, token: string, reason: string): Promise<boolean> {
  const store = getStore();
  if (!store) return false;
  const order = await orderForToken(store, orderId, token);
  if (!order) return false;
  await store.updateOrder(order.id, { status: "failed", failure_reason: reason.slice(0, 300) }, ["created", "cancelled"]);
  return true;
}

/**
 * Apply a payment's authoritative state (from the Razorpay API or a signed
 * webhook) to our order. Safe to call any number of times.
 */
async function applyPayment(store: Store, order: Order, payment: RazorpayPayment): Promise<void> {
  if (payment.order_id !== order.provider_order_id) return;

  if (payment.status === "captured") {
    if (payment.amount !== order.amount_minor || payment.currency !== order.currency) {
      await store.updateOrder(order.id, { status: "amount_mismatch", provider_payment_id: payment.id }, ["created", "authorized", "failed", "cancelled"]);
      return;
    }
    if (order.status === "paid") {
      if (order.provider_payment_id && order.provider_payment_id !== payment.id && !order.duplicate_payment_ids.includes(payment.id)) {
        // A second captured payment on an already-paid order: keep it on record for refund.
        await store.updateOrder(order.id, { duplicate_payment_ids: [...order.duplicate_payment_ids, payment.id] }, ["paid"]);
        console.warn(`[orders] duplicate payment ${payment.id} on ${orderRef(order)}: refund it in the Razorpay dashboard`);
      }
      return;
    }
    const updated = await store.updateOrder(
      order.id,
      { status: "paid", provider_payment_id: payment.id, paid_at: new Date().toISOString(), failure_reason: null },
      ["created", "authorized", "failed", "cancelled"],
    );
    if (updated === "conflict") {
      // The buyer already owns a paid order (two checkouts paid in parallel). Flag for refund; no second delivery.
      await store.updateOrder(order.id, { status: "duplicate", provider_payment_id: payment.id }, ["created", "authorized", "failed", "cancelled"]);
      console.warn(`[orders] ${orderRef(order)} is a duplicate purchase (${payment.id}): refund it in the Razorpay dashboard`);
      return;
    }
    if (updated) await fulfil(updated, payment.id);
    return;
  }

  if (payment.status === "authorized") {
    await store.updateOrder(order.id, { status: "authorized", provider_payment_id: payment.id }, ["created", "failed", "cancelled"]);
  } else if (payment.status === "failed") {
    const reason = [payment.error_code, payment.error_description].filter(Boolean).join(": ") || "payment_failed";
    await store.updateOrder(order.id, { status: "failed", failure_reason: reason.slice(0, 300) }, ["created", "cancelled", "authorized"]);
  }
}

async function fulfil(order: Order, paymentId: string): Promise<void> {
  // Confirmation email first; the grant email carries the link. A failed email
  // never blocks the grant: the buyer can always use order recovery.
  await sendEmail({ to: order.buyer_email, ...purchaseConfirmationEmail({ orderRef: orderRef(order), amount: amountLabel(order), paymentId, test: order.test_mode }) });
  await issueDownloadGrant(order);
}

interface WebhookBody {
  event: string;
  payload?: {
    payment?: { entity?: RazorpayPayment };
    refund?: { entity?: { id: string; payment_id: string; amount: number; currency: string; status: string } };
    order?: { entity?: { id: string } };
  };
}

/** Razorpay webhook. Returns the HTTP status (2xx = don't retry). */
export async function handleWebhook(rawBody: string, signature: string | null, eventIdHeader: string | null): Promise<number> {
  const store = getStore();
  if (!store || !razorpayKeys().configured) return 503;
  if (!verifyWebhookSignature(rawBody, signature)) return 400;

  let body: WebhookBody;
  try {
    body = JSON.parse(rawBody) as WebhookBody;
  } catch {
    return 400;
  }
  const payment = body.payload?.payment?.entity;
  const refund = body.payload?.refund?.entity;
  const eventId = eventIdHeader || `${body.event}:${refund?.id ?? payment?.id ?? "unknown"}`;

  // Idempotency: each event id is processed once. An event recorded but not
  // finished (e.g. a crash mid-way) is processed again; every step is idempotent.
  const state = await store.recordEvent("razorpay", eventId, body.event, body);
  if (state === "processed") return 200;

  const providerOrderId = payment?.order_id ?? body.payload?.order?.entity?.id;
  const order = providerOrderId ? await store.findOrderByProviderOrderId(providerOrderId) : null;
  if (order) {
    switch (body.event) {
      case "payment.captured":
      case "order.paid":
      case "payment.authorized":
      case "payment.failed":
        if (payment) await applyPayment(store, order, payment);
        break;
      case "refund.processed":
        if (refund) await applyRefund(store, order, refund, payment);
        break;
      default:
        break; // recorded for audit; no action
    }
  }
  await store.markEventProcessed("razorpay", eventId);
  return 200;
}

async function applyRefund(
  store: Store,
  order: Order,
  refund: { payment_id: string; amount: number },
  payment: RazorpayPayment | undefined,
): Promise<void> {
  // Refunds of a flagged duplicate payment don't affect the buyer's access.
  if (order.duplicate_payment_ids.includes(refund.payment_id)) return;
  if (refund.payment_id !== order.provider_payment_id) return;
  if (order.status === "duplicate") {
    // The duplicate order never had access; just record that it was refunded.
    await store.updateOrder(order.id, { status: "refunded", amount_refunded_minor: refund.amount }, ["duplicate"]);
    return;
  }
  if (!["paid", "partially_refunded"].includes(order.status)) return;

  const total = payment?.amount_refunded ?? order.amount_refunded_minor + refund.amount;
  const full = total >= order.amount_minor;
  const updated = await store.updateOrder(order.id, { status: full ? "refunded" : "partially_refunded", amount_refunded_minor: total }, ["paid", "partially_refunded"]);
  if (!updated || updated === "conflict") return;
  if (full) await revokeAccess(order.id);
  await sendEmail({ to: order.buyer_email, ...refundProcessedEmail({ orderRef: orderRef(order), amount: amountLabel({ amount_minor: refund.amount, currency: order.currency }), full }) });
}
