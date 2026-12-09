import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** Centered single-message page for checkout, payment and download states. */
export function StatusPage({ icon: Icon, tone = "neutral", eyebrow, title, children, actions }: { icon: LucideIcon; tone?: "neutral" | "success" | "error" | "warning"; eyebrow: string; title: string; children: ReactNode; actions?: ReactNode }) {
  const color = { neutral: "text-lime", success: "text-success", error: "text-error", warning: "text-warning" }[tone];
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-20">
      <div className="w-full max-w-xl rounded-card border border-line bg-card p-8 text-center md:p-12">
        <span className="mx-auto grid size-14 place-items-center rounded-full border border-line-2 bg-ink"><Icon aria-hidden className={`size-6 ${color}`} /></span>
        <p className="eyebrow mt-6">{eyebrow}</p>
        <h1 className="mt-3 font-display text-4xl text-balance">{title}</h1>
        <div className="mt-4 leading-relaxed text-muted">{children}</div>
        {actions && <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>}
      </div>
    </div>
  );
}
