"use client";

import { useStore } from "@/components/layout/store-provider";

export function PriceLine({ className = "" }: { className?: string }) {
  const { mode, price, pricing } = useStore();
  return (
    <p className={`font-mono text-xs uppercase tracking-[0.1em] text-faint ${className}`}>
      {mode === "live" ? "One-time purchase" : "Planned launch price"} · <span className="text-paper">{price}</span> {pricing.currency}
      {mode === "prelaunch" && <> · not on sale yet</>}
    </p>
  );
}
