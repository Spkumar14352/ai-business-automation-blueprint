"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Plus, Minus } from "lucide-react";
import { chapters, product, resources } from "@/config/product";
import { SectionHeader } from "@/components/ui/section-header";
import { Badge } from "@/components/ui/badge";
import { SlotFigure } from "./slot-image";

export function ChapterExplorer() {
  const [open, setOpen] = useState<number | null>(null);
  const pending = chapters.some((c) => !c.title);
  // Until the approved table of contents exists, show one compact block instead
  // of 14 identical "to be confirmed" rows. The accordion returns automatically
  // as soon as any chapter has a title.
  const compact = chapters.every((c) => !c.title);
  // Titles but no summaries yet: a plain table of contents, not an accordion of empty panels.
  const titlesOnly = !compact && chapters.every((c) => !c.description && c.outcomes.length === 0 && c.relatedResources.length === 0);
  return (
    <section id="chapters" aria-labelledby="chapters-title" className="section bg-ink-2">
      <div className="container-x grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeader
            eyebrow="Inside the book"
            id="chapters-title"
            title={<>{chapters.length} chapters, from first audit to <em className="text-lime">working process.</em></>}
            intro="Each chapter pairs a clear explanation with the resources you need to apply it."
          />
          {pending && (
            <div className="-mt-3 md:-mt-6"><Badge tone="warning">Table of contents pending approval</Badge></div>
          )}
          <SlotFigure slot="ebookInterior" sizes="(min-width: 1024px) 420px, 100vw" maxHeight={360} className="mb-2" />
        </div>
        {compact ? (
          <div>
            <ol aria-label="Chapters" className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {chapters.map((c) => (
                <li key={c.number} className="grid aspect-square place-items-center rounded-[3px] border border-line-2 bg-ink font-mono text-xs tabular-nums text-muted sm:text-sm">
                  <span className="sr-only">Chapter </span>{String(c.number).padStart(2, "0")}
                </li>
              ))}
            </ol>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              Chapter titles, summaries and learning outcomes will be published here once the table of contents is approved.
            </p>
          </div>
        ) : titlesOnly ? (
          <TitleExplorer />
        ) : (
        <ol className="divide-y divide-line border-y border-line">
          {chapters.map((c) => {
            const isOpen = open === c.number;
            const panelId = `chapter-panel-${c.number}`;
            const related = resources.filter((r) => c.relatedResources.includes(r.key));
            return (
              <li key={c.number}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : c.number)}
                    className="flex w-full items-center gap-6 py-5 text-left transition-colors hover:text-lime"
                  >
                    <span className="w-10 font-mono text-sm tabular-nums text-faint">{String(c.number).padStart(2, "0")}</span>
                    <span className={`flex-1 font-display text-2xl ${c.title ? "" : "text-faint"}`}>
                      {c.title ?? `Chapter ${c.number}: title to be confirmed`}
                    </span>
                    {isOpen ? <Minus aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" />}
                  </button>
                </h3>
                <div id={panelId} role="region" aria-label={`Chapter ${c.number} details`} hidden={!isOpen} className="pb-6 pl-16 pr-4">
                  {c.description ? (
                    <p className="leading-relaxed text-muted">{c.description}</p>
                  ) : (
                    <p className="text-sm text-faint">Development placeholder. The approved chapter summary will appear here.</p>
                  )}
                  {c.outcomes.length > 0 && (
                    <>
                      <p className="eyebrow mt-5">You&apos;ll be able to</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">{c.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
                    </>
                  )}
                  {related.length > 0 && (
                    <p className="mt-4 flex flex-wrap gap-2">{related.map((r) => <Badge key={r.key} tone="lime">{r.title}</Badge>)}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        )}
      </div>
    </section>
  );
}

/** Titles and page numbers only (no approved summaries): an explorer with a book map and page ranges. */
function TitleExplorer() {
  const [open, setOpen] = useState<number | null>(1);
  const total = product.pageCount;
  const rows = chapters.map((c, i) => {
    const next = chapters[i + 1]?.page ?? null;
    const end = c.page != null && next != null ? next - 1 : null;
    return { ...c, end, length: c.page != null && end != null ? end - c.page + 1 : null };
  });
  const longest = Math.max(...rows.map((r) => r.length ?? 0), 1);
  return (
    <div>
      <div aria-hidden className="mb-5 flex h-2.5 overflow-hidden rounded-full bg-line">
        {rows.map((r) => (
          <span key={r.number} className={`h-full border-r border-ink-2 transition-colors ${open === r.number ? "bg-lime" : "bg-line-2"}`} style={{ flexGrow: r.length ?? 4 }} />
        ))}
      </div>
      <p className="mb-4 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-faint">{chapters.length} chapters · {total}-page eBook · select a chapter to expand</p>
      <ol aria-label="Chapters" className="divide-y divide-line border-y border-line">
        {rows.map((c) => {
          const isOpen = open === c.number;
          const panelId = `chapter-panel-${c.number}`;
          return (
            <li key={c.number}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : c.number)}
                className={`group flex w-full items-center gap-4 py-4 text-left transition-colors md:gap-6 ${isOpen ? "text-lime" : "hover:text-lime"}`}
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-[4px] border font-mono text-xs tabular-nums ${isOpen ? "border-lime bg-lime text-ink" : "border-line-2 text-faint"}`}><span className="sr-only">Chapter </span>{String(c.number).padStart(2, "0")}</span>
                <span className="flex-1 font-display text-xl text-paper md:text-2xl">{c.title}</span>
                {c.page != null && <span className="hidden font-mono text-xs tabular-nums text-muted sm:inline">p. {c.page}</span>}
                <ChevronDown aria-hidden className={`size-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              <div id={panelId} role="region" aria-label={`Chapter ${c.number} details`} hidden={!isOpen} className="pb-5 pl-[3.25rem] pr-2 md:pl-[3.75rem]">
                <p className="text-sm text-muted">
                  {c.page != null && c.end != null ? <>Pages {c.page}–{c.end} · {c.length} pages</> : c.page != null ? <>Starts on page {c.page}</> : null}
                </p>
                {c.length != null && (
                  <div aria-hidden className="mt-2 h-1.5 max-w-sm overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-lime" style={{ width: `${(c.length / longest) * 100}%` }} /></div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
