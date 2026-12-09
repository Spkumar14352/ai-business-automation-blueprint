"use client";

import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";
import { useStore, type CheckoutState } from "@/components/layout/store-provider";
import { buttonClass } from "@/components/ui/button";

export const CHECKOUT_HREF = "/checkout?region=in";

/**
 * Label and target for every purchase button, from the server-decided checkout state.
 *  - test:   "Test Checkout — ₹499" → India checkout (Razorpay TEST, no real money)
 *  - live:   "Buy Now — ₹499" → India checkout (only after every release gate passes)
 *  - closed / loading: not-on-sale state → launch list (if open) or planned pricing
 */
export function useCheckoutCta(): { state: CheckoutState; label: string; short: string; href: string; open: boolean } {
  const { checkout, indiaPrice, launchListOpen } = useStore();
  if (checkout === "test") return { state: checkout, label: `Test Checkout — ${indiaPrice}`, short: "Test Checkout", href: CHECKOUT_HREF, open: true };
  if (checkout === "live") return { state: checkout, label: `Buy Now — ${indiaPrice}`, short: "Buy Now", href: CHECKOUT_HREF, open: true };
  if (launchListOpen) return { state: checkout, label: "Join the launch list", short: "Launch list", href: "/#launch-list", open: false };
  return { state: checkout, label: "See planned pricing", short: "See pricing", href: "/#pricing", open: false };
}

/** The one purchase CTA. `note` adds the test-mode line under the button. */
export function PrimaryCta({ size = "lg", note = false, className = "" }: { size?: "md" | "lg"; note?: boolean; className?: string; showPrice?: boolean }) {
  const cta = useCheckoutCta();
  const cls = buttonClass("primary", size, `${size === "lg" ? "max-sm:h-12 max-sm:px-5" : ""} ${className}`);
  return (
    <>
      <Link href={cta.href} className={cls} data-checkout-state={cta.state} data-testid="purchase-cta">
        {cta.label} <ArrowRight aria-hidden className="size-4" />
      </Link>
      {note && cta.state === "test" && <TestModeNote />}
    </>
  );
}

export function TestModeNote({ className = "" }: { className?: string }) {
  return (
    <p className={`order-last flex basis-full items-center gap-1.5 text-xs text-warning ${className}`} role="note">
      <FlaskConical aria-hidden className="size-3.5" /> Razorpay test mode: no real money will be charged.
    </p>
  );
}
