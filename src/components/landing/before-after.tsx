import { SectionHeader } from "@/components/ui/section-header";

const rows = [
  ["Random prompts typed from memory", "An organised prompt library for each business task"],
  ["Follow-ups sent when someone remembers", "A structured follow-up workflow with a review step"],
  ["Customer details scattered across apps", "Editable trackers that keep information in one place"],
  ["Trying tool after tool", "Guided criteria for choosing tools that fit the job"],
  ["No plan, just experiments", "A prioritised action plan, one workflow at a time"],
];

export function BeforeAfter() {
  return (
    <section aria-labelledby="ba-title" className="section bg-ink-2">
      <div className="container-x">
        <SectionHeader index="08" eyebrow="Before and after" id="ba-title" title={<>From ad-hoc experiments to <em className="text-lime">a repeatable system.</em></>} />
        <div className="overflow-hidden rounded-card border border-line">
          <div className="grid grid-cols-2 border-b border-line font-mono text-[0.68rem] uppercase tracking-[0.12em]">
            <p className="px-3.5 py-3 text-faint md:px-8">Without a system</p>
            <p className="border-l border-line px-3.5 py-3 text-lime md:px-8">With the Blueprint</p>
          </div>
          <ul className="divide-y divide-line">
            {rows.map(([before, after]) => (
              <li key={before} className="grid grid-cols-2">
                <p className="px-3.5 py-3.5 text-sm text-muted line-through decoration-line-2 md:px-8 md:py-5 md:text-base">{before}</p>
                <p className="border-l border-line bg-card px-3.5 py-3.5 text-sm md:px-8 md:py-5 md:text-base">{after}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-sm text-faint">Results depend on your business, the tools you choose and how consistently you apply them.</p>
      </div>
    </section>
  );
}
