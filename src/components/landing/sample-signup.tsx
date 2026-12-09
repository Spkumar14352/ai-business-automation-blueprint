"use client";

import { useStore } from "@/components/layout/store-provider";
import { InterestForm } from "./interest-form";

/** Optional updates sign-up beside the sample. Hidden entirely while the launch list is closed. */
export function SampleSignup({ available }: { available: boolean }) {
  const { launchListOpen } = useStore();
  if (!launchListOpen) {
    if (available) return null;
    return (
      <div className="rounded-card border border-dashed border-line-2 p-6 text-sm leading-relaxed text-muted md:p-8">
        <p className="eyebrow">Status</p>
        <p className="mt-3">The sample PDF will be published here once it passes final review. You won&apos;t need to give an email address to download it.</p>
      </div>
    );
  }
  return (
    <div className="rounded-card border border-line bg-card p-6 md:p-9">
      <h3 className="font-display text-2xl md:text-3xl">{available ? "Want product updates too?" : "Get the sample when it's ready"}</h3>
      <p className="mt-3 text-muted">
        {available
          ? "Optional. Leave your email to hear about launches and updates."
          : "Leave your email and we'll let you know when the sample and the full product are available."}
      </p>
      <div className="mt-6"><InterestForm source="sample" cta={available ? "Keep me posted" : "Notify me"} /></div>
    </div>
  );
}
