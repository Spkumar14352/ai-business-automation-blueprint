"use client";

import { useStore } from "@/components/layout/store-provider";
import { useCheckoutCta } from "./cta";

export function PriceLine({ className = "" }: { className?: string }) {
  const { mode, price, pricing } = useStore();
  const { state } = useCheckoutCta();
  const lead = state === "live" ? "One-time purchase" : state === "test" ? "Test checkout · one-time" : "Planned launch price";
  return (
    <p className={`font-mono text-xs uppercase tracking-[0.1em] text-faint ${className}`}>
      {lead} · <span className="text-paper">{price}</span> {pricing.currency}
      {mode === "prelaunch" && state !== "test" && state !== "live" && <> · not on sale yet</>}
    </p>
  );
}
