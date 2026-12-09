import { product } from "@/config/product";

/** Shown on every page in pre-launch mode so no one thinks they can buy yet. */
export function PrelaunchBar() {
  return (
    <div className="border-b border-line bg-ink-2">
      <p className="container-x flex items-center justify-center gap-2 py-2 text-center text-xs text-muted">
        <span aria-hidden className="inline-block size-1.5 rounded-full bg-warning" />
        <span>
          <span className="text-paper">Pre-launch.</span>{" "}
          <span className="hidden sm:inline">{product.name} is in final quality checks and is not on sale yet.</span>
          <span className="sm:hidden">In final quality checks. Not on sale yet.</span>
        </span>
      </p>
    </div>
  );
}
