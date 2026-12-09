import { product } from "@/config/product";
import { visibleCount, type LaunchMode } from "@/lib/launch";

const keys = ["chapters", "prompts", "workflows", "agents"] as const;

export function Stats({ mode }: { mode: LaunchMode }) {
  const items = keys
    .map((k) => ({ k, spec: product.counts[k], value: visibleCount(product.counts[k], mode) }))
    .filter((i) => i.value !== null);
  if (items.length === 0) return null;
  const planned = items.some((i) => !i.spec.approved);
  return (
    <section aria-label="Product contents at a glance" className="border-y border-line bg-ink-2">
      <div className="container-x">
        <dl className="grid grid-cols-2 divide-line md:grid-cols-4 md:divide-x">
          {items.map(({ k, spec, value }) => (
            <div key={k} className="px-2 py-8 md:px-8">
              <dt className="eyebrow">{spec.unit}</dt>
              <dd className="mt-2 font-display text-5xl tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {planned && (
          <p className="border-t border-line py-3 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-faint">
            Planned specification · final counts confirmed at launch
          </p>
        )}
      </div>
    </section>
  );
}
