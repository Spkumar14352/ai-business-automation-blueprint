import { ClipboardList, MessagesSquare, PenLine, FolderTree, Compass, Route } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";

const pains = [
  { icon: ClipboardList, title: "Repetitive admin", body: "The same emails, updates and data entry, every week, done by hand." },
  { icon: MessagesSquare, title: "Inconsistent follow-ups", body: "Enquiries and leads go quiet because there's no reliable routine for replying." },
  { icon: PenLine, title: "Content takes too long", body: "Marketing posts, descriptions and newsletters eat hours you meant for the business." },
  { icon: FolderTree, title: "Scattered information", body: "Customer details, orders and notes live across chats, sheets and memory." },
  { icon: Compass, title: "Too many AI tools", body: "New tools appear daily, and it's hard to know which ones actually fit your work." },
  { icon: Route, title: "No plan to implement", body: "You've tried a few prompts, but there's no structured path from idea to routine." },
];

export function PainPoints() {
  return (
    <section aria-labelledby="pain-title" className="section">
      <div className="container-x">
        <SectionHeader
          index="01"
          eyebrow="The problem"
          id="pain-title"
          title={<>Your business shouldn&apos;t depend on <em className="text-lime">endless manual work.</em></>}
          intro="Most small businesses aren't short of effort. They're short of time, because routine tasks quietly take over the week."
        />
        <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {pains.map(({ icon: Icon, title, body }) => (
            <li key={title} className="bg-ink p-5 md:p-7">
              <h3 className="flex items-center gap-3 font-semibold md:block md:text-lg"><Icon aria-hidden className="size-5 shrink-0 text-lime" /><span className="md:mt-5 md:block">{title}</span></h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted md:mt-2 md:text-base">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
