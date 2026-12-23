import { Sheet, Sparkles, Bot, Workflow, Braces, AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import { bonusById, bonusItems, product } from "@/config/product";
import { slotImage, type SlotKey } from "@/config/asset-registry";
import { SectionHeader } from "@/components/ui/section-header";
import { BonusResources } from "./bonus-resources";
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
 * What's included. All copy comes from the product manifest (v1.1).
 * The workbooks and the n8n pack are image-and-text rows; the three packs sit between them
 * as cards (a swipeable strip on phones). SlotFigure renders nothing when an image is
 * missing, so a missing image never leaves an empty frame.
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
      slot: "n8nStarterPack", icon: Braces, count: product.n8nStarterWorkflows, unit: "n8n starter JSON templates",
      title: n8n?.title ?? "n8n Starter Automation Pack", body: n8n?.description ?? null, format: n8n?.format ?? null,
      note: (
        <>
          <strong className="font-semibold text-paper">Starter templates, not production automations.</strong> They use manual triggers and synthetic sample data. You connect your own tools and test them before real use. Their logic passed local checks; testing inside n8n itself is still pending.
        </>
      ),
    },
  ];
  const isRow = (i: Item) => i.slot === "excelWorkbooks" || i.slot === "n8nStarterPack";
  const [firstRow, lastRow] = items.filter(isRow);
  const packs = items.filter((i) => !isRow(i));

  return (
    <section id="included" aria-labelledby="resources-title" className="section bg-ink-2">
      <div className="container-x">
        <SectionHeader
          eyebrow="What's included"
          id="resources-title"
          title={<>Practical resources, <em className="text-lime">not just pages.</em></>}
          intro={`The ${product.pageCount}-page eBook, plus everything below. Every part is built to be adapted and reused in your own business.`}
        />
        <div id="resources" className="space-y-10 md:space-y-20">
          <Row item={firstRow} />
          <ul aria-label="Prompt, agent and workflow packs" className="relative -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:p-0">
            {packs.map((item) => (
              <li key={item.slot} className="w-[82%] shrink-0 snap-start rounded-card border border-line bg-card p-4 md:w-auto md:p-6">
                <SlotFigure slot={item.slot} sizes="(min-width: 768px) 380px, 80vw" maxHeight={300} className="mb-5" />
                <Copy item={item} compact />
              </li>
            ))}
          </ul>
          <Row item={lastRow} flip />
        </div>
        <BonusResources />
        <p className="mt-8 text-sm text-muted">{product.notIncluded}</p>
      </div>
    </section>
  );
}

function Row({ item, flip = false }: { item: Item; flip?: boolean }) {
  const hasImage = Boolean(slotImage(item.slot));
  return (
    <article className={`reveal grid items-center gap-6 md:gap-12 ${hasImage ? "lg:grid-cols-2" : ""}`}>
      <SlotFigure slot={item.slot} sizes="(min-width: 1024px) 560px, 100vw" maxHeight={440} className={flip ? "lg:order-2" : ""} />
      <Copy item={item} />
    </article>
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
