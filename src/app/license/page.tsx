import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/legal-page";
import { Tbc } from "@/components/ui/tbc";
import { brand, policies } from "@/config/site";
import { product } from "@/config/product";

export const metadata: Metadata = { title: "Product Licence", alternates: { canonical: "/license" } };

export default function Licence() {
  return (
    <LegalPage title="Digital Product Licence" approved={policies.approved.licence}>
      <p>This licence sets out how you may use {product.name} after purchase. {brand.publisher} keeps ownership and copyright in the product.</p>
      <h2>Summary</h2>
      <p><Tbc value={policies.licenceSummary} /></p>
      <h2>Points the owner needs to decide</h2>
      <ul>
        <li>Whether use is limited to the buyer&apos;s own business, or also client work (freelancers and agencies).</li>
        <li>Whether prompts and templates may be adapted and used in outputs shared publicly.</li>
        <li>Number of users or devices per purchase.</li>
        <li>Prohibition on reselling, sharing or redistributing the files themselves.</li>
      </ul>
    </LegalPage>
  );
}
