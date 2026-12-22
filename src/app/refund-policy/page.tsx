import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/legal-page";
import { Tbc } from "@/components/ui/tbc";
import { orderHelpEmail, policies, refundDraft } from "@/config/site";
import { product } from "@/config/product";

export const metadata: Metadata = { title: "Refund Policy", alternates: { canonical: "/refund-policy" } };

export default function RefundPolicy() {
  const r = refundDraft;
  return (
    <LegalPage title="Digital Product Refund Policy" approved={policies.approved.refund}>
      <p>This policy covers {product.name}, a downloadable digital product. Because digital files can&apos;t be returned once downloaded, refunds are handled for the specific situations below rather than as an unconditional guarantee.</p>

      <h2>1. Duplicate payments</h2>
      <p>If you were charged more than once for the same product, we will refund the duplicate charge in full once it is confirmed with the payment provider. Please contact us with the payment references.</p>

      <h2>2. Payment completed but product not delivered</h2>
      <p>If your payment succeeded but you did not receive access to the product, contact us within <Tbc value={r.reportWindowDays} suffix=" days" /> of purchase. We will first try to deliver the product. If we cannot deliver it within <Tbc value={r.resolveWithinBusinessDays} suffix=" business days" />, we will refund the payment in full.</p>

      <h2>3. Corrupted or inaccessible files</h2>
      <p>If a file is corrupted or will not open with the software listed on the product page, contact us within <Tbc value={r.reportWindowDays} suffix=" days" /> and describe the problem. We will provide a working replacement. If the problem cannot be resolved, we will offer a refund.</p>

      <h2>4. Material difference from the description</h2>
      <p>If the product you received is materially different from how it was described at the time of purchase (for example, a listed component is missing), contact us within <Tbc value={r.reportWindowDays} suffix=" days" />. We will supply the missing content or, if we cannot, offer a full or partial refund appropriate to the difference.</p>

      <h2>5. Your statutory rights</h2>
      <p>Nothing in this policy limits any refund or other rights you have under consumer protection laws that apply to you, including the laws of <Tbc value={r.jurisdiction} /> and of your own country where they apply.</p>

      <h2>When refunds are not normally provided</h2>
      <ul>
        <li>A change of mind after the product files have been accessed or downloaded, unless the law requires otherwise.</li>
        <li>Costs of third-party AI tools or subscriptions, which are not part of this product.</li>
        <li>Business results, which depend on how the resources are applied.</li>
      </ul>

      <h2>How refunds are paid</h2>
      <p>Approved refunds go back to the original payment method. Processing usually takes <Tbc value={r.refundProcessingDays} suffix=" days" /> depending on the payment provider and your bank. When a refund is issued, access to the product download is withdrawn.</p>

      <h2>Optional add-on: Business Communication Template Kit</h2>
      <p>If you add the Business Communication Template Kit (₹199) at checkout, this same refund policy applies to it. If only the Kit is refunded, access to the Kit download is withdrawn and the Blueprint stays available. If the whole order is refunded, access to both is withdrawn.</p>

      <h2>How to request help</h2>
      <p>Email <a href={`mailto:${orderHelpEmail}`} className="text-paper underline">{orderHelpEmail}</a> with your order number (it starts with PXS-) and a description of the problem.</p>
    </LegalPage>
  );
}
