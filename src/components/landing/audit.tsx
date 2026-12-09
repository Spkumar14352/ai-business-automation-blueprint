"use client";

import { useMemo, useState } from "react";
import { SectionHeader } from "@/components/ui/section-header";
import { resources } from "@/config/product";

type Freq = "daily" | "weekly" | "monthly" | "never";
type Judgement = "routine" | "mixed" | "personal";

interface Task { id: string; label: string; area: string; suggests: (typeof resources)[number]["key"][]; start: { f: Freq; j: Judgement } }

const tasks: Task[] = [
  { id: "enquiries", label: "Responding to customer enquiries", area: "Sales", suggests: ["prompts", "agents"], start: { f: "daily", j: "routine" } },
  { id: "leads", label: "Following up with sales leads", area: "Sales", suggests: ["workflows", "workbooks"], start: { f: "weekly", j: "routine" } },
  { id: "content", label: "Creating marketing content", area: "Marketing", suggests: ["prompts", "workflows"], start: { f: "weekly", j: "mixed" } },
  { id: "reports", label: "Preparing business reports", area: "Operations", suggests: ["workbooks", "prompts"], start: { f: "monthly", j: "routine" } },
  { id: "appointments", label: "Managing appointments", area: "Operations", suggests: ["workflows", "agents"], start: { f: "weekly", j: "mixed" } },
  { id: "crm", label: "Organising customer information", area: "Operations", suggests: ["workbooks"], start: { f: "weekly", j: "routine" } },
  { id: "proposals", label: "Generating proposals", area: "Sales", suggests: ["prompts", "workflows"], start: { f: "monthly", j: "personal" } },
];

const freqScore: Record<Freq, number> = { daily: 3, weekly: 2, monthly: 1, never: 0 };
const judgeScore: Record<Judgement, number> = { routine: 2, mixed: 1, personal: 0 };

type Verdict = { label: string; tone: string; rank: number };
function verdict(f: Freq, j: Judgement): Verdict {
  if (f === "never") return { label: "Not relevant", tone: "border-line-2 text-faint", rank: 0 };
  const s = freqScore[f] + judgeScore[j];
  if (j === "personal") return { label: "Keep human", tone: "border-warning/50 text-warning", rank: 1 };
  if (s >= 4) return { label: "Automate first", tone: "border-lime/60 bg-lime/10 text-lime", rank: 3 };
  return { label: "AI-assisted", tone: "border-[#7cc4ff]/50 text-[#9fd3ff]", rank: 2 };
}

const freqs: Freq[] = ["daily", "weekly", "monthly", "never"];
const judges: { v: Judgement; label: string }[] = [
  { v: "routine", label: "Same steps each time" },
  { v: "mixed", label: "Some judgement" },
  { v: "personal", label: "Needs a personal touch" },
];

export function AutomationAudit() {
  const [answers, setAnswers] = useState<Record<string, { f: Freq; j: Judgement }>>(() =>
    Object.fromEntries(tasks.map((t) => [t.id, t.start])),
  );

  const ranked = useMemo(() => {
    return tasks
      .map((t) => ({ t, v: verdict(answers[t.id].f, answers[t.id].j), score: freqScore[answers[t.id].f] + judgeScore[answers[t.id].j] }))
      .filter((r) => r.v.rank >= 2)
      .sort((a, b) => b.v.rank - a.v.rank || b.score - a.score)
      .slice(0, 3);
  }, [answers]);

  const suggested = useMemo(() => {
    const keys = new Set(ranked.flatMap((r) => r.t.suggests));
    return resources.filter((r) => keys.has(r.key));
  }, [ranked]);

  const set = (id: string, patch: Partial<{ f: Freq; j: Judgement }>) => setAnswers((a) => ({ ...a, [id]: { ...a[id], ...patch } }));

  return (
    <section id="audit" aria-labelledby="audit-title" className="section">
      <div className="container-x">
        <SectionHeader
          index="07"
          eyebrow="The audit"
          id="audit-title"
          title={<>Know what to automate <em className="text-lime">before you touch a tool.</em></>}
          intro="Try a short version of the Blueprint's audit. Example answers are filled in; change them to match your business. For each task, say how often it happens and how much judgement it needs. You'll get an illustrative priority list."
        />
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:gap-8">
          <div className="overflow-hidden rounded-card border border-line">
            <div className="hidden grid-cols-[1.6fr_1fr_1.2fr_0.9fr] gap-4 border-b border-line bg-ink-2 px-5 py-3 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-faint md:grid">
              <span>Task</span><span>How often</span><span>Nature of the work</span><span className="text-right">Verdict</span>
            </div>
            <ul className="divide-y divide-line">
              {tasks.map((t) => {
                const a = answers[t.id];
                const v = verdict(a.f, a.j);
                return (
                  <li key={t.id} className="grid grid-cols-2 gap-x-2 gap-y-2.5 px-4 py-3.5 md:grid-cols-[1.6fr_1fr_1.2fr_0.9fr] md:items-center md:gap-4 md:px-5 md:py-4">
                    <div className="col-span-2 flex items-start justify-between gap-3 md:col-span-1 md:block">
                      <div>
                      <p className="font-medium">{t.label}</p>
                      <p className="font-mono text-[0.66rem] uppercase tracking-[0.1em] text-faint">{t.area}</p>
                      </div>
                      <span aria-hidden className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.06em] md:hidden ${v.tone}`}>{v.label}</span>
                    </div>
                    <label className="block">
                      <span className="sr-only">How often: {t.label}</span>
                      <select value={a.f} onChange={(e) => set(t.id, { f: e.target.value as Freq })} className="h-11 w-full rounded-[4px] border border-line-2 bg-ink px-2 text-sm capitalize md:h-10">
                        {freqs.map((f) => <option key={f} value={f}>{f === "never" ? "Not at all" : f}</option>)}
                      </select>
                    </label>
                    <label className="block">
                      <span className="sr-only">Nature of the work: {t.label}</span>
                      <select value={a.j} onChange={(e) => set(t.id, { j: e.target.value as Judgement })} className="h-11 w-full rounded-[4px] border border-line-2 bg-ink px-2 text-sm md:h-10">
                        {judges.map((j) => <option key={j.v} value={j.v}>{j.label}</option>)}
                      </select>
                    </label>
                    <p className="hidden md:block md:text-right" aria-live="polite">
                      <span className={`inline-block rounded-full border px-2.5 py-1 font-mono text-[0.66rem] uppercase tracking-[0.08em] ${v.tone}`}>{v.label}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
          <aside aria-labelledby="audit-result" className="rounded-card border border-line bg-card p-5 md:p-7 lg:sticky lg:top-24 lg:self-start">
            <p className="eyebrow">Your illustrative result</p>
            <h3 id="audit-result" className="mt-3 font-display text-3xl">Where to start</h3>
            {ranked.length === 0 ? (
              <p className="mt-4 text-muted">Nothing stands out yet. Tasks that happen often and follow the same steps are usually the best first candidates.</p>
            ) : (
              <ol className="mt-5 space-y-3">
                {ranked.map((r, i) => (
                  <li key={r.t.id} className="flex gap-4">
                    <span className="font-mono text-sm text-lime">{String(i + 1).padStart(2, "0")}</span>
                    <span>{r.t.label}<span className="block text-sm text-faint">{r.v.label}</span></span>
                  </li>
                ))}
              </ol>
            )}
            {suggested.length > 0 && (
              <>
                <p className="eyebrow mt-7">Blueprint resources that help</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {suggested.map((r) => <li key={r.key} className="rounded-[3px] border border-line-2 px-2 py-1 text-xs text-muted">{r.title}</li>)}
                </ul>
              </>
            )}
            <p className="mt-7 border-t border-line pt-4 text-xs leading-relaxed text-faint">
              Illustration only. It doesn&apos;t estimate time or money saved. The full audit in the Blueprint goes into more detail.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
