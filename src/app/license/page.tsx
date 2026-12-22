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
      <h2>What you may do</h2>
      <ul>
        <li>Use the eBook, prompts, workflows, agent templates and workbooks in your own business, and adapt them for that use.</li>
        <li>Use the content you create with them (for example, text produced with the prompts) in your business, including publicly.</li>
        <li>Keep copies for your own backup.</li>
      </ul>
      <h2>What you may not do</h2>
      <ul>
        <li>Resell, share, give away, sublicense or redistribute the files, or substantial parts of them, including inside other products, courses or templates.</li>
        <li>Share your private download link.</li>
      </ul>
      <h2>Optional add-on: Business Communication Template Kit</h2>
      <p>If you buy the Business Communication Template Kit with the Blueprint, the same licence applies to it: use and adapt the drafts in your own business, and do not resell, share or redistribute the template collection.</p>
    </LegalPage>
  );
}
