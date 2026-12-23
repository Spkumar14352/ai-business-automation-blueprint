import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/legal-page";
import { Tbc } from "@/components/ui/tbc";
import { brand, policies, support, legal } from "@/config/site";
import { metaPixelId } from "@/config/tracking";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  // The measurement sections below appear only while the Meta Pixel is switched on (NEXT_PUBLIC_META_PIXEL_ID),
  // so the policy always describes what the site actually does.
  const ads = Boolean(metaPixelId);
  return (
    <LegalPage title="Privacy Policy" approved={policies.approved.privacy}>
      <p>This policy explains how {brand.publisher} (&ldquo;we&rdquo;), which operates {brand.siteName}, collects and uses personal information.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong className="text-paper">Launch list and updates:</strong> your email address and whether you opted in to product updates.</li>
        <li><strong className="text-paper">Support requests:</strong> your name, email, message and any order reference you give us.</li>
        <li><strong className="text-paper">Purchases:</strong> your name and email, order reference, amount, payment status, the payment provider&apos;s order and payment IDs, and when you accepted the terms. Card, UPI and bank details are entered with Razorpay and are never seen or stored by us.</li>
        <li><strong className="text-paper">Downloads:</strong> when your private download link is used, we record how many times it has been used and when it was last used, to enforce the download limit.</li>
        {ads ? (
          <>
            <li><strong className="text-paper">Technical data:</strong> basic server logs.</li>
            <li><strong className="text-paper">How you found us:</strong> the campaign tags in the link you arrived from (for example utm_source=instagram) are saved with your order so we know which posts and ads lead to sales.</li>
            <li><strong className="text-paper">Advertising measurement (only if you click &ldquo;Allow&rdquo;):</strong> the Meta Pixel records that you viewed the product, started checkout, chose the optional add-on or completed a purchase, with the order value and product names. Meta receives this with its cookies and device information. We do not send your name, email, phone number or payment details to Meta.</li>
          </>
        ) : (
          <li><strong className="text-paper">Technical data:</strong> basic server logs. Analytics or advertising tools will only be enabled after this policy is updated and, where required, with your consent.</li>
        )}
      </ul>
      <h2>How we use it</h2>
      <p>To tell you when the product launches, to deliver purchases, to answer support requests and to meet legal and tax obligations. We only send marketing updates if you opted in, and you can opt out at any time.</p>
      <h2>Service providers</h2>
      <p>We use: Razorpay (payments, through the ProdXStore checkout at pay.prodxstore.com), Supabase (order database and private file storage), Vercel (website hosting){ads ? ", Meta Platforms (advertising measurement, only with your consent)" : ""} and Google Gmail (order and support emails, sent from prodxstoresupport@gmail.com). Each processes only the data it needs for that service.</p>
      {ads && (
        <>
          <h2>Cookies and your choice</h2>
          <p>On this site and on the checkout at pay.prodxstore.com we ask before using Meta cookies. If you choose &ldquo;No thanks&rdquo;, no Meta cookies are set and nothing is sent to Meta. Your choice is remembered for 6 months in a cookie named pxs_consent, and you can change it at any time with &ldquo;Cookie settings&rdquo; at the bottom of the page. Test purchases are never reported.</p>
        </>
      )}
      <h2>Retention</h2>
      <p>Order, payment and invoice records are kept for 8 years, as needed for accounting and tax records. Support messages are kept for 2 years after your last message.</p>
      <h2>Your rights</h2>
      <p>You can ask to access, correct or delete your personal data, or withdraw consent for marketing, by contacting us{support.email ? <> at {support.email}</> : null}.</p>
      <h2>Contact</h2>
      <p>Grievance officer: <Tbc value={legal.grievanceOfficer} />, {legal.grievanceEmail}.</p>
    </LegalPage>
  );
}
