import { Store, ShoppingBag, Laptop, Briefcase, Megaphone, Clapperboard } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { Badge } from "@/components/ui/badge";

const cases = [
  { icon: Store, who: "Small business owners", problem: "Answering the same customer questions every day.", approach: "A prompt set and reply workflow for common enquiries, with a person approving each answer.", res: "Prompt library · Workflows" },
  { icon: ShoppingBag, who: "E-commerce owners", problem: "Writing product descriptions and order updates by hand.", approach: "Reusable description prompts and a tracker for order communication.", res: "Prompt library · Workbooks" },
  { icon: Laptop, who: "Freelancers", problem: "Proposals and client follow-ups take evenings.", approach: "A proposal drafting workflow and a simple client pipeline sheet.", res: "Workflows · Workbooks" },
  { icon: Briefcase, who: "Consultants", problem: "Turning meeting notes into reports is slow.", approach: "An assistant configuration that structures notes into a report draft for review.", res: "Agent configurations" },
  { icon: Megaphone, who: "Marketing agencies", problem: "Content planning differs across every client.", approach: "A shared content workflow and prompt templates adapted per client.", res: "Workflows · Prompt library" },
  { icon: Clapperboard, who: "Content creators", problem: "Ideas, scripts and captions pile up.", approach: "A content pipeline from idea to caption, with prompts for each stage.", res: "Prompt library · Planner" },
];

export function UseCases() {
  return (
    <section aria-labelledby="uses-title" className="section bg-ink-2">
      <div className="container-x">
        <SectionHeader index="10" eyebrow="Use cases" id="uses-title" title={<>How different businesses <em className="text-lime">might apply it.</em></>} intro={<><Badge>Illustrative scenarios</Badge> <span className="ml-1">These are examples of how the method can be applied, not customer results.</span></>} />
        <ul tabIndex={0} aria-label="Use cases (scroll sideways on small screens)" className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 [scrollbar-width:thin] focus-visible:outline-offset-[-2px] md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3">
          {cases.map(({ icon: Icon, who, problem, approach, res }) => (
            <li key={who} className="flex w-[82%] shrink-0 snap-start flex-col rounded-card border border-line bg-card p-5 sm:w-[60%] md:w-auto md:p-6">
              <div className="flex items-center gap-3"><Icon aria-hidden className="size-5 text-lime" /><h3 className="font-semibold">{who}</h3></div>
              <dl className="mt-5 space-y-4 text-sm">
                <div><dt className="eyebrow">Problem</dt><dd className="mt-1 leading-relaxed text-paper/90">{problem}</dd></div>
                <div><dt className="eyebrow">AI-assisted approach</dt><dd className="mt-1 leading-relaxed text-muted">{approach}</dd></div>
              </dl>
              <p className="mt-auto border-t border-line pt-4 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-lime">{res}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
