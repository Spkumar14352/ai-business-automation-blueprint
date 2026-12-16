"use client";

import { Check, Info } from "lucide-react";
import { useStore } from "@/components/layout/store-provider";
import { RegionSelect } from "@/components/layout/region-select";
import { product, resources } from "@/config/product";
import { PrimaryCta, useCheckoutCta } from "./cta";
import { InterestForm } from "./interest-form";
import { SlotFigure } from "./slot-image";

const notes = [
  "One-time purchase. No recurring subscription to the eBook.",
  "Complete digital product package, delivered as downloadable files.",
  "Third-party AI tools may have their own separate charges.",
  "Applicable taxes may vary by location and are shown at checkout.",
];

export function Pricing({ counts }: { counts: Record<string, number | null> }) {
  const { price, pricing, region, suggested, launchListOpen } = useStore();
  const cta = useCheckoutCta();
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="section">
      <div className="container-x grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <p className="eyebrow flex items-center gap-3"><span className="text-lime">13</span><span aria-hidden className="h-px w-8 bg-line-2" />Pricing</p>
          <h2 id="pricing-title" className="mt-5 font-display text-display-lg text-balance">One package. <em className="text-lime">One payment.</em></h2>
          <p className="mt-4 leading-relaxed text-muted md:mt-6 md:text-lg">Everything in the Blueprint, with regional pricing for India and international customers.</p>
          <SlotFigure slot="completeBundle" sizes="(min-width: 1024px) 480px, 100vw" maxHeight={360} className="mt-8" />
          <PricingNotes className="mt-8 hidden lg:block" />
        </div>

        <div className="relative rounded-card border border-lime/40 bg-card p-5 sm:p-7 shadow-[0_0_0_1px_rgba(255,128,14,0.05),0_30px_80px_-40px_rgba(255,128,14,0.25)] md:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="eyebrow text-paper">The AI Business Automation Blueprint</p>
            <RegionSelect />
          </div>
          {suggested && <p className="mt-3 text-xs text-faint">Region suggested from your browser settings. Change it if it&apos;s wrong.</p>}

          <div className="mt-6 flex items-end gap-3 md:mt-8">
            <p className="font-display text-6xl sm:text-7xl leading-none tabular-nums md:text-8xl" aria-live="polite">{price}</p>
            <p className="pb-2 font-mono text-xs uppercase tracking-[0.1em] text-muted">{pricing.currency}<br />one-time</p>
          </div>
          <p className="mt-3 text-sm text-faint">
            {region === "intl" ? "International checkout via Gumroad (USD) is not open yet. The ProdXStore checkout is in INR." : `Secure ProdXStore checkout (pay.prodxstore.com) via ${pricing.providerLabel}${cta.state === "test" ? ", test mode" : ""}.`}
          </p>

          <ul className="mt-6 grid gap-2 border-t border-line pt-5 text-sm sm:grid-cols-2 md:mt-8 md:gap-2.5 md:pt-6">
            {resources.map((r) => {
              const n = r.count ? counts[r.key] : null;
              return (
                <li key={r.key} className="flex gap-2.5">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />
                  <span>{includedLabel(r.key, r.title, n)}</span>
                </li>
              );
            })}
          </ul>
          {resources.some((r) => r.count && !r.count.approved) && <p className="mt-3 font-mono text-[0.66rem] uppercase tracking-[0.1em] text-faint">Quantities are planned and confirmed at launch</p>}

          <div className="mt-6 border-t border-line pt-6 md:mt-8 md:pt-8" id="launch-list">
            {cta.open ? (
              <div className="flex flex-wrap items-center gap-3">
                <PrimaryCta note />
                {region === "intl" && <p className="basis-full text-xs text-faint">Checkout is in Indian rupees (Razorpay). USD checkout opens later.</p>}
              </div>
            ) : (
              <>
                <div className="mb-6 flex flex-wrap items-center gap-3"><PrimaryCta note /></div>
                <p className="mb-1 font-semibold">Not on sale yet</p>
                <p className="mb-5 text-sm text-muted">The Blueprint is in final quality checks.{launchListOpen ? " Join the launch list and we'll email you when you can buy it." : ""}</p>
                <InterestForm source="prelaunch" />
              </>
            )}
          </div>
        </div>
        <PricingNotes className="lg:hidden" />
      </div>
    </section>
  );
}

function PricingNotes({ className = "" }: { className?: string }) {
  return (
    <ul className={`space-y-2.5 text-sm text-muted md:space-y-3 ${className}`}>
      {notes.map((n) => <li key={n} className="flex gap-2.5"><Info aria-hidden className="mt-0.5 size-4 shrink-0 text-faint" />{n}</li>)}
    </ul>
  );
}

function includedLabel(key: string, title: string, n: number | null | undefined): string {
  if (key === "ebook") return n ? `${product.pageCount}-page premium eBook (${n} chapters)` : "Premium eBook";
  if (n === null || n === undefined) return title;
  const first = /^[A-Z][a-z]/.test(title) && !title.startsWith("Excel") ? title.charAt(0).toLowerCase() + title.slice(1) : title;
  return `${n} ${first}`;
}
