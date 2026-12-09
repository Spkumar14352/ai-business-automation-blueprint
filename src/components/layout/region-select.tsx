"use client";

import { useStore } from "./store-provider";
import { regions, type RegionKey } from "@/config/pricing";

/** Segmented India / International control. A radiogroup for screen readers. */
export function RegionSelect({ compact = false, label = "Pricing region" }: { compact?: boolean; label?: string }) {
  const { region, setRegion } = useStore();
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-[4px] border border-line-2 p-0.5">
      {(Object.keys(regions) as RegionKey[]).map((key) => {
        const active = key === region;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setRegion(key)}
            className={`rounded-[3px] font-mono uppercase tracking-[0.08em] transition-colors ${compact ? "px-2 py-1 text-[0.66rem]" : "px-3.5 py-1.5 text-xs"} ${active ? "bg-paper text-ink" : "text-muted hover:text-paper"}`}
          >
            {compact ? (key === "in" ? "IN ₹" : "Intl $") : `${regions[key].label} · ${regions[key].currency}`}
          </button>
        );
      })}
    </div>
  );
}
