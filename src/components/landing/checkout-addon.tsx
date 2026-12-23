import Image from "next/image";
import { Check, Plus } from "lucide-react";
import { centralAddons } from "@/lib/payments/central";

/** What the optional Template Kit contains (from its v1.0 manifest). */
const KIT_POINTS = [
  "60 ready-to-edit drafts: 15 sales and enquiry emails, 15 WhatsApp business replies",
  "10 customer support responses, 10 payment reminders and updates, 10 onboarding emails",
  "14-page PDF, editable Word (DOCX) file and copy-ready text, plus a CSV index",
];

/**
 * Optional checkout add-on preview. Shown only while the central checkout offers the add-on to live
 * buyers; it is sold separately at checkout and is not part of the Blueprint bundle.
 */
export async function CheckoutAddon() {
  const addon = (await centralAddons()).find((a) => /template kit/i.test(a.product_name));
  if (!addon) return null;
  const major = addon.price_paise / 100;
  const price = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: Number.isInteger(major) ? 0 : 2 }).format(major);
  return (
    <section id="checkout-addon" aria-labelledby="addon-title" className="section pt-0">
      <div className="container-x">
        <div className="grid items-center gap-6 rounded-card border border-dashed border-lime/50 bg-ink-2 p-5 sm:p-7 md:grid-cols-[200px_1fr] md:gap-10 md:p-10">
          <Image
            src="/product/template-kit.webp"
            alt="Business Communication Template Kit by ProdX Digital: 60 templates"
            width={512}
            height={512}
            sizes="(min-width: 768px) 200px, 160px"
            className="mx-auto h-40 w-40 rounded-[10px] border border-line object-cover md:h-[200px] md:w-[200px]"
          />
          <div>
            <p className="eyebrow flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-lime/60 px-2.5 py-0.5 text-lime">Optional add-on</span>
              <span className="text-faint">Not included in the Blueprint</span>
            </p>
            <h2 id="addon-title" className="mt-4 font-display text-2xl text-balance md:text-3xl">
              {addon.product_name} <span className="whitespace-nowrap text-lime">+{price}</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
              Ready-to-customize English drafts for everyday customer messages. Tick it on the checkout page if you want it;
              leave it unticked and you pay only for the Blueprint.
            </p>
            <ul className="mt-4 grid gap-2 text-sm">
              {KIT_POINTS.map((t) => (
                <li key={t} className="flex gap-2.5"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" /><span>{t}</span></li>
              ))}
            </ul>
            <p className="mt-4 flex items-start gap-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-faint">
              <Plus aria-hidden className="mt-0.5 size-3.5 shrink-0" /><span>Added only at checkout · separate private download link · {price} one-time</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
