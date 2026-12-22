import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/legal-page";
import { Tbc } from "@/components/ui/tbc";
import { brand, orderHelpEmail, policies, legal } from "@/config/site";
import { product } from "@/config/product";
import { GRANT_DAYS, GRANT_LIMIT } from "@/lib/delivery";

export const metadata: Metadata = { title: "Terms and Conditions", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <LegalPage title="Terms and Conditions" approved={policies.approved.terms}>
      <p>These terms apply to your use of {brand.siteName} and any purchase of products published by {brand.publisher}.</p>
      <h2>The product</h2>
      <p>{product.name} is educational and practical guidance with reusable resources. It is not software, a managed service or professional (legal, financial or tax) advice. Results depend on how you apply it, and no particular income, savings or outcome is promised.</p>
      <h2>Third-party tools</h2>
      <p>The resources refer to third-party AI and software tools. Those tools are governed by their own terms and pricing. You are responsible for reviewing any AI-generated output before you use it.</p>
      <h2>Prices and payment</h2>
      <p>The product is sold to customers in India. Prices are shown in Indian rupees (INR) before checkout and are set by us, not by your browser. Payments are processed by Razorpay through the ProdXStore checkout (pay.prodxstore.com). A purchase is complete only when the payment provider confirms the payment. GST is not charged: the price shown at checkout is the total amount you pay.</p>
      <h2>Delivery</h2>
      <p>{product.name} is a digital download delivered as one ZIP file. For purchases in India, a private download link is emailed after the payment is confirmed by the payment provider. The link expires after {GRANT_DAYS} days and allows {GRANT_LIMIT} downloads; you can request a fresh link by emailing {orderHelpEmail} with your order number. Please keep your own copy of the files.</p>
      <h2>Licence</h2>
      <p>Your use of the files is governed by the <a href="/license" className="text-paper underline">Product Licence</a>.</p>
      <h2>Refunds</h2>
      <p>See the <a href="/refund-policy" className="text-paper underline">Refund Policy</a>.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, our total liability for any claim relating to the product or this website is limited to the amount you paid for the product. We are not liable for indirect or consequential losses, such as lost profits, lost data or business interruption. Nothing in these terms limits liability that cannot be limited under the law.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India. The courts at <Tbc value={legal.courtCity} /> have jurisdiction over any dispute, without affecting any consumer rights you have to bring a claim where you live.</p>
    </LegalPage>
  );
}
