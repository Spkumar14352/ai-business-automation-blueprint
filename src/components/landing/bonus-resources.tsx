import { Sheet, BookOpenText, Braces, ChevronDown, Gift } from "lucide-react";
import { bonusItems, product } from "@/config/product";

/**
 * The full bonus list from the approved manifest, grouped by what each is. Collapsed by default,
 * because the showcase above already presents the same items.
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
    <details id="bonuses" className="group mt-10 rounded-card border border-line bg-card/50 md:mt-16">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-5 hover:bg-card md:p-6 [&::-webkit-details-marker]:hidden">
        <Gift aria-hidden className="size-5 shrink-0 text-lime" />
        <span className="flex-1">
          <span className="block font-semibold">See all {bonusItems.length} bonus resources</span>
          <span className="block text-sm text-muted">Included in the price: the workbooks and packs above, with formats</span>
        </span>
        <ChevronDown aria-hidden className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-line p-4 md:p-6">
        <div className="grid gap-4 lg:grid-cols-3">
          {groups.map(({ key, icon: Icon, title, note, items }) => (
            <div key={key} className={`flex flex-col rounded-card border p-5 md:p-6 ${key === "n8n" ? "border-lime/50 bg-lime/[0.05] accent-glow" : "border-line bg-card"}`}>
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
      </div>
    </details>
  );
}
