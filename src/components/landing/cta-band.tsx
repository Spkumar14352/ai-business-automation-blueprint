import { FileText } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PrimaryCta } from "./cta";
import { PriceLine } from "./price-line";

/** A compact mid-page purchase prompt. Used twice on the page, between major sections. */
export function CtaBand({ title, body, sample = false }: { title: string; body: string; sample?: boolean }) {
  return (
    <section aria-label="Get the Blueprint" className="border-t border-line">
      <div className="container-x py-10 md:py-14">
        <div className="reveal flex flex-col gap-6 rounded-card border border-line-2 bg-[linear-gradient(110deg,rgba(255,128,14,0.12),rgba(32,30,27,0.6)_55%)] p-6 md:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="font-display text-2xl text-balance md:text-3xl">{title}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">{body}</p>
          </div>
          <div className="min-w-0 lg:shrink-0">
            <div className="flex flex-wrap items-center gap-3">
              <PrimaryCta note />
              {sample && (
                <ButtonLink href="/#sample" variant="secondary" size="lg" className="max-sm:h-12 max-sm:px-4">
                  <FileText aria-hidden className="size-4" /> Free sample
                </ButtonLink>
              )}
            </div>
            <PriceLine className="mt-3" />
          </div>
        </div>
      </div>
    </section>
  );
}
