import { Check } from "lucide-react";
import { product } from "@/config/product";
import { brand } from "@/config/site";
import { ButtonLink } from "@/components/ui/button";
import { PrimaryCta } from "./cta";
import { BundleVisual } from "./bundle-visual";
import { PriceLine } from "./price-line";
import { SlotBackground } from "./slot-image";

/**
 * Mobile (< 640px): short headline and copy, CTA + price, then the bundle, then
 * benefits, so the product is visible early. Desktop keeps the Phase 1 composition.
 */
export function Hero() {
  return (
    <section id="overview" aria-labelledby="hero-title" className="relative overflow-hidden">
      <SlotBackground slot="heroBackground" className="opacity-40 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" overlay="bg-[linear-gradient(90deg,#151412_0%,rgba(21,20,18,0.88)_45%,rgba(21,20,18,0.35)_100%)] max-lg:bg-[#151412]/80" />
      <div aria-hidden className="rule-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_30%,black,transparent_70%)] opacity-60" />
      <div className="container-x relative grid items-center gap-8 pb-12 pt-7 sm:gap-14 sm:pb-20 sm:pt-14 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:pb-28">
        <div>
          <p className="eyebrow">
            <span className="text-paper">{brand.publisher}</span> <span className="text-faint">/</span>{" "}
            <span className="hidden sm:inline">Practical AI implementation toolkit</span>
            <span className="sm:hidden">AI implementation toolkit</span>
          </p>
          <p className="mt-5 font-mono text-[0.8rem] text-lime sm:mt-8 sm:text-sm">{product.name}</p>
          <h1 id="hero-title" className="mt-2 font-display text-display-xl text-balance sm:mt-3">
            <span className="sm:hidden">Build a smarter business <em className="text-lime">with AI.</em></span>
            <span className="hidden sm:inline">Automate repetitive work. Save time. Build a smarter business <em className="text-lime">with AI.</em></span>
          </h1>
          <p className="mt-4 max-w-xl leading-relaxed text-muted text-pretty sm:mt-7 sm:text-lg">
            <span className="sm:hidden">{product.mobileSummary}</span>
            <span className="hidden sm:inline">{product.summary}</span>
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-9 sm:gap-3">
            <PrimaryCta note />
            <ButtonLink href="/#sample" variant="secondary" size="lg" className="max-sm:h-12 max-sm:px-4">
              <span className="sm:hidden">Free sample</span><span className="hidden sm:inline">Explore a free sample</span>
            </ButtonLink>
          </div>
          <PriceLine className="mt-4 sm:mt-5" />
          <ul className="mt-10 hidden max-w-xl grid-cols-2 gap-x-6 gap-y-2.5 text-sm sm:grid">
            {product.heroBenefits.map((b) => (
              <li key={b} className="flex items-center gap-2.5 text-paper/90">
                <Check aria-hidden className="size-4 text-lime" /> {b}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <BundleVisual />
          <ul className="mt-6 flex flex-wrap gap-2 sm:hidden" aria-label="Key benefits">
            {product.heroBenefits.map((b) => (
              <li key={b} className="inline-flex items-center gap-1.5 rounded-[3px] border border-line-2 px-2.5 py-1.5 text-xs text-paper/90">
                <Check aria-hidden className="size-3 text-lime" /> {b}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
