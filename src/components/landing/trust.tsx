import { BadgeCheck } from "lucide-react";
import { testimonials } from "@/data/testimonials";
import { product } from "@/config/product";
import { SectionHeader } from "@/components/ui/section-header";

/** Renders nothing until genuine testimonials or a released version exist. */
export function Trust() {
  const verified = testimonials.filter((t) => t.verifiedPurchase);
  if (verified.length === 0 && !product.version) return null;
  return (
    <section aria-labelledby="trust-title" className="section">
      <div className="container-x">
        <SectionHeader eyebrow="From customers" id="trust-title" title="What buyers say" />
        {verified.length > 0 && (
          <ul className="grid gap-4 md:grid-cols-3">
            {verified.map((t) => (
              <li key={t.name + t.date} className="rounded-card border border-line bg-card p-6">
                <blockquote className="leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
                <p className="mt-4 text-sm text-muted">{t.name}{t.role ? `, ${t.role}` : ""}</p>
                <p className="mt-1 flex items-center gap-1 font-mono text-[0.66rem] uppercase text-lime"><BadgeCheck aria-hidden className="size-3" /> Verified purchase</p>
              </li>
            ))}
          </ul>
        )}
        {product.version && <p className="mt-6 font-mono text-xs uppercase tracking-[0.1em] text-faint">Current version {product.version}</p>}
      </div>
    </section>
  );
}
