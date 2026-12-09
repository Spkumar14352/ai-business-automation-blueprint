import type { ReactNode } from "react";

const tones = {
  lime: "border-lime/40 text-lime",
  warning: "border-warning/40 text-warning",
  neutral: "border-line-2 text-muted",
} as const;

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: keyof typeof tones }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[3px] border px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-[0.12em] ${tones[tone]}`}>
      {children}
    </span>
  );
}
