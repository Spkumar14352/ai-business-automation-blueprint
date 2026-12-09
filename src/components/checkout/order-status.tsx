"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { CircleCheck, Clock, CircleX, Mail } from "lucide-react";
import { StatusPage } from "@/components/ui/status-page";
import { ButtonLink } from "@/components/ui/button";
import { loadCheckout, postJson } from "./session";

interface Status { status: string; reference: string; amount: string; email: string; testMode: boolean; deliveryEmailSent: boolean }

/**
 * Shows the order's state as the SERVER sees it. Arriving at this URL proves
 * nothing: an order is shown as paid only when the server has verified the
 * payment with Razorpay (callback signature + payment state, or signed webhook).
 */
export function OrderStatus() {
  const params = useSearchParams();
  const orderId = params.get("order") ?? "";
  const token = useSyncExternalStore(noopSubscribe, () => (orderId ? loadCheckout(orderId) : null), () => undefined);
  const [fetched, setStatus] = useState<Status | null | "missing">(null);
  const status = token === null ? "missing" : fetched;

  useEffect(() => {
    if (!token) return;
    let stop = false;
    let tries = 0;
    async function poll() {
      const r = await postJson<Status>("/api/orders/status", { orderId, token });
      if (stop) return;
      if (r.status !== 200 || !r.data) { setStatus("missing"); return; }
      setStatus(r.data);
      // Wait for the webhook/capture if the payment is still being confirmed.
      if (["created", "authorized"].includes(r.data.status) && tries++ < 20) setTimeout(poll, 3000);
    }
    poll();
    return () => { stop = true; };
  }, [orderId, token]);

  if (status === null) return <StatusPage icon={Clock} eyebrow="Payment" title="Confirming your payment…">Checking your order with the payment provider.</StatusPage>;

  if (status === "missing") {
    return (
      <StatusPage icon={Mail} eyebrow="Payment confirmation" title="Check your email" actions={<><ButtonLink href="/order-recovery">Resend my download link</ButtonLink><ButtonLink href="/support" variant="secondary">Contact support</ButtonLink></>}>
        We can only show order details in the browser tab that started the checkout. If your payment went through, your confirmation and download link are on their way to your email.
      </StatusPage>
    );
  }

  const test = status.testMode ? <p className="mb-3 font-mono text-xs uppercase tracking-[0.1em] text-warning" data-testid="test-order">Test mode order · no real money charged</p> : null;

  if (status.status === "paid") {
    return (
      <StatusPage icon={CircleCheck} tone="success" eyebrow="Payment confirmed" title="Thank you. Your order is confirmed." actions={<><ButtonLink href="/order-recovery" variant="secondary">Didn&apos;t get the email?</ButtonLink><ButtonLink href="/support" variant="ghost">Get help</ButtonLink></>}>
        {test}
        <p>Order <strong className="text-paper" data-testid="order-ref">{status.reference}</strong> · {status.amount} paid.</p>
        <p className="mt-3">Your private download link has been sent to <strong className="text-paper">{status.email}</strong>. It expires after a set time; you can always request a fresh one from order recovery.</p>
      </StatusPage>
    );
  }

  if (["created", "authorized"].includes(status.status)) {
    return (
      <StatusPage icon={Clock} tone="warning" eyebrow="Payment" title="Payment is being confirmed" actions={<ButtonLink href="/support" variant="secondary">Contact support</ButtonLink>}>
        {test}
        Order {status.reference}. Your bank or Razorpay hasn&apos;t confirmed the payment yet. This page updates automatically, and we&apos;ll email you as soon as it&apos;s confirmed. Please don&apos;t pay again.
      </StatusPage>
    );
  }

  return (
    <StatusPage icon={CircleX} tone="error" eyebrow="Payment" title="This order isn't paid" actions={<><ButtonLink href="/checkout">Try again</ButtonLink><ButtonLink href="/support" variant="secondary">Contact support</ButtonLink></>}>
      {test}
      Order {status.reference} is marked <strong className="text-paper">{status.status.replace("_", " ")}</strong>. If money left your account, contact support with this reference.
    </StatusPage>
  );
}

const noopSubscribe = () => () => {};

export function PaymentFailedMessage() {
  const params = useSearchParams();
  const cancelled = params.get("reason") === "cancelled";
  return (
    <StatusPage icon={CircleX} tone={cancelled ? "warning" : "error"} eyebrow="Payment" title={cancelled ? "Payment cancelled" : "Payment not completed"} actions={<><ButtonLink href="/checkout">Try again</ButtonLink><ButtonLink href="/support" variant="secondary">Contact support</ButtonLink></>}>
      {cancelled
        ? "You closed the payment window, so no payment was taken. You can try again whenever you're ready."
        : "Your payment didn't go through and the order wasn't completed. If money left your account, it is usually returned automatically by your bank; contact support with the payment reference from your bank or payment app if it isn't."}
    </StatusPage>
  );
}
