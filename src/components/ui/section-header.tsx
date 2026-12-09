import type { ReactNode } from "react";

export function SectionHeader({
  index, eyebrow, title, intro, align = "left", id,
}: { index?: string; eyebrow: string; title: ReactNode; intro?: ReactNode; align?: "left" | "center"; id?: string }) {
  return (
    <header className={`mb-8 max-w-3xl md:mb-16 ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className="eyebrow flex items-center gap-3 data-[center=true]:justify-center" data-center={align === "center"}>
        {index && <span className="text-lime">{index}</span>}
        <span aria-hidden className="h-px w-8 bg-line-2" />
        <span>{eyebrow}</span>
      </p>
      <h2 id={id} className="mt-4 font-display md:mt-5 text-display-lg text-balance">{title}</h2>
      {intro && <div className="mt-4 leading-relaxed text-muted text-pretty md:mt-5 md:text-lg">{intro}</div>}
    </header>
  );
}
