import { handleWebhook } from "@/lib/orders";

/**
 * Razorpay webhook. In the Razorpay Dashboard (Test mode first) point a webhook
 * at /api/webhooks/razorpay with the RAZORPAY_WEBHOOK_SECRET and subscribe to:
 * payment.authorized, payment.captured, payment.failed, order.paid, refund.processed.
 * The signature is checked against the RAW body, so it is read with text().
 */
export async function POST(req: Request) {
  const raw = await req.text();
  try {
    const status = await handleWebhook(raw, req.headers.get("x-razorpay-signature"), req.headers.get("x-razorpay-event-id"));
    return new Response(null, { status });
  } catch (e) {
    console.error("[webhook] razorpay handler error:", (e as Error).message);
    return new Response(null, { status: 500 }); // Razorpay retries
  }
}
