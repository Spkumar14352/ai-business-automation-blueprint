import type { Metadata } from "next";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { product, resources } from "@/config/product";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

/**
 * India checkout (Razorpay). Whether it can run is decided at request time by
 * /api/checkout/config: closed while sales are disabled, except Razorpay TEST
 * mode on non-production deployments.
 */
const c = product.counts;
const summary: Record<string, string> = {
  ebook: `${product.pageCount}-page premium eBook (${c.chapters.value} chapters)`,
  prompts: `${c.prompts.value} copy-ready AI prompts`,
  workflows: `${c.workflows.value} automation workflow specifications`,
  agents: `${c.agents.value} AI agent configuration templates`,
  workbooks: `${c.workbooks.value} Excel workbooks`,
  bonuses: `${c.bonuses.value} bonus resources (including the workbooks)`,
};

export default function CheckoutPage() {
  return (
    <>
      <PageHeader eyebrow="Checkout · India (INR)" title={product.name} intro={product.subtitle} />
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1.2fr_1fr]">
        <CheckoutForm />
        <aside aria-labelledby="order-summary" className="rounded-card border border-line bg-card p-6 lg:self-start">
          <h2 id="order-summary" className="font-semibold">You&apos;ll receive</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {resources.map((r) => (
              <li key={r.key} className="flex gap-2.5"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />{summary[r.key] ?? r.title}</li>
            ))}
          </ul>
          <p className="mt-5 border-t border-line pt-4 text-sm text-muted">One ZIP download, delivered by email as a private link. {product.edition}. International buyers pay in USD through Gumroad once international sales open.</p>
        </aside>
      </div>
    </>
  );
}
