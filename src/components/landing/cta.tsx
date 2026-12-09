"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/components/layout/store-provider";
import { buttonClass } from "@/components/ui/button";

/**
 * The one purchase CTA.
 * - live: checkout for the selected region
 * - pre-launch, launch list open: go to the sign-up form
 * - pre-launch, launch list closed: go to the planned pricing (no dead-end form)
 */
export function PrimaryCta({ size = "lg", showPrice = false, liveLabel = "Get the Complete Blueprint" }: { size?: "md" | "lg"; showPrice?: boolean; liveLabel?: string }) {
  const { mode, price, region, launchListOpen } = useStore();
  const cls = buttonClass("primary", size, size === "lg" ? "max-sm:h-12 max-sm:px-5" : "");
  if (mode === "live") {
    return (
      <Link href={`/checkout?region=${region}`} className={cls}>
        {liveLabel}{showPrice && <span className="font-mono text-sm opacity-80">· {price}</span>}
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    );
  }
  if (launchListOpen) {
    return (
      <Link href="/#launch-list" className={cls}>
        Join the launch list <ArrowRight aria-hidden className="size-4" />
      </Link>
    );
  }
  return (
    <Link href="/#pricing" className={cls}>
      See planned pricing <ArrowRight aria-hidden className="size-4" />
    </Link>
  );
}
