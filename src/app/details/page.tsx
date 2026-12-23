import Link from "next/link";
import type { Metadata } from "next";
import { product, resources } from "@/config/product";
import { brand } from "@/config/site";
import { getLaunchMode, visibleCount } from "@/lib/launch";
import { PageHeader } from "@/components/ui/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductJsonLd } from "@/components/product/json-ld";
import { PrimaryCta } from "@/components/landing/cta";
import { AutomationAudit } from "@/components/landing/audit";
import { SlotFigure } from "@/components/landing/slot-image";
import { PriceLine } from "@/components/landing/price-line";

export const metadata: Metadata = {
  title: "Product details",
  description: product.summary,
  alternates: { canonical: "/details" },
};

export default function ProductDetail() {
  const mode = getLaunchMode();
  const specs: [string, string][] = [
    ["Publisher", brand.publisher],
    ["Edition", product.edition],
    ["Length", `${product.pageCount}-page eBook, ${product.counts.chapters.value} chapters`],
    ["Format", "Digital download: one ZIP with the PDF eBook, Excel workbooks and resource files"],
    ["Language", "English"],
    ["Status", mode === "live" ? "Available" : "Pre-launch: in final quality review"],
    ["Purchase", "One-time payment, no subscription"],
    ["Requirements", "A PDF reader and Excel or a compatible spreadsheet app. AI tools are not included."],
  ];
  return (
    <>
      <ProductJsonLd mode={mode} />
      <PageHeader eyebrow={`${brand.publisher} / Product`} title={product.name} intro={<><span className="block font-display text-2xl text-paper md:text-3xl">{product.subtitle}</span><span className="mt-4 block">{product.summary}</span></>}>
        <div className="mt-8 flex flex-wrap gap-3">
          <PrimaryCta />
          <ButtonLink href="/#sample" variant="secondary" size="lg">Explore a free sample</ButtonLink>
        </div>
        <PriceLine className="mt-5" />
      </PageHeader>
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="contents">
          <h2 id="contents" className="font-display text-3xl">Package contents</h2>
          {resources.some((r) => r.count && !r.count.approved) && <p className="mt-3"><Badge tone="warning">Planned specification</Badge></p>}
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {resources.map((r) => {
              const n = r.count ? visibleCount(r.count, mode) : null;
              return (
                <li key={r.key} className="grid grid-cols-[4rem_1fr] gap-4 py-5">
                  <span className="font-display text-3xl tabular-nums text-lime">{n ?? "·"}</span>
                  <span><span className="font-semibold">{r.title}</span><span className="mt-1 block text-muted">{r.description}</span></span>
                </li>
              );
            })}
          </ul>
        </section>
        <aside aria-labelledby="specs" className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="specs" className="font-display text-3xl">Details</h2>
          <dl className="mt-6 divide-y divide-line rounded-card border border-line bg-card">
            {specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 px-5 py-4 text-sm">
                <dt className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-faint">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted">The full chapter list and page previews are on the <Link href="/#chapters" className="text-paper underline underline-offset-4">product overview</Link>.</p>
          <SlotFigure slot="ebookCover" sizes="220px" maxHeight={330} className="mt-8 w-fit max-w-[220px]" />
        </aside>
      </div>
      <AutomationAudit />
    </>
  );
}
