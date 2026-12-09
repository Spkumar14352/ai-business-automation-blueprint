import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersPanel } from "./orders-panel";
import { DiagnosticsPanel } from "./diagnostics-panel";
import { CircleCheck, CircleDashed } from "lucide-react";
import { getLaunchMode, readinessChecks } from "@/lib/launch";
import { product } from "@/config/product";
import { regions, formatPrice } from "@/config/pricing";
import { policies } from "@/config/site";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

/** Read-only overview. Access is enforced in src/proxy.ts (HTTP Basic, closed when unset). */
export default function AdminPage() {
  const mode = getLaunchMode();
  const checks = readinessChecks();
  return (
    <div className="container-x py-14">
      <p className="eyebrow">Administration</p>
      <h1 className="mt-4 font-display text-display-md">Launch readiness</h1>
      <p className="mt-3 text-muted">Mode: <strong className="text-paper">{mode}</strong>. Configuration is edited in <code className="font-mono text-sm">src/config/</code> and environment variables.</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section className="rounded-card border border-line bg-card p-6">
          <h2 className="font-semibold">Readiness checks</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {checks.map((c) => (
              <li key={c.id} className="flex gap-2.5">{c.ok ? <CircleCheck className="size-4 text-success" aria-label="Passed" /> : <CircleDashed className="size-4 text-faint" aria-label="Not done" />}{c.label}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-card border border-line bg-card p-6 text-sm">
          <h2 className="font-semibold">Product manifest</h2>
          <dl className="mt-4 space-y-2">
            {Object.entries(product.counts).map(([k, c]) => (
              <div key={k} className="flex justify-between"><dt className="text-muted">{c.unit}</dt><dd>{c.value} {c.approved ? "✓ approved" : "· planned"}</dd></div>
            ))}
            <div className="flex justify-between"><dt className="text-muted">Version</dt><dd>{product.version ?? "not set"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Sample file</dt><dd>{product.sample.file ?? "not set"}</dd></div>
          </dl>
          <h2 className="mt-6 font-semibold">Pricing</h2>
          <dl className="mt-3 space-y-2">
            {Object.values(regions).map((r) => <div key={r.key} className="flex justify-between"><dt className="text-muted">{r.label}</dt><dd>{formatPrice(r)} via {r.providerLabel}</dd></div>)}
          </dl>
          <h2 className="mt-6 font-semibold">Policies approved</h2>
          <p className="mt-2 text-muted">{Object.entries(policies.approved).map(([k, v]) => `${k}: ${v ? "yes" : "no"}`).join(" · ")}</p>
        </section>
      </div>
      <Suspense fallback={<p className="mt-8 text-sm text-faint">Checking configuration…</p>}><DiagnosticsPanel /></Suspense>
      <Suspense fallback={<p className="mt-8 text-sm text-faint">Loading orders…</p>}><OrdersPanel /></Suspense>
    </div>
  );
}
