import { Check, X } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";

const forList = [
  "Small business and MSME owners", "Entrepreneurs and solopreneurs", "Freelancers and consultants", "Agency owners",
  "Online store owners", "Content creators", "Professionals who want practical AI productivity", "Beginners with no coding background",
];
const notFor = [
  "People expecting guaranteed income",
  "People looking for a fully automated, done-for-you business",
  "People unwilling to implement the workflows or review AI-generated output",
  "People expecting third-party software subscriptions to be included",
];

export function Audience() {
  return (
    <section aria-labelledby="aud-title" className="section">
      <div className="container-x">
        <SectionHeader eyebrow="Who it's for" id="aud-title" title={<>Built for people who <em className="text-lime">run the business themselves.</em></>} />
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-card border border-line bg-card p-5 md:p-9">
            <h3 className="font-display text-2xl md:text-3xl">A good fit if you are</h3>
            <ul className="mt-4 grid gap-2.5 text-sm sm:grid-cols-2 md:mt-6 md:gap-3 md:text-base">
              {forList.map((i) => <li key={i} className="flex gap-2.5"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />{i}</li>)}
            </ul>
          </div>
          <div className="rounded-card border border-dashed border-line-2 p-5 md:p-9">
            <h3 className="font-display text-2xl md:text-3xl">Probably not the right fit for</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted md:mt-6 md:space-y-3 md:text-base">
              {notFor.map((i) => <li key={i} className="flex gap-2.5"><X aria-hidden className="mt-0.5 size-4 shrink-0 text-faint" />{i}</li>)}
            </ul>
            <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-muted">
              The Blueprint isn&apos;t software and doesn&apos;t run your business for you. You choose the tools, set up the workflows and review what the AI produces.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
