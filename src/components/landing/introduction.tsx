import { BookOpen, LayoutTemplate, Workflow, Ban } from "lucide-react";
import { SlotFigure } from "./slot-image";

const parts = [
  { icon: BookOpen, label: "Educational guidance", body: "Explains what AI can and can't do for everyday business tasks, in plain language." },
  { icon: LayoutTemplate, label: "Reusable templates", body: "Prompts, workbooks and checklists you adapt to your own business." },
  { icon: Workflow, label: "Example workflows", body: "Worked processes that show how the pieces fit together, step by step." },
];

export function Introduction() {
  return (
    <section aria-labelledby="intro-title" className="section bg-ink-2">
      <div className="container-x grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <p className="eyebrow flex items-center gap-3"><span className="text-lime">02</span><span aria-hidden className="h-px w-8 bg-line-2" />Why the Blueprint exists</p>
          <h2 id="intro-title" className="mt-5 font-display text-display-lg text-balance">
            The bridge between <em className="text-lime">learning</em> about AI and <em className="text-lime">using</em> it.
          </h2>
          <p className="mt-4 leading-relaxed text-muted md:mt-6 md:text-lg">
            There&apos;s no shortage of AI theory. What&apos;s missing for most business owners is a practical route from &ldquo;that sounds useful&rdquo; to a process that runs every week. The Blueprint gives you that route, with the materials to follow it.
          </p>
          <SlotFigure slot="ebookCover" sizes="(min-width: 1024px) 260px, 200px" maxHeight={380} className="mt-8 w-fit max-w-[200px] md:max-w-[260px] [&_img]:rounded-[4px] [&_img]:shadow-2xl [&_img]:shadow-black/60" />
        </div>
        <div className="space-y-3 md:space-y-4">
          {parts.map(({ icon: Icon, label, body }) => (
            <div key={label} className="flex gap-4 rounded-card border border-line bg-card p-4 md:gap-5 md:p-6">
              <Icon aria-hidden className="mt-1 size-5 shrink-0 text-lime" />
              <div>
                <h3 className="font-semibold">{label}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted md:mt-1.5 md:text-base">{body}</p>
              </div>
            </div>
          ))}
          <div className="flex gap-4 rounded-card border border-dashed border-line-2 p-4 md:gap-5 md:p-6">
            <Ban aria-hidden className="mt-1 size-5 shrink-0 text-faint" />
            <div>
              <h3 className="font-semibold">What it isn&apos;t</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted md:mt-1.5 md:text-base">
                It isn&apos;t software and it doesn&apos;t run your business for you. You choose the tools, set up the workflows and review what the AI produces.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
