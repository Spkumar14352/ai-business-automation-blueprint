import { Download, FileText, BookOpen, Check } from "lucide-react";
import { product } from "@/config/product";
import { ButtonLink } from "@/components/ui/button";
import { SampleSignup } from "./sample-signup";
import { SlotFigure } from "./slot-image";

export function FreeSample() {
  const available = Boolean(product.sample.file);
  const pages = product.sample.pages ?? 7;
  return (
    <section id="sample" aria-labelledby="sample-title" className="section">
      <div className="container-x">
        <div className="reveal relative overflow-hidden rounded-[10px] border border-lime/50 bg-card accent-glow">
          <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-[radial-gradient(closest-side,rgba(255,128,14,0.18),transparent)] blur-2xl" />
          <div className="relative grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:p-12">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 font-mono text-[0.68rem] font-medium uppercase tracking-[0.12em] text-ink">
                <BookOpen aria-hidden className="size-3.5" /> Free sample
              </p>
              <h2 id="sample-title" className="mt-5 font-display text-display-lg text-balance">Read {pages} pages <em className="text-lime">before you buy.</em></h2>
              <p className="mt-4 leading-relaxed text-muted md:mt-5 md:text-lg">
                See the writing style, the structure and how the resources connect to each chapter, straight from the eBook.
              </p>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="About the sample">
                {[`${pages} pages`, "PDF", "No email needed", "Free"].map((c) => (
                  <li key={c} className="chip"><Check aria-hidden className="size-3.5 text-lime" />{c}</li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                {available ? (
                  <>
                    <ButtonLink href={product.sample.file!} size="lg" download><Download aria-hidden className="size-4" /> Download the free sample</ButtonLink>
                    <ButtonLink href="/sample" variant="secondary" size="lg">Read online</ButtonLink>
                  </>
                ) : (
                  <span aria-disabled className="inline-flex h-12 cursor-not-allowed items-center gap-2 rounded-[4px] border border-line-2 px-6 text-faint md:h-13">
                    <FileText aria-hidden className="size-4" /> Sample PDF in final review
                  </span>
                )}
              </div>
              {available && (
                <p className="mt-5 text-xs leading-relaxed text-faint">
                  The sample comes from the original edition files, so it mentions nine companion resources. Package revision {product.packageRevision} adds a tenth
                  bonus, the n8n Starter Automation Pack, for ten bonus resources in total.
                </p>
              )}
            </div>
            <div className="space-y-6">
              <SlotFigure slot="freeSample" sizes="(min-width: 1024px) 520px, 100vw" maxHeight={420} />
              <SampleSignup available={available} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
