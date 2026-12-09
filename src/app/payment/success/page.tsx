import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderStatus } from "@/components/checkout/order-status";

export const metadata: Metadata = { title: "Payment confirmation", robots: { index: false } };

export default function PaymentSuccess() {
  return <Suspense fallback={null}><OrderStatus /></Suspense>;
}
