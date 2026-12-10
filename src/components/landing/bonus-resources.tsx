import { Gift } from "lucide-react";
import { bonusItems, product } from "@/config/product";

/** The ten bonus resources from the approved manifest. Renders nothing until they are imported. */
export function BonusResources() {
  if (bonusItems.length === 0) return null;
  return (
    <section id="bonuses" aria-labelledby="bonuses-title" className="pb-16 md:pb-24">
      <div className="container-x">
        <h2 id="bonuses-title" className="font-display text-3xl md:text-4xl">{bonusItems.length} bonus resources <em className="text-lime">included</em></h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {bonusItems.map((b, i) => (
            <li key={b.title} className="flex gap-4 rounded-card border border-line bg-card p-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-[4px] border border-line-2 bg-ink-2 font-mono text-xs text-lime" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="flex items-center gap-2 font-semibold"><Gift aria-hidden className="size-4 text-lime" />{b.title}</span>
                {b.description && <span className="mt-1 block text-sm leading-relaxed text-muted">{b.description}</span>}
                {b.format && <span className="mt-2 block font-mono text-xs text-muted">{b.format}</span>}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">{product.notIncluded}</p>
      </div>
    </section>
  );
}
