import Link from "next/link";

/** Typographic wordmark. Replace with the approved logo file when available. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2 ${className}`}>
      <span aria-hidden className="grid size-7 place-items-center rounded-[3px] bg-lime font-mono text-[0.8rem] font-semibold text-ink">
        AI
      </span>
      <span className="text-[1.05rem] font-semibold tracking-tight">
        <span className="max-[359px]:sr-only">Automation</span><span className="text-lime">Blueprint</span>
      </span>
      <span className="sr-only"> by ProdX Digital</span>
    </Link>
  );
}
