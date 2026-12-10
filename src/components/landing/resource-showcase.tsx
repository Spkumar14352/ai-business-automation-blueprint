import { Sheet, Sparkles, Bot, Workflow, Braces, AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import { bonusById, bonusItems, product } from "@/config/product";
import { slotImage, type SlotKey } from "@/config/asset-registry";
import { SectionHeader } from "@/components/ui/section-header";
import { SlotFigure } from "./slot-image";

interface Item {
  slot: SlotKey;
  icon: typeof Sheet;
  count: number;
  unit: string;
  title: string;
  body: string | null;
  format: string | null;
  list?: string[];
  note?: ReactNode;
}

/**
 * Resource showcase. All copy comes from the product manifest (v1.1).
 * Items whose image exists render as alternating image-and-text rows; items
 * without an image render as compact cards, so a missing image never leaves an
 * empty frame.
 */
export function ResourceShowcase() {
  const workbooks = bonusItems.filter((b) => /^XLSX/i.test(b.format ?? ""));
  const prompts = bonusById("BR-009");
  const agents = bonusById("BR-007");
  const workflows = bonusById("BR-008");
  const n8n = bonusById("BR-010");
  const items: Item[] = [
    {
      slot: "excelWorkbooks", icon: Sheet, count: product.counts.workbooks.value, unit: "Excel workbooks",
      title: "Six editable Excel workbooks",
      body: "Spreadsheets for planning, tracking and estimating, each with a PDF and Markdown guide.",
      format: workbooks[0]?.format ?? null,
      list: workbooks.map((w) => w.title),
    },
    { slot: "promptVault", icon: Sparkles, count: product.counts.prompts.value, unit: "AI prompts", title: prompts?.title ?? "AI Business Prompt Vault", body: prompts?.description ?? null, format: prompts?.format ?? null },
    { slot: "agentTemplates", icon: Bot, count: product.counts.agents.value, unit: "Agent templates", title: agents?.title ?? "AI Agent Configuration Pack", body: agents?.description ?? null, format: agents?.format ?? null },
    { slot: "workflowLibrary", icon: Workflow, count: product.counts.workflows.value, unit: "Documented workflows", title: workflows?.title ?? "Business Automation Workflow Library", body: workflows?.description ?? null, format: workflows?.format ?? null },
    {
      slot: "n8nStarterPack", icon: Braces, count: product.n8nStarterWorkflows, unit: "n8n starter workflows",
      title: n8n?.title ?? "n8n Starter Automation Pack", body: n8n?.description ?? null, format: n8n?.format ?? null,
      note: (
        <>
          <strong className="font-semibold text-paper">Starter templates, not production automations.</strong> They use manual triggers and synthetic sample data. You connect your own tools and test them before real use. Their logic passed local checks; testing inside n8n itself is still pending.
        </>
      ),
    },
  ];
  const featured = items.filter((i) => slotImage(i.slot));
  const compact = items.filter((i) => !slotImage(i.slot));

  return (
    <section id="resources" aria-labelledby="resources-title" className="section bg-ink-2">
      <div className="container-x">
        <SectionHeader
          eyebrow="Inside the toolkit"
          id="resources-title"
          title={<>The resources, <em className="text-lime">up close.</em></>}
          intro="What each part of the package contains, as listed in the product manifest."
        />
        {featured.length > 0 && (
          <div className="space-y-12 md:space-y-20">
            {featured.map((item, i) => (
              <article key={item.slot} className="grid items-center gap-6 md:gap-12 lg:grid-cols-2">
                <SlotFigure slot={item.slot} sizes="(min-width: 1024px) 560px, 100vw" maxHeight={360} imgClassName="max-sm:!max-h-[260px]" className={i % 2 === 1 ? "lg:order-2" : ""} />
                <Copy item={item} />
              </article>
            ))}
          </div>
        )}
        {compact.length > 0 && (
          <ul className={`grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3 ${featured.length ? "mt-12 md:mt-20" : ""}`}>
            {compact.map((item) => (
              <li key={item.slot} className="rounded-card border border-line bg-card p-5 md:p-6"><Copy item={item} compact /></li>
            ))}
          </ul>
        )}
        <p className="mt-8 text-sm text-muted">{product.notIncluded}</p>
      </div>
    </section>
  );
}

function Copy({ item, compact = false }: { item: Item; compact?: boolean }) {
  const Icon = item.icon;
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-[4px] border border-line-2 bg-ink text-lime"><Icon aria-hidden className="size-5" /></span>
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted"><span className="font-display text-2xl normal-case tracking-normal text-paper tabular-nums">{item.count}</span> {item.unit}</p>
      </div>
      <h3 className={`mt-4 ${compact ? "text-lg font-semibold" : "font-display text-2xl md:text-3xl"}`}>{item.title}</h3>
      {item.body && <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">{item.body}</p>}
      {item.list && item.list.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm text-paper/90">{item.list.map((l) => <li key={l} className="flex gap-2"><span aria-hidden className="text-lime">→</span>{l}</li>)}</ul>
      )}
      {item.note && (
        <p className="mt-4 flex gap-2.5 rounded-[4px] border border-warning/40 bg-warning/5 p-3 text-sm leading-relaxed text-muted" role="note">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" /><span>{item.note}</span>
        </p>
      )}
      {item.format && <p className="mt-3 font-mono text-xs text-faint">{item.format}</p>}
    </div>
  );
}
