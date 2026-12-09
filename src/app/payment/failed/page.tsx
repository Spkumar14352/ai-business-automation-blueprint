import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentFailedMessage } from "@/components/checkout/order-status";

export const metadata: Metadata = { title: "Payment not completed", robots: { index: false } };

export default function PaymentFailed() {
  return <Suspense fallback={null}><PaymentFailedMessage /></Suspense>;
}
