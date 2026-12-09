import { Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warning" }) {
  const Icon = tone === "warning" ? TriangleAlert : Info;
  return (
    <div role="note" className={`flex gap-3 rounded-card border p-4 text-sm leading-relaxed ${tone === "warning" ? "border-warning/40 bg-warning/[0.06] text-paper" : "border-line-2 bg-card text-muted"}`}>
      <Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${tone === "warning" ? "text-warning" : "text-lime"}`} />
      <div>{children}</div>
    </div>
  );
}
