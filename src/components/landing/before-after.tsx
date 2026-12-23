import { ChevronDown, Store, ShoppingBag, MessageCircleQuestion, Briefcase, ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { Badge } from "@/components/ui/badge";

/**
 * Illustrative examples only: how the method could change a routine task. Each names the
 * Blueprint resources it uses (workflow IDs from the n8n starter pack and workflow library).
 * No customer results, savings or time figures.
 */
const examples = [
  {
    icon: Store, who: "A coaching business", task: "New enquiries",
    before: "Enquiries arrive in chat and email and get answered whenever there's time, in whatever order.",
    after: "Enquiries are captured in one place and scored with a written rubric. The owner reviews each suggested score before replying.",
    uses: ["WF-001 Lead capture", "WF-002 Lead qualification", "AG-003 Lead Generation Agent"],
  },
  {
    icon: ShoppingBag, who: "An online store", task: "Product listings",
    before: "Every product description is written from scratch, and the tone differs from one listing to the next.",
    after: "A reusable prompt drafts each description from the product facts. A person edits and approves it before publishing.",
    uses: ["WF-011 Product descriptions", "AG-009 E-commerce Operations Agent"],
  },
  {
    icon: MessageCircleQuestion, who: "A local service business", task: "Customer questions",
    before: "The same questions about prices, timings and bookings are typed out by hand, every day.",
    after: "Approved answers live in one FAQ source. An assistant drafts replies from it, and anything unusual goes to the owner.",
    uses: ["WF-010 FAQ automation", "AG-008 Customer Support Agent"],
  },
  {
    icon: Briefcase, who: "A consultant", task: "Meeting follow-up",
    before: "Notes sit in a notebook, and the summary and next steps go out days later, if at all.",
    after: "Notes are turned into a structured summary draft with actions and owners, checked before it's sent.",
    uses: ["WF-017 Meeting summaries", "Prompt Vault"],
  },
];

export function BeforeAfter() {
  return (
    <section id="examples" aria-labelledby="ba-title" className="section bg-ink-2">
      <div className="container-x">
        <SectionHeader
          eyebrow="Before and after"
          id="ba-title"
          title={<>From ad-hoc tasks to <em className="text-lime">a repeatable routine.</em></>}
          intro={<><Badge>Illustrative examples</Badge> <span className="ml-1">How the method could be applied to everyday tasks. These are not customer results.</span></>}
        />
        <ul className="grid gap-4 md:grid-cols-2">
          {examples.slice(0, 2).map((e) => <Example key={e.who} {...e} />)}
        </ul>
        <details className="group mt-4">
          <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-sm font-semibold hover:text-lime [&::-webkit-details-marker]:hidden">
            <ChevronDown aria-hidden className="size-4 shrink-0 text-lime transition-transform group-open:rotate-180" />
            {examples.length - 2} more examples: a local service business and a consultant
          </summary>
          <ul className="mt-3 grid gap-4 md:grid-cols-2">
            {examples.slice(2).map((e) => <Example key={e.who} {...e} />)}
          </ul>
        </details>
        <p className="mt-5 text-sm text-faint">Results depend on your business, the tools you choose and how consistently you apply them.</p>
      </div>
    </section>
  );
}

function Example({ icon: Icon, who, task, before, after, uses }: (typeof examples)[number]) {
  return (
    <li className="reveal flex flex-col overflow-hidden rounded-card border border-line bg-card">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4 md:px-6">
        <Icon aria-hidden className="size-5 text-lime" />
        <h3 className="font-semibold">{who}</h3>
        <span className="ml-auto font-mono text-[0.68rem] uppercase tracking-[0.1em] text-faint">{task}</span>
      </div>
      <div className="grid flex-1 sm:grid-cols-[1fr_auto_1fr]">
        <div className="p-5 md:p-6">
          <p className="eyebrow text-faint">Before</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{before}</p>
        </div>
        <span aria-hidden className="hidden items-center text-lime sm:flex"><ArrowRight className="size-5" /></span>
        <div className="border-t border-line bg-lime/[0.05] p-5 sm:border-l sm:border-t-0 md:p-6">
          <p className="eyebrow text-lime">With the Blueprint</p>
          <p className="mt-2 text-sm leading-relaxed text-paper/90">{after}</p>
        </div>
      </div>
      <p className="border-t border-line px-5 py-3 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-muted md:px-6">
        <span className="text-faint">Uses:</span> {uses.join(" · ")}
      </p>
    </li>
  );
}
