import { product } from "@/config/product";
import { brand } from "@/config/site";
import { regions } from "@/config/pricing";
import { siteUrl, type LaunchMode } from "@/lib/launch";

/**
 * Product structured data. Offers are only emitted in live mode, so search
 * engines never see an availability or price that isn't real. No ratings or
 * reviews are emitted.
 */
export function ProductJsonLd({ mode }: { mode: LaunchMode }) {
  const url = siteUrl();
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    url,
    brand: { "@type": "Brand", name: brand.publisher },
    category: "Digital product / eBook and business toolkit",
  };
  if (mode === "live") {
    data.offers = Object.values(regions).map((r) => ({
      "@type": "Offer",
      price: (r.amountMinor / 100).toFixed(2),
      priceCurrency: r.currency,
      availability: "https://schema.org/InStock",
      url,
    }));
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
