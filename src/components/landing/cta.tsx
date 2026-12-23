"use client";

import { ArrowRight, FlaskConical } from "lucide-react";
import { useStore, type CheckoutState } from "@/components/layout/store-provider";
import { buttonClass } from "@/components/ui/button";

/**
 * Label and target for every purchase button. All buttons go to the central ProdXStore checkout
 * (pay.prodxstore.com/checkout/ai-business-automation-blueprint), which alone decides price and sale.
 *  - live:   "Buy Now — ₹499" (the product is on sale in the central checkout)
 *           Also shown while the status loads or is unavailable on a launched site (see lib/checkout-state.ts)
 *  - closed, or loading in pre-launch: "Checkout — ₹499", with "not on sale yet" shown beside it
 *  - test:   local payment test suite only (LOCAL_CHECKOUT=yes), never on Vercel
 */
export function useCheckoutCta(): { state: CheckoutState; label: string; short: string; href: string; open: boolean } {
  const { checkout, checkoutUrl, indiaPrice } = useStore();
  if (checkout === "test") return { state: checkout, label: `Test Checkout — ${indiaPrice}`, short: "Test Checkout", href: checkoutUrl, open: true };
  if (checkout === "live") return { state: checkout, label: `Buy Now — ${indiaPrice}`, short: "Buy Now", href: checkoutUrl, open: true };
  return { state: checkout, label: `Checkout — ${indiaPrice}`, short: "Checkout", href: checkoutUrl, open: false };
}

/** The one purchase CTA. `note` adds the test-mode line under the button. */
export function PrimaryCta({ size = "lg", note = false, className = "" }: { size?: "md" | "lg"; note?: boolean; className?: string; showPrice?: boolean }) {
  const cta = useCheckoutCta();
  const cls = buttonClass("primary", size, `${size === "lg" ? "max-sm:h-12 max-sm:px-5" : ""} ${className}`);
  return (
    <>
      <a href={cta.href} className={cls} data-checkout-state={cta.state} data-testid="purchase-cta">
        {cta.label} <ArrowRight aria-hidden className="size-4" />
      </a>
      {note && cta.state === "test" && <TestModeNote />}
      {note && !cta.open && <NotOnSaleNote />}
    </>
  );
}

export function NotOnSaleNote({ className = "" }: { className?: string }) {
  return (
    <p className={`order-last basis-full text-xs text-faint ${className}`} role="note">
      Not on sale yet. Checkout opens at launch on pay.prodxstore.com.
    </p>
  );
}

export function TestModeNote({ className = "" }: { className?: string }) {
  return (
    <p className={`order-last flex basis-full items-center gap-1.5 text-xs text-warning ${className}`} role="note">
      <FlaskConical aria-hidden className="size-3.5" /> Razorpay test mode: no real money will be charged.
    </p>
  );
}
