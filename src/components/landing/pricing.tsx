"use client";

import Link from "next/link";
import { Check, Info, Package } from "lucide-react";
import { useStore } from "@/components/layout/store-provider";
import { product, resources } from "@/config/product";
import { brand } from "@/config/site";
import { PrimaryCta, useCheckoutCta } from "./cta";
import { InterestForm } from "./interest-form";
import { SlotFigure } from "./slot-image";

/** One line per bundle item, describing what it is and its format (from the v1.1 manifest). */
const detail: Record<string, string> = {
  ebook: "The core guide, in plain language. PDF.",
  prompts: "AI Business Prompt Vault, grouped by business task. PDF, Markdown and TXT.",
  workflows: "Business Automation Workflow Library, with review and approval points. PDF and Markdown.",
  agents: "AI Agent Configuration Pack for human-supervised assistants. PDF and Markdown.",
  workbooks: "ROI calculator, tool comparison, lead tracker, content calendar, audit checklist, 30-day planner.",
  bonuses: "Includes the six workbooks and the three packs above, plus the n8n Starter Automation Pack (10 JSON starter templates).",
};

const notes = [
  "One-time purchase. No recurring subscription to the eBook.",
  "Complete digital product package, delivered as downloadable files.",
  "Third-party AI tools may have their own separate charges.",
  "Applicable taxes may vary by location and are shown at checkout.",
];

const assurances = [
  { href: "/refund-policy", label: "Refund policy" },
  { href: "/license", label: "Licence" },
  { href: "/support", label: "Support" },
  { href: "/about", label: `About ${brand.publisher}` },
];

export function Pricing({ counts }: { counts: Record<string, number | null> }) {
  const { price, pricing, launchListOpen } = useStore();
  const cta = useCheckoutCta();
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="section">
      <div className="container-x grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <p className="eyebrow flex items-center gap-3"><span aria-hidden className="h-px w-8 bg-line-2" />Pricing</p>
          <h2 id="pricing-title" className="mt-5 font-display text-display-lg text-balance">One package. <em className="text-lime">One payment.</em></h2>
          <p className="mt-4 leading-relaxed text-muted md:mt-6 md:text-lg">Everything in the Blueprint for one payment of {price} (INR). Available to customers in India.</p>
          <SlotFigure slot="completeBundle" sizes="(min-width: 1024px) 480px, 100vw" maxHeight={360} className="mt-8 hidden lg:block" />
          <PricingNotes className="mt-8 hidden lg:block" />
        </div>

        <div className="reveal relative rounded-card border border-lime/50 bg-card p-5 accent-glow sm:p-7 md:p-10">
          <span className="absolute -top-3 left-5 rounded-full bg-lime px-3 py-1 font-mono text-[0.65rem] font-medium uppercase tracking-[0.12em] text-ink sm:left-7 md:left-10">Complete bundle</span>
          <p className="eyebrow text-paper">The AI Business Automation Blueprint</p>

          <div className="mt-6 flex items-end gap-3 md:mt-8">
            <p className="font-display text-6xl sm:text-7xl leading-none tabular-nums md:text-8xl" aria-live="polite">{price}</p>
            <p className="pb-2 font-mono text-xs uppercase tracking-[0.1em] text-muted">{pricing.currency}<br />one-time</p>
          </div>
          <p className="mt-3 text-sm text-faint">
            {`Secure ProdXStore checkout (pay.prodxstore.com) via ${pricing.providerLabel}, in Indian rupees${cta.state === "test" ? ", test mode" : ""}.`}
          </p>

          <div className="mt-6 border-t border-line pt-5 md:mt-8 md:pt-6">
            <p className="eyebrow text-paper">Everything in the bundle</p>
            <ul className="mt-4 divide-y divide-line/70 text-sm">
              {resources.map((r) => {
                const n = r.count ? counts[r.key] : null;
                return (
                  <li key={r.key} className="flex gap-3 py-2.5">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />
                    <span className="flex-1">
                      <span className="block font-medium">{includedLabel(r.key, r.title, n)}</span>
                      <span className="block text-xs leading-relaxed text-faint">{detail[r.key]}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 flex gap-2.5 rounded-[4px] border border-line bg-ink-2 p-3 text-xs leading-relaxed text-muted">
              <Package aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />
              <span>One ZIP download with a private link after payment. Formats: {product.formats}. {product.edition}, package revision {product.packageRevision}.</span>
            </p>
          </div>
          {resources.some((r) => r.count && !r.count.approved) && <p className="mt-3 font-mono text-[0.66rem] uppercase tracking-[0.1em] text-faint">Quantities are planned and confirmed at launch</p>}

          <div className="mt-6 border-t border-line pt-6 md:mt-8 md:pt-8" id="launch-list">
            {cta.open ? (
              <div className="flex flex-wrap items-center gap-3">
                <PrimaryCta note />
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
          <nav aria-label="Before you buy" className="mt-5 flex flex-wrap items-center gap-x-5 border-t border-line pt-3 text-sm text-muted">
            {assurances.map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-paper">{l.label}</Link>
            ))}
          </nav>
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
