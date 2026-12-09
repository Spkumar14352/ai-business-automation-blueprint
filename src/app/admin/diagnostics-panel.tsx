import { connection } from "next/server";
import { CircleAlert, CircleCheck, CircleDashed, Info } from "lucide-react";
import { diagnostics, type Item } from "@/lib/diagnostics";

function Icon({ s }: { s: Item["status"] }) {
  if (s === "ok") return <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-label="OK" />;
  if (s === "error") return <CircleAlert className="mt-0.5 size-4 shrink-0 text-error" aria-label="Error" />;
  if (s === "info") return <Info className="mt-0.5 size-4 shrink-0 text-faint" aria-label="Info" />;
  return <CircleDashed className="mt-0.5 size-4 shrink-0 text-warning" aria-label="Missing" />;
}

function Row({ i }: { i: Item }) {
  return (
    <li className="flex gap-2.5">
      <Icon s={i.status} />
      <span><span className="font-mono text-xs text-paper">{i.label}</span>{i.detail && <span className="block text-muted">{i.detail}</span>}</span>
    </li>
  );
}

/** Live configuration diagnostics. Names and states only, never secret values. */
export async function DiagnosticsPanel() {
  await connection();
  const d = await diagnostics();
  return (
    <section className="mt-8" aria-labelledby="diag-title" data-testid="diagnostics">
      <h2 id="diag-title" className="font-display text-3xl">Setup diagnostics</h2>
      <div className={`mt-4 rounded-card border p-5 text-sm ${d.checkout.status === "ok" ? "border-success/40" : "border-warning/40"} bg-card`}>
        <p className="eyebrow">Current checkout mode</p>
        <ul className="mt-3"><Row i={d.checkout} /></ul>
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {d.groups.map((g) => (
          <div key={g.title} className="rounded-card border border-line bg-card p-5 text-sm">
            <h3 className="font-semibold">{g.title}</h3>
            <ul className="mt-3 space-y-2.5">{g.items.map((i) => <Row key={i.label} i={i} />)}</ul>
          </div>
        ))}
        <div className="rounded-card border border-line bg-card p-5 text-sm">
          <h3 className="font-semibold">Live release blockers ({d.blockers.length})</h3>
          {d.blockers.length === 0 ? <p className="mt-3 text-success">None. Live checkout can open.</p> : (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">{d.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
          )}
        </div>
      </div>
    </section>
  );
}
