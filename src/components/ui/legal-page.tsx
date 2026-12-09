import type { ReactNode } from "react";
import { FilePenLine } from "lucide-react";
import { policies } from "@/config/site";

export function LegalPage({ title, approved, children }: { title: string; approved: boolean; children: ReactNode }) {
  return (
    <div className="container-x py-16 md:py-24">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Policies</p>
        <h1 className="mt-5 font-display text-display-lg">{title}</h1>
        {approved ? (
          policies.lastUpdated && <p className="mt-4 font-mono text-xs uppercase tracking-[0.1em] text-faint">Last updated {policies.lastUpdated}</p>
        ) : (
          <div role="note" className="mt-8 flex gap-3 rounded-card border border-warning/40 bg-warning/[0.06] p-4 text-sm leading-relaxed">
            <FilePenLine aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
            <p><strong className="text-paper">Draft, not yet approved.</strong> <span className="text-muted">This page is a working draft under review. It is not a final or binding policy and will be replaced before any sales begin.</span></p>
          </div>
        )}
        <div className="prose-legal mt-10">{children}</div>
      </div>
    </div>
  );
}
