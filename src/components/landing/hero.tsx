import { Check, FileText } from "lucide-react";
import { product } from "@/config/product";
import { brand } from "@/config/site";
import { ButtonLink } from "@/components/ui/button";
import { PrimaryCta } from "./cta";
import { BundleVisual } from "./bundle-visual";
import { PriceLine } from "./price-line";
import { SlotBackground } from "./slot-image";

/** Deliverables named in the hero. Values come from the product manifest counts. */
const deliverables = [
  `${product.pageCount}-page guide`,
  `${product.counts.prompts.value} AI prompts`,
  `${product.counts.workflows.value} workflows`,
  `${product.counts.bonuses.value} bonus resources`,
];

/**
 * Benefit-led hero. Mobile (< 640px): headline, short copy, CTA + price, then the product
 * mockup, so the product is visible early.
 */
export function Hero() {
  return (
    <section id="overview" aria-labelledby="hero-title" className="relative overflow-hidden">
      <SlotBackground slot="heroBackground" className="opacity-40 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" overlay="bg-[linear-gradient(90deg,#151412_0%,rgba(21,20,18,0.88)_45%,rgba(21,20,18,0.35)_100%)] max-lg:bg-[#151412]/80" />
      <div aria-hidden className="rule-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_30%,black,transparent_70%)] opacity-60" />
      <div aria-hidden className="pointer-events-none absolute -right-40 top-10 hidden size-[640px] rounded-full bg-[radial-gradient(closest-side,rgba(255,128,14,0.22),transparent)] blur-3xl lg:block" />
      <div className="container-x relative grid items-center gap-8 pb-12 pt-7 sm:gap-12 sm:pb-20 sm:pt-14 md:pt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:pb-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-lime/40 bg-lime/10 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-lime">
            <span aria-hidden className="size-1.5 rounded-full bg-lime" />
            {brand.publisher} · <span className="hidden sm:inline">Practical AI implementation toolkit</span><span className="sm:hidden">AI toolkit</span>
          </p>
          <p className="mt-5 font-mono text-[0.8rem] text-muted sm:mt-7 sm:text-sm">{product.name}</p>
          <h1 id="hero-title" className="mt-2 font-display text-display-xl text-balance sm:mt-3">
            Stop experimenting with AI. <em className="text-lime">Start running workflows.</em>
          </h1>
          <p className="mt-4 max-w-xl leading-relaxed text-muted text-pretty sm:mt-6 sm:text-lg">
            <span className="sm:hidden">{product.mobileSummary}</span>
            <span className="hidden sm:inline">
              A plain-language guide plus ready-to-adapt prompts, workflows, agent templates and Excel workbooks, so you can put AI to work on
              the everyday tasks in your business.
            </span>
          </p>
          <ul aria-label="What you get" className="mt-7 hidden flex-wrap gap-2 sm:flex">
            {deliverables.map((d) => (
              <li key={d} className="chip"><Check aria-hidden className="size-3.5 text-lime" />{d}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
            <PrimaryCta note />
            <ButtonLink href="/#sample" variant="secondary" size="lg" className="max-sm:h-12 max-sm:px-4">
              <FileText aria-hidden className="size-4" />
              <span className="sm:hidden">Free sample</span><span className="hidden sm:inline">Read the free {product.sample.pages ?? 7}-page sample</span>
            </ButtonLink>
          </div>
          <PriceLine className="mt-4 sm:mt-5" />
        </div>
        <div className="relative">
          <div className="[&_img]:rounded-[12px] [&_img]:ring-1 [&_img]:ring-lime/25 [&_img]:shadow-[0_40px_100px_-30px_rgba(255,128,14,0.35)]">
            <BundleVisual />
          </div>
          <ul aria-label="What you get" className="mt-6 flex flex-wrap gap-2 sm:hidden">
            {deliverables.map((d) => (
              <li key={d} className="chip"><Check aria-hidden className="size-3.5 text-lime" />{d}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
