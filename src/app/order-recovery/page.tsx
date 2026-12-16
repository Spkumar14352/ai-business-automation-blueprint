import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { orderHelpEmail } from "@/config/site";

export const metadata: Metadata = { title: "Recover your order", robots: { index: false } };

export default function OrderRecovery() {
  return (
    <>
      <PageHeader eyebrow="Order recovery" title="Lost your download link?" intro="We'll send you a fresh private link." />
      <div className="container-x max-w-2xl py-14">
        <p className="leading-relaxed text-muted">
          Email <a href={`mailto:${orderHelpEmail}`} className="text-paper underline underline-offset-4">{orderHelpEmail}</a> from the address you used at checkout, with your order number (it starts with PXS-). We&apos;ll check the order and send a new download link.
        </p>
      </div>
    </>
  );
}
