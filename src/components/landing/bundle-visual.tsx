import Image from "next/image";
import { product } from "@/config/product";

/**
 * Illustrative product bundle, drawn in CSS so it stays sharp and light.
 * It is clearly labelled as a mockup: it is not a screenshot of real files.
 * An approved render at public/product/hero-bundle.webp replaces it automatically.
 */
export function BundleVisual() {
  const real = product.bundleImage;
  if (real) {
    return (
      <figure className="relative mx-auto w-full max-w-[640px]" data-slot="heroBundle">
        <Image src={real.src} alt={real.alt} width={real.width} height={real.height} priority sizes="(min-width: 1024px) 640px, 100vw" style={{ maxHeight: 560 }} className="mx-auto h-auto w-auto max-w-full object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.55)]" />
        {real.caption && <figcaption className="mt-3 text-center font-mono text-[0.68rem] uppercase tracking-[0.12em] text-faint">{real.caption}</figcaption>}
      </figure>
    );
  }
  return (
    <figure className="relative mx-auto w-full max-w-[560px]" aria-labelledby="bundle-caption">
      <div className="relative aspect-[5/4.4]">
        {/* Open sample spread */}
        <div className="absolute left-[2%] top-[6%] h-[62%] w-[64%] -rotate-[4deg] rounded-[3px] border border-line-2 bg-[#ecede4] shadow-2xl shadow-black/60">
          <div className="grid h-full grid-cols-2">
            {[0, 1].map((p) => (
              <div key={p} className={`flex flex-col gap-1.5 p-[7%] ${p === 0 ? "border-r border-black/10" : ""}`}>
                <span className="mb-1 h-1.5 w-1/3 bg-[#151412]/70" />
                {Array.from({ length: 9 }).map((_, i) => (
                  <span key={i} className="h-[3px] bg-[#151412]/18" style={{ width: `${70 + ((i * 37 + p * 13) % 30)}%` }} />
                ))}
                {p === 1 && <span className="mt-2 h-[22%] w-full rounded-[2px] border border-[#151412]/20 bg-[#ff800e]/50" />}
              </div>
            ))}
          </div>
        </div>

        {/* Workbook */}
        <div className="absolute bottom-[3%] left-[0%] w-[46%] rotate-[2deg] overflow-hidden rounded-[4px] border border-line-2 bg-card shadow-xl shadow-black/50">
          <div className="flex items-center justify-between border-b border-line px-2.5 py-1.5">
            <span className="font-mono text-[0.55rem] uppercase tracking-widest text-muted">Workbook.xlsx</span>
            <span className="size-1.5 rounded-full bg-success" />
          </div>
          <div className="grid grid-cols-4 gap-px bg-line p-px">
            {Array.from({ length: 20 }).map((_, i) => (
              <span key={i} className={`h-3.5 ${i < 4 ? "bg-card-2" : "bg-ink-2"}`}>
                {i >= 4 && i % 4 === 3 && <span className="ml-auto mr-1 mt-1 block h-1 w-1/2 bg-lime/60" />}
              </span>
            ))}
          </div>
        </div>

        {/* Prompt library card */}
        <div className="absolute right-[0%] top-[0%] w-[44%] rotate-[3deg] rounded-[4px] border border-line-2 bg-ink-2 p-3 shadow-xl shadow-black/50">
          <p className="font-mono text-[0.55rem] uppercase tracking-widest text-lime">Prompt library</p>
          <div className="mt-2 space-y-1.5 font-mono text-[0.6rem] leading-snug text-muted">
            <p><span className="text-faint">role:</span> [your business context]</p>
            <p><span className="text-faint">task:</span> [the job to be done]</p>
            <p><span className="text-faint">output:</span> [format to return]</p>
          </div>
        </div>

        {/* Workflow diagram */}
        <div className="absolute bottom-[0%] right-[2%] w-[40%] -rotate-[2deg] rounded-[4px] border border-line-2 bg-card p-3 shadow-xl shadow-black/50">
          <p className="font-mono text-[0.55rem] uppercase tracking-widest text-muted">Workflow</p>
          <div className="mt-2.5 flex items-center gap-1">
            {["Input", "AI", "Review", "Send"].map((n, i) => (
              <div key={n} className="flex items-center gap-1">
                <span className={`rounded-[2px] border px-1.5 py-1 font-mono text-[0.5rem] ${i === 1 ? "border-lime/60 text-lime" : "border-line-2 text-muted"}`}>{n}</span>
                {i < 3 && <span aria-hidden className="h-px w-2 bg-line-2" />}
              </div>
            ))}
          </div>
          <div className="mt-2.5 space-y-1">
            {["Agent configuration", "Bonus resources"].map((t) => (
              <p key={t} className="flex items-center gap-1.5 text-[0.58rem] text-muted">
                <span className="size-2 rounded-[1px] border border-lime/70" /> {t}
              </p>
            ))}
          </div>
        </div>

        {/* Soft light behind the cover so the dark book separates from the dark page. */}
        <div aria-hidden className="absolute left-[24%] top-[8%] h-[80%] w-[54%] rounded-full bg-[radial-gradient(closest-side,rgba(255,128,14,0.16),transparent)] blur-2xl" />

        {/* Cover */}
        <div className="absolute left-[30%] top-[12%] h-[72%] w-[42%] overflow-hidden rounded-r-[4px] rounded-l-[2px] border border-[#4a5440] bg-[#13170f] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,128,14,0.10),0_0_40px_-8px_rgba(255,128,14,0.18)]">
          {product.coverImage ? (
            <Image src={product.coverImage} alt={`${product.name} cover`} fill sizes="(min-width: 1024px) 240px, 40vw" className="object-cover" priority />
          ) : (
            <div className="flex h-full flex-col justify-between p-[9%]">
              <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(244,245,238,0.10)_0%,transparent_38%)]" />
              <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/50 to-transparent" />
              <p className="relative font-mono text-[0.5rem] uppercase tracking-[0.18em] text-muted">{product.publisher}</p>
              <div className="relative">
                <span className="mb-3 block h-1 w-8 bg-lime" />
                <p className="font-display text-[clamp(1rem,2.6vw,1.65rem)] leading-[1.02] text-paper">
                  The AI Business <em className="text-lime">Automation</em> Blueprint
                </p>
              </div>
              <p className="relative font-mono text-[0.48rem] uppercase tracking-[0.16em] text-faint">Implementation toolkit</p>
            </div>
          )}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[6%] bg-gradient-to-r from-black/60 to-transparent" />
        </div>
      </div>
      <figcaption id="bundle-caption" className="mt-3 text-center sm:mt-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-faint">
        Illustrative mockup · not actual product screenshots
      </figcaption>
    </figure>
  );
}
