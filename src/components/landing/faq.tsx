"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";

export interface FaqItem { q: string; a: string }

export function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="faq" aria-labelledby="faq-title" className="section bg-ink-2">
      <div className="container-x grid gap-2 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <SectionHeader index="14" eyebrow="FAQ" id="faq-title" title={<>Questions, <em className="text-lime">answered.</em></>} intro="Can't find what you need? Contact support from the link in the footer." />
        <div className="divide-y divide-line border-y border-line">
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q}>
                <h3>
                  <button type="button" id={`faq-q-${i}`} aria-expanded={isOpen} aria-controls={`faq-a-${i}`} onClick={() => setOpen(isOpen ? null : i)} className="flex min-h-14 w-full items-center justify-between gap-6 py-4 text-left font-medium transition-colors hover:text-lime">
                    {item.q}
                    {isOpen ? <Minus aria-hidden className="size-4 shrink-0" /> : <Plus aria-hidden className="size-4 shrink-0" />}
                  </button>
                </h3>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={!isOpen} className="pb-5 pr-10 leading-relaxed text-muted">
                  {item.a}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
