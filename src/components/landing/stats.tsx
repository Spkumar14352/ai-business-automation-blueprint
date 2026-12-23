import { BookOpen, ListOrdered, Sparkles, Workflow, Bot, Gift } from "lucide-react";
import { product } from "@/config/product";
import { visibleCount, type LaunchMode } from "@/lib/launch";

const keys = [
  { k: "chapters", icon: ListOrdered, note: "From first audit to a 30-day plan" },
  { k: "prompts", icon: Sparkles, note: "Copy-ready, grouped by business task" },
  { k: "workflows", icon: Workflow, note: "Documented step by step, with review points" },
  { k: "agents", icon: Bot, note: "Assistant roles with clear limits" },
  { k: "bonuses", icon: Gift, note: "Incl. 6 Excel workbooks and 10 n8n starters" },
] as const;

/** Deliverables at a glance, as stat cards. Every number comes from the product manifest. */
export function Stats({ mode }: { mode: LaunchMode }) {
  const items = keys
    .map(({ k, icon, note }) => ({ k, icon, note, spec: product.counts[k], value: visibleCount(product.counts[k], mode) }))
    .filter((i) => i.value !== null);
  if (items.length === 0) return null;
  const planned = items.some((i) => !i.spec.approved);
  return (
    <section aria-label="Product contents at a glance" className="border-y border-line bg-ink-2">
      <div className="container-x py-8 md:py-12">
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-6 md:gap-4">
          <li className="reveal flex flex-col justify-between rounded-card border border-lime/50 bg-lime p-4 text-ink md:p-5">
            <BookOpen aria-hidden className="size-5" />
            <div className="mt-3 md:mt-4">
              <p className="font-display text-4xl leading-none tabular-nums md:text-6xl">{product.pageCount}</p>
              <p className="mt-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink/80">Page premium eBook</p>
            </div>
          </li>
          {items.map(({ k, icon: Icon, note, spec, value }) => (
            <li key={k} className="reveal flex flex-col rounded-card border border-line bg-card p-4 transition-colors hover:border-lime/50 md:p-5">
              <Icon aria-hidden className="size-5 text-lime" />
              <p className="mt-3 font-display text-4xl leading-none tabular-nums md:mt-4 md:text-5xl">{value}</p>
              <p className="mt-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-paper/90">{spec.unit}</p>
              <p className="mt-2 hidden text-xs leading-relaxed text-faint md:block">{note}</p>
            </li>
          ))}
        </ul>
        {planned && (
          <p className="mt-4 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-faint">
            Planned specification · final counts confirmed at launch
          </p>
        )}
      </div>
    </section>
  );
}
