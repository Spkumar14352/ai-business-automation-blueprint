import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/legal-page";
import { Tbc } from "@/components/ui/tbc";
import { brand, policies, support } from "@/config/site";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy" approved={policies.approved.privacy}>
      <p>This policy explains how {brand.publisher} (&ldquo;we&rdquo;), which operates {brand.siteName}, collects and uses personal information.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong className="text-paper">Launch list and updates:</strong> your email address, the region you selected and whether you opted in to product updates.</li>
        <li><strong className="text-paper">Support requests:</strong> your name, email, message and any order reference you give us.</li>
        <li><strong className="text-paper">Purchases:</strong> your name and email, order reference, amount, payment status, the payment provider&apos;s order and payment IDs, and when you accepted the terms. Card, UPI and bank details are entered with Razorpay and are never seen or stored by us.</li>
        <li><strong className="text-paper">Downloads:</strong> when your private download link is used, we record the time, IP address and browser type to enforce download limits and prevent link sharing.</li>
        <li><strong className="text-paper">Technical data:</strong> basic server logs. Analytics or advertising tools will only be enabled after this policy is updated and, where required, with your consent.</li>
      </ul>
      <h2>How we use it</h2>
      <p>To tell you when the product launches, to deliver purchases, to answer support requests and to meet legal and tax obligations. We only send marketing updates if you opted in, and you can opt out at any time.</p>
      <h2>Service providers</h2>
      <p>The storefront is built to use: Razorpay (payments in India), Gumroad (international purchases), Supabase (database and private file storage), Vercel (hosting) and a transactional email provider. The confirmed list, with where each stores data, will be published here: <Tbc value={null} />.</p>
      <h2>Retention</h2>
      <p>We keep data only as long as needed for the purposes above or as required by law. Retention periods: <Tbc value={null} />.</p>
      <h2>Your rights</h2>
      <p>You can ask to access, correct or delete your personal data, or withdraw consent for marketing, by contacting us{support.email ? <> at {support.email}</> : null}.</p>
      <h2>Contact</h2>
      <p>Data contact and grievance officer details: <Tbc value={null} />.</p>
    </LegalPage>
  );
}
