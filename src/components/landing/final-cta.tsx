"use client";

import { useStore } from "@/components/layout/store-provider";
import { PrimaryCta, useCheckoutCta } from "./cta";
import { PriceLine } from "./price-line";
import { SlotBackground } from "./slot-image";

export function FinalCta() {
  const { mode } = useStore();
  const cta = useCheckoutCta();
  return (
    <section aria-labelledby="final-title" className="relative overflow-hidden border-t border-line bg-lime text-ink">
      <SlotBackground slot="heroBackground" className="opacity-20 mix-blend-multiply" />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(to_right,#151412_1px,transparent_1px),linear-gradient(to_bottom,#151412_1px,transparent_1px)] [background-size:64px_64px]" />
      <div className="container-x relative py-14 text-center md:py-28">
        <h2 id="final-title" className="mx-auto max-w-4xl font-display text-display-lg text-balance">Your first AI&#8209;assisted business workflow <em>starts here.</em></h2>
        <p className="mx-auto mt-4 max-w-xl text-ink/75 md:mt-6 md:text-lg">Turn AI knowledge into practical business action with a structured implementation toolkit.</p>
        <div className="mt-7 flex justify-center md:mt-9 [&_a]:bg-ink [&_a]:text-paper [&_a:hover]:bg-ink-2">
          <PrimaryCta />
        </div>
        {cta.state === "test" && <p className="mt-3 text-sm font-semibold text-ink/80" role="note">Razorpay test mode: no real money will be charged.</p>}
        <div className="mt-4 [&_p]:text-ink/80 [&_span]:text-ink"><PriceLine /></div>
        {mode === "prelaunch" && !cta.open && <p className="sr-only">The product is not on sale yet.</p>}
      </div>
    </section>
  );
}
