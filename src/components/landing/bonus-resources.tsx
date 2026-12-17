import { Sheet, BookOpenText, Braces, Gift } from "lucide-react";
import { bonusItems, product } from "@/config/product";

/**
 * The ten bonus resources from the approved manifest, grouped by what they are.
 * Renders nothing until they are imported. Exactly one <li> per bonus.
 */
export function BonusResources() {
  if (bonusItems.length === 0) return null;
  const groups = [
    { key: "xlsx", icon: Sheet, title: "Editable Excel workbooks", note: "Each with a PDF and Markdown guide", items: bonusItems.filter((b) => /^XLSX/i.test(b.format ?? "")) },
    { key: "packs", icon: BookOpenText, title: "Prompt, workflow and agent packs", note: "PDF, Markdown and TXT", items: bonusItems.filter((b) => !/^XLSX|JSON/i.test(b.format ?? "")) },
    { key: "n8n", icon: Braces, title: "n8n starter templates", note: "New in package revision " + product.packageRevision, items: bonusItems.filter((b) => /JSON/i.test(b.format ?? "")) },
  ].filter((g) => g.items.length > 0);
  let n = 0;
  return (
    <section id="bonuses" aria-labelledby="bonuses-title" className="section">
      <div className="container-x">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-12">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-3"><Gift aria-hidden className="size-4 text-lime" /><span aria-hidden className="h-px w-8 bg-line-2" />Included bonuses</p>
            <h2 id="bonuses-title" className="mt-4 font-display text-display-lg text-balance">{bonusItems.length} bonus resources, <em className="text-lime">included in the price.</em></h2>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-faint">IDs BR-001 to BR-{String(bonusItems.length).padStart(3, "0")}</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {groups.map(({ key, icon: Icon, title, note, items }) => (
            <div key={key} className={`reveal flex flex-col rounded-card border p-5 md:p-6 ${key === "n8n" ? "border-lime/50 bg-lime/[0.05] accent-glow" : "border-line bg-card"}`}>
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-[4px] border border-line-2 bg-ink text-lime"><Icon aria-hidden className="size-5" /></span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-xs text-faint">{note}</p>
                </div>
              </div>
              <ul className="mt-5 space-y-3">
                {items.map((b) => {
                  n += 1;
                  return (
                    <li key={b.title} className="flex gap-3 border-t border-line pt-3">
                      <span className="w-12 shrink-0 font-mono text-[0.68rem] leading-6 text-lime">{b.id ?? `#${n}`}</span>
                      <span>
                        <span className="block font-medium leading-6">{b.title}</span>
                        {b.description && <span className="mt-0.5 block text-sm leading-relaxed text-muted">{b.description}</span>}
                        {b.format && <span className="mt-1.5 inline-block rounded-[3px] border border-line-2 px-1.5 py-0.5 font-mono text-[0.65rem] text-faint">{b.format}</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">{product.notIncluded}</p>
      </div>
    </section>
  );
}
