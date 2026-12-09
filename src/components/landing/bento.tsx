import { BookOpen, Sparkles, Workflow, Bot, Sheet, Gift, ArrowUpRight } from "lucide-react";
import { resources, type ResourceKey } from "@/config/product";
import { visibleCount, type LaunchMode } from "@/lib/launch";
import { SectionHeader } from "@/components/ui/section-header";

const icons: Record<ResourceKey, typeof BookOpen> = {
  ebook: BookOpen, prompts: Sparkles, workflows: Workflow, agents: Bot, workbooks: Sheet, bonuses: Gift,
};

/** Asymmetric 6-column grid. Spans are tuned so 6 cards tile without gaps on desktop. */
const spans: Record<ResourceKey, string> = {
  ebook: "lg:col-span-4 lg:row-span-2",
  prompts: "lg:col-span-2",
  workflows: "lg:col-span-2",
  agents: "lg:col-span-2",
  workbooks: "lg:col-span-2",
  bonuses: "sm:col-span-2 lg:col-span-2",
};

export function Bento({ mode }: { mode: LaunchMode }) {
  return (
    <section id="included" aria-labelledby="included-title" className="section">
      <div className="container-x">
        <SectionHeader
          index="03"
          eyebrow="What's included"
          id="included-title"
          title={<>Practical resources, <em className="text-lime">not just pages.</em></>}
          intro="One complete package. Every part is built to be used, adapted and reused in your own business."
        />
        <ul className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-6">
          {resources.map((r) => {
            const Icon = icons[r.key];
            const count = r.count ? visibleCount(r.count, mode) : null;
            const feature = r.key === "ebook";
            return (
              <li key={r.key} className={`group relative flex flex-col rounded-card border p-5 transition-colors md:p-6 ${feature ? "border-lime bg-lime text-ink sm:col-span-2 lg:p-10" : "border-line bg-card hover:border-line-2"} ${spans[r.key]}`}>
                <div className="flex items-start justify-between gap-4">
                  <span className={`grid size-10 place-items-center rounded-[4px] border ${feature ? "border-ink/20 bg-ink text-lime" : "border-line-2 bg-ink-2 text-lime"}`}>
                    <Icon aria-hidden className="size-5" />
                  </span>
                  {count !== null && r.count && (
                    <span className="text-right">
                      <span className={`block font-display tabular-nums ${feature ? "text-5xl md:text-6xl" : "text-3xl md:text-4xl"}`}>{count}</span>
                      <span className={`font-mono text-[0.62rem] uppercase tracking-[0.12em] ${feature ? "text-ink/60" : "text-faint"}`}>{r.count.unit}{!r.count.approved && " · planned"}</span>
                    </span>
                  )}
                </div>
                <h3 className={`mt-4 md:mt-6 ${feature ? "font-display text-3xl md:text-4xl" : "text-lg font-semibold"}`}>{r.title}</h3>
                <p className={`mb-4 mt-1.5 text-sm leading-relaxed md:mb-6 md:mt-2 md:text-base ${feature ? "max-w-lg text-ink/75 md:text-lg" : "text-muted"}`}>{r.description}</p>
                {feature && (
                  <div aria-hidden className="mt-8 hidden flex-1 items-end gap-2 lg:flex">
                    {Array.from({ length: 14 }).map((_, i) => (
                      <span key={i} className="flex-1 rounded-t-[2px] border border-b-0 border-ink/25 bg-ink/[0.07]" style={{ height: `${48 + ((i * 29) % 52)}px` }} />
                    ))}
                  </div>
                )}
                <p className={`mt-auto flex items-center justify-between gap-3 border-t pt-3 text-sm md:pt-4 ${feature ? "border-ink/20" : "border-line"}`}>
                  <span><span className={feature ? "" : "text-lime"}>→</span> {r.benefit}</span>
                  {r.previewTab && (
                    <a href={`#preview`} className={`inline-flex shrink-0 items-center gap-1 font-mono text-[0.68rem] uppercase tracking-[0.1em] ${feature ? "text-ink/70 hover:text-ink" : "text-faint hover:text-paper"}`}>
                      Preview<span className="sr-only">: {r.title}</span> <ArrowUpRight aria-hidden className="size-3" />
                    </a>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
