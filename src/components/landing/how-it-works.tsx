import Link from "next/link";
import { ArrowRight, ScanSearch, ListChecks, RefreshCw, type LucideIcon } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";

const steps: { n: string; icon: LucideIcon; title: string; body: string; link?: { href: string; label: string } }[] = [
  { n: "01", icon: ScanSearch, title: "Audit your business", body: "Identify repetitive tasks and processes that are suitable for AI assistance.", link: { href: "/details#audit", label: "Try a short version of the audit" } },
  { n: "02", icon: ListChecks, title: "Pick your first workflows", body: "Use the Blueprint's guidance and resources to choose the opportunities that matter most to you." },
  { n: "03", icon: RefreshCw, title: "Implement and improve", body: "Apply the workflows, review the results and improve your processes step by step." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="section">
      <div className="container-x">
        <SectionHeader eyebrow="How it works" id="how-title" title={<>From audit to working process <em className="text-lime">in three moves.</em></>} />
        <ol className="relative grid gap-3 md:grid-cols-3 md:gap-4">
          <span aria-hidden className="absolute left-0 right-0 top-[3.25rem] hidden h-px bg-gradient-to-r from-lime/60 via-line-2 to-line md:block" />
          {steps.map(({ n, icon: Icon, title, body, link }) => (
            <li key={n} className="relative rounded-card border border-line bg-card p-5 md:p-7">
              <div className="flex items-center justify-between">
                <span className="relative grid size-10 md:size-11 place-items-center rounded-[4px] border border-lime/50 bg-ink"><Icon aria-hidden className="size-5 text-lime" /></span>
                <span aria-hidden className="font-display text-5xl leading-none text-faint/80 md:text-6xl">{n}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold md:mt-8 md:text-xl">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted md:mt-2 md:text-base">{body}</p>
              {link && <Link href={link.href} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-lime underline-offset-4 hover:underline">{link.label} <ArrowRight aria-hidden className="size-4" /></Link>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
