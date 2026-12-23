import Image from "next/image";
import { slotImage, type SlotKey } from "@/config/asset-registry";

/**
 * An owner-supplied marketing image for a fixed slot (public/product/<slot>.webp).
 * Renders nothing when the file is missing or failed build validation, so the
 * surrounding text layout stays intact. Each image carries its caption from the registry
 * (e.g. "Illustrative mockup"), and text-heavy graphics link to the full-size file.
 */
export function SlotFigure({
  slot,
  sizes,
  priority = false,
  className = "",
  imgClassName = "",
  maxHeight = 480,
}: {
  slot: SlotKey;
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /** Caps tall images so one picture never becomes a full-screen banner. */
  maxHeight?: number;
}) {
  const img = slotImage(slot);
  if (!img) return null;
  return (
    <figure className={className} data-slot={slot}>
      <Image
        src={img.src}
        alt={img.decorative ? "" : img.alt}
        width={img.width}
        height={img.height}
        sizes={sizes}
        priority={priority}
        style={{ maxHeight }}
        className={`mx-auto h-auto w-auto max-w-full object-contain ${imgClassName}`}
      />
      {(img.caption || img.zoom) && (
        <figcaption className="mt-2.5 text-center font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">
          {img.caption}
          {img.zoom && (
            <>
              {img.caption && <span aria-hidden> · </span>}
              <a href={img.src} target="_blank" rel="noopener" className="inline-block py-1.5 text-muted underline-offset-2 hover:text-paper hover:underline">View full size<span className="sr-only">: {img.alt} (opens in a new tab)</span></a>
            </>
          )}
        </figcaption>
      )}
    </figure>
  );
}

/** Decorative full-bleed background (hero-background slot). Nothing when the file is missing. */
/** `overlay` adds a fade above the image so text on top stays readable. */
export function SlotBackground({ slot, className = "", overlay, priority = false }: { slot: SlotKey; className?: string; overlay?: string; priority?: boolean }) {
  const img = slotImage(slot);
  if (!img) return null;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} data-slot={slot}>
      <Image src={img.src} alt="" fill sizes="100vw" priority={priority} className="object-cover" />
      {overlay && <div className={`absolute inset-0 ${overlay}`} />}
    </div>
  );
}
