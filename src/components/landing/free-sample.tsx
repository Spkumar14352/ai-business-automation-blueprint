import { Download, FileText } from "lucide-react";
import { product } from "@/config/product";
import { ButtonLink } from "@/components/ui/button";
import { SampleSignup } from "./sample-signup";
import { SlotFigure } from "./slot-image";

export function FreeSample() {
  const available = Boolean(product.sample.file);
  return (
    <section id="sample" aria-labelledby="sample-title" className="section bg-ink-2">
      <div className="container-x grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow flex items-center gap-3"><span className="text-lime">06</span><span aria-hidden className="h-px w-8 bg-line-2" />Free sample</p>
          <h2 id="sample-title" className="mt-5 font-display text-display-lg text-balance">Experience the Blueprint <em className="text-lime">before you buy.</em></h2>
          <p className="mt-4 leading-relaxed text-muted md:mt-6 md:text-lg">
            Read the free {product.sample.pages ?? 7}-page sample to see the writing style, the structure and how resources connect to each chapter. No email needed.
          </p>
          {available && <p className="mt-3 text-sm leading-relaxed text-faint">The sample comes from the original edition files, so it mentions nine companion resources. Package revision {product.packageRevision} adds a tenth bonus, the n8n Starter Automation Pack, for ten bonus resources in total.</p>}
          <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
            {available ? (
              <>
                <ButtonLink href={product.sample.file!} size="lg" download><Download aria-hidden className="size-4" /> Download the free sample</ButtonLink>
                <ButtonLink href="/sample" variant="secondary" size="lg">Read online</ButtonLink>
              </>
            ) : (
              <span aria-disabled className="inline-flex h-12 cursor-not-allowed md:h-13 items-center gap-2 rounded-[4px] border border-line-2 px-6 text-faint">
                <FileText aria-hidden className="size-4" /> Sample PDF in final review
              </span>
            )}
          </div>
        </div>
        <div className="space-y-6">
          <SlotFigure slot="freeSample" sizes="(min-width: 1024px) 520px, 100vw" maxHeight={400} />
          <SampleSignup available={available} />
        </div>
      </div>
    </section>
  );
}
