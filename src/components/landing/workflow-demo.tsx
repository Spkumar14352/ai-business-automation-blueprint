"use client";

import { useEffect, useRef, useState } from "react";
import { MousePointerClick, FileJson, ShieldCheck, UserCheck, Play, RotateCcw, AlertTriangle } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";

/**
 * In-browser walkthrough of the four stages every n8n starter template in the pack follows
 * (manual trigger → synthetic input → validate & process → human review), using the WF-002
 * lead-qualification rubric and the fictional enquiry L-0001 from Chapter 4 of the eBook.
 * Nothing here connects to n8n or any other service.
 */

interface Enquiry {
  id: string;
  label: string;
  business: string;
  permission: boolean;
  optOut: boolean;
  scores: { name: string; max: number; value: number | null; reason: string }[];
}

const enquiries: Enquiry[] = [
  {
    id: "L-0001",
    label: "L-0001 · complete enquiry",
    business: "Fictional coaching enquiry",
    permission: true,
    optOut: false,
    scores: [
      { name: "Offer fit", max: 30, value: 30, reason: "Fits the offer" },
      { name: "Intent", max: 25, value: 25, reason: "Requests a quote" },
      { name: "Budget", max: 20, value: 20, reason: "Compatible" },
      { name: "Timeline", max: 15, value: 7, reason: "31–90 days" },
      { name: "Completeness", max: 10, value: 10, reason: "All required facts" },
    ],
  },
  {
    id: "L-0002",
    label: "L-0002 · budget unknown",
    business: "Second fictional enquiry",
    permission: true,
    optOut: false,
    scores: [
      { name: "Offer fit", max: 30, value: 30, reason: "Fits the offer" },
      { name: "Intent", max: 25, value: 12, reason: "Exploring" },
      { name: "Budget", max: 20, value: null, reason: "Not stated (left blank, not zero)" },
      { name: "Timeline", max: 15, value: 15, reason: "Within 30 days" },
      { name: "Completeness", max: 10, value: 5, reason: "Partially complete" },
    ],
  },
];

const stages = [
  { icon: MousePointerClick, title: "Manual trigger", body: "You start the run yourself. No schedule, no webhook, nothing runs on its own." },
  { icon: FileJson, title: "Synthetic input", body: "A sample record that ships with the template. No real customer data." },
  { icon: ShieldCheck, title: "Validate & process", body: "Check permission and missing facts, then apply the scoring rubric." },
  { icon: UserCheck, title: "Human review", body: "The output is a suggestion. The owner confirms it. Nothing is sent." },
];

function band(total: number) {
  return total >= 75 ? "High" : total >= 50 ? "Medium" : "Low";
}

export function WorkflowDemo() {
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(-1);
  const timers = useRef<number[]>([]);
  const e = enquiries[which];
  const missing = e.scores.filter((s) => s.value === null);
  const hold = !e.permission || e.optOut;
  const total = missing.length || hold ? null : e.scores.reduce((a, s) => a + (s.value ?? 0), 0);

  const clear = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  useEffect(() => clear, []);

  const run = () => {
    clear();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setStep(3); return; }
    setStep(0);
    [1, 2, 3].forEach((s) => timers.current.push(window.setTimeout(() => setStep(s), s * 650)));
  };
  const reset = (i = which) => { clear(); setWhich(i); setStep(-1); };

  const status =
    step < 0 ? "Ready. Choose a sample enquiry and run the walkthrough."
    : step < 3 ? `Stage ${step + 1} of 4: ${stages[step].title}`
    : total !== null ? `Suggested score ${total} of 100 (${band(total)}). Waiting for owner review.`
    : "No final score: information is missing. Held for owner review.";

  return (
    <section id="demo" aria-labelledby="demo-title" className="section">
      <div className="container-x">
        <SectionHeader
          eyebrow="See a starter workflow"
          id="demo-title"
          title={<>See how a starter workflow <em className="text-lime">actually runs.</em></>}
          intro="Every n8n starter template in the pack follows the same four stages. Run this walkthrough to see them, using the WF-002 lead-qualification rubric and the fictional enquiries from Chapter 4."
        />

        <div className="reveal grid gap-4 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
          {/* Controls and stages */}
          <div className="rounded-card border border-line bg-card p-5 md:p-7">
            <fieldset>
              <legend className="eyebrow">Sample input</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {enquiries.map((q, i) => (
                  <label key={q.id} className={`cursor-pointer rounded-full border px-3.5 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lime ${which === i ? "border-lime bg-lime/10 text-paper" : "border-line-2 text-muted hover:text-paper"}`}>
                    <input type="radio" name="demo-enquiry" className="sr-only" checked={which === i} onChange={() => reset(i)} />
                    {q.label}
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-faint">L-0001&apos;s scores are the worked example in Chapter 4. Chapter 4 only says L-0002&apos;s budget is unknown; its other values are made up for this walkthrough.</p>
            </fieldset>

            <ol className="mt-6 space-y-2.5" aria-label="Workflow stages">
              {stages.map(({ icon: Icon, title, body }, i) => {
                const state = step > i || (step === 3 && i === 3) ? "done" : step === i ? "active" : "idle";
                return (
                  <li key={title} className={`flex gap-3.5 rounded-[6px] border p-3.5 transition-colors duration-300 ${state === "idle" ? "border-line bg-ink-2" : "border-lime/60 bg-lime/[0.07]"}`}>
                    <span className={`grid size-9 shrink-0 place-items-center rounded-[4px] border font-mono text-xs ${state === "idle" ? "border-line-2 text-faint" : "border-lime bg-lime text-ink"}`}>
                      <Icon aria-hidden className="size-4" />
                    </span>
                    <span>
                      <span className="flex items-center gap-2 font-semibold">
                        <span className="font-mono text-xs text-lime">0{i + 1}</span>{title}
                        {state !== "idle" && <span className="sr-only">(completed)</span>}
                      </span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-muted">{body}</span>
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={run} className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-lime px-5 font-semibold text-ink transition-colors hover:bg-lime-hover">
                <Play aria-hidden className="size-4" /> {step < 0 ? "Run the walkthrough" : "Run again"}
              </button>
              {step >= 0 && (
                <button type="button" onClick={() => reset()} className="inline-flex h-11 items-center gap-2 rounded-[4px] border border-line-2 px-4 text-sm text-muted hover:text-paper">
                  <RotateCcw aria-hidden className="size-4" /> Reset
                </button>
              )}
            </div>
            <p role="status" aria-live="polite" className="mt-3 text-sm text-paper/90">{status}</p>
          </div>

          {/* Data panel */}
          <div className="overflow-hidden rounded-card border border-line bg-[#11100e] font-mono text-[0.8rem]">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <span className="text-xs uppercase tracking-[0.12em] text-muted">WF-002 · Lead qualification</span>
              <span className="text-xs text-faint">synthetic data</span>
            </div>
            <div className="space-y-5 p-4 md:p-5">
              <div className={`rounded-[4px] transition-shadow ${step === 1 ? "ring-1 ring-lime/60 ring-offset-4 ring-offset-[#11100e]" : ""}`}>
                <p className="text-xs uppercase tracking-[0.12em] text-muted">Input</p>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-paper/90">{`{
  "lead_id": "${e.id}",
  "source": "${e.business}",
  "enquiry_permission": ${e.permission},
  "opt_out": ${e.optOut}
}`}</pre>
              </div>
              <div className={`rounded-[4px] transition-shadow ${step === 2 ? "ring-1 ring-lime/60 ring-offset-4 ring-offset-[#11100e]" : ""}`}>
                <p className="text-xs uppercase tracking-[0.12em] text-muted">Rubric</p>
                <table className="mt-2 w-full text-left">
                  <caption className="sr-only">Scores for {e.id}</caption>
                  <thead className="text-muted">
                    <tr><th scope="col" className="py-1 font-normal">Criterion</th><th scope="col" className="py-1 font-normal">Reason</th><th scope="col" className="py-1 text-right font-normal">Score</th></tr>
                  </thead>
                  <tbody>
                    {e.scores.map((s) => (
                      <tr key={s.name} className="border-t border-line/70">
                        <th scope="row" className="py-1.5 pr-2 font-normal text-paper/90">{s.name}</th>
                        <td className="py-1.5 pr-2 text-muted">{s.reason}</td>
                        <td className={`py-1.5 text-right tabular-nums ${s.value === null ? "text-warning" : "text-paper"}`}>{s.value === null ? "blank" : `${s.value}/${s.max}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className={`rounded-[6px] border p-3.5 ${step >= 3 ? (total !== null ? "border-lime/60 bg-lime/[0.08]" : "border-warning/50 bg-warning/[0.06]") : "border-dashed border-line-2"}`}>
                <p className="text-xs uppercase tracking-[0.12em] text-muted">Output for review</p>
                {step < 3 ? (
                  <p className="mt-1.5 font-sans text-sm text-muted">Run the walkthrough to see the output.</p>
                ) : (
                  <>
                    {total !== null ? (
                      <p className="mt-1.5 font-sans text-base text-paper">Suggested score <span className="font-display text-3xl text-lime tabular-nums">{total}</span> / 100 · <strong>{band(total)}</strong></p>
                    ) : (
                      <p className="mt-1.5 flex items-center gap-2 font-sans text-base text-paper"><AlertTriangle aria-hidden className="size-4 text-warning" /> Insufficient information · no final score</p>
                    )}
                    <p className="mt-1.5 font-sans text-sm text-muted">Status: <span className="text-paper">awaiting owner review</span>. No message sent, no record updated.</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 flex max-w-4xl gap-2.5 rounded-[4px] border border-warning/40 bg-warning/5 p-3.5 text-sm leading-relaxed text-muted" role="note">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
          <span>
            <strong className="font-semibold text-paper">An illustration, not a live automation.</strong> This walkthrough runs in your browser. The n8n starter templates
            in the pack are JSON files you import into your own n8n: they use manual triggers and synthetic sample data, with no live connections or AI calls. You connect
            your own tools and test them before real use. Their logic passed local checks; testing inside n8n itself is still pending.
          </span>
        </p>
      </div>
    </section>
  );
}
