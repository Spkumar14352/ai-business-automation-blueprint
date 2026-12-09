import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { RecoveryForm } from "@/components/checkout/recovery-form";
import { regions } from "@/config/pricing";

export const metadata: Metadata = { title: "Recover your order", robots: { index: false } };

export default function OrderRecovery() {
  return (
    <>
      <PageHeader eyebrow="Order recovery" title="Lost your download link?" intro="Enter the email you used at checkout. If we find a paid order, we'll email a fresh private link." />
      <div className="container-x max-w-2xl py-14">
        <RecoveryForm />
        <p className="mt-8 text-sm text-muted">
          For your privacy this page never says whether an email has an order. Bought in {regions.intl.currency} through {regions.intl.providerLabel}? {regions.intl.providerLabel} delivers those files, and your receipt email from them contains your download.
        </p>
      </div>
    </>
  );
}
