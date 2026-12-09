import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { SupportForm } from "@/components/support-form";
import { support } from "@/config/site";
import { Notice } from "@/components/ui/notice";
import { isSupportFormOpen } from "@/lib/launch";

export const metadata: Metadata = { title: "Support", description: "Contact ProdX Digital support.", alternates: { canonical: "/support" } };

export default function SupportPage() {
  return (
    <>
      <PageHeader eyebrow="Contact and support" title="How can we help?" intro="Questions about the product, an order or a download. We reply by email." />
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1.3fr_1fr]">
        {isSupportFormOpen() ? (
          <SupportForm />
        ) : (
          <div>
            <Notice tone="warning">The contact form isn&apos;t connected yet and will open before launch. {support.email ? <>Please email <a className="text-paper underline" href={`mailto:${support.email}`}>{support.email}</a> instead.</> : null}</Notice>
          </div>
        )}
        <aside className="space-y-6 text-sm">
          <div className="rounded-card border border-line bg-card p-6">
            <h2 className="font-semibold">Email</h2>
            <p className="mt-2 text-muted">{support.email ? <a href={`mailto:${support.email}`} className="text-paper underline underline-offset-4">{support.email}</a> : "A support email address will be published before launch."}</p>
          </div>
          <div className="rounded-card border border-line bg-card p-6">
            <h2 className="font-semibold">Common requests</h2>
            <ul className="mt-3 space-y-2 text-muted">
              <li><Link href="/order-recovery" className="hover:text-paper">Recover a download link →</Link></li>
              <li><Link href="/refund-policy" className="hover:text-paper">Refund policy →</Link></li>
              <li><Link href="/#faq" className="hover:text-paper">FAQ →</Link></li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
