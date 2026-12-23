"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn, ZoomOut, ImageOff } from "lucide-react";
import { previewTabs, product } from "@/config/product";
import { SectionHeader } from "@/components/ui/section-header";
import { ButtonLink } from "@/components/ui/button";

export function PreviewStudio() {
  const [tab, setTab] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = previewTabs[tab];
  const anyAssets = previewTabs.some((t) => t.assets.length > 0);

  const onTabKey = (e: KeyboardEvent) => {
    const last = previewTabs.length - 1;
    const next = e.key === "ArrowRight" ? (tab === last ? 0 : tab + 1) : e.key === "ArrowLeft" ? (tab === 0 ? last : tab - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="preview" aria-labelledby="preview-title" className="section">
      <div className="container-x">
        <SectionHeader
         
          eyebrow="Preview studio"
          id="preview-title"
          title={<>Look inside <em className="text-lime">before you decide.</em></>}
          intro={anyAssets ? "Actual pages from the package, not mockups. Select a page to view it full size." : "Browse pages and resources from the package. Previews appear here as each part passes final review."}
        />
        {!anyAssets ? (
          // Compact fallback: one panel instead of six empty tabs.
          <div className="rounded-card border border-dashed border-line-2 bg-ink-2 p-5 md:p-8">
            <div className="flex items-start gap-3">
              <ImageOff aria-hidden className="mt-0.5 size-5 shrink-0 text-faint" />
              <div>
                <p className="font-semibold">Previews are in final review</p>
                <p className="mt-1 text-sm text-muted">Approved pages and screenshots will appear here for each part of the package:</p>
              </div>
            </div>
            <ul className="mt-5 flex flex-wrap gap-2">
              {previewTabs.map((t) => (
                <li key={t.key} className="rounded-[3px] border border-line-2 px-2.5 py-1 text-xs text-muted">{t.label}</li>
              ))}
            </ul>
          </div>
        ) : (
        <>
        <div role="tablist" aria-label="Preview categories" className="-mx-1 flex gap-1 overflow-x-auto border-b border-line pb-px" onKeyDown={onTabKey}>
          {previewTabs.map((t, i) => (
            <button
              key={t.key}
              ref={(el) => { tabRefs.current[i] = el; }}
              role="tab"
              id={`tab-${t.key}`}
              aria-selected={i === tab}
              aria-controls={`tabpanel-${t.key}`}
              tabIndex={i === tab ? 0 : -1}
              onClick={() => setTab(i)}
              className={`relative shrink-0 px-4 py-3 text-sm transition-colors ${i === tab ? "text-paper" : "text-muted hover:text-paper"}`}
            >
              {t.label}
              {t.assets.length === 0 && <span className="ml-2 font-mono text-[0.6rem] uppercase text-faint">soon</span>}
              {i === tab && <span aria-hidden className="absolute inset-x-3 -bottom-px h-0.5 bg-lime" />}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`tabpanel-${active.key}`} aria-labelledby={`tab-${active.key}`} tabIndex={0} className="pt-8">
          {active.assets.length === 0 ? (
            <div className="grid min-h-72 place-items-center rounded-card border border-dashed border-line-2 bg-ink-2 p-10 text-center">
              <div>
                <ImageOff aria-hidden className="mx-auto size-6 text-faint" />
                <p className="mt-4 font-semibold">{active.label}: preview coming soon</p>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted">This part of the package is in final quality review. Approved preview images will appear here.</p>
              </div>
            </div>
          ) : (
            <ul className="relative -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:p-0 lg:grid-cols-3">
              {active.assets.map((a, i) => (
                <li key={a.src} className="w-[72%] shrink-0 snap-start sm:w-auto">
                  <button type="button" onClick={() => setLightbox(i)} className="group relative block w-full overflow-hidden rounded-card border border-line bg-card" aria-label={`Open preview: ${a.alt}`}>
                    <Image src={a.src} alt={a.alt} width={a.width} height={a.height} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 72vw" className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.02]" />
                    <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-[3px] bg-ink/80"><Expand aria-hidden className="size-4" /></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        </>
        )}
        {anyAssets && <p className="mt-6 max-w-3xl text-sm leading-relaxed text-faint">The free sample and these preview pages come from the original edition files, so they mention nine companion resources. Package revision {product.packageRevision} adds a tenth bonus, the n8n Starter Automation Pack, for ten bonus resources in total.</p>}
        {product.sample.file && <div className="mt-8 flex flex-wrap items-center gap-3">
          {product.sample.file && <ButtonLink href="/sample" variant="secondary">Open the PDF sample</ButtonLink>}
        </div>}
      </div>
      {lightbox !== null && (
        <Lightbox assets={active.assets} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} />
      )}
    </section>
  );
}

function Lightbox({ assets, index, onIndex, onClose }: { assets: typeof previewTabs[number]["assets"]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const [zoom, setZoom] = useState(1);
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const go = useCallback((d: number) => { setZoom(1); onIndex((index + d + assets.length) % assets.length); }, [index, assets.length, onIndex]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(3, z + 0.5));
      if (e.key === "-") setZoom((z) => Math.max(1, z - 0.5));
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus(); };
  }, [go, onClose]);

  const a = assets[index];
  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${index + 1} of ${assets.length}: ${a.alt}`}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col bg-ink/95 backdrop-blur-sm"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50 && zoom === 1) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <p className="font-mono text-xs text-muted">{index + 1} / {assets.length}</p>
        <div className="flex gap-1">
          <IconBtn label="Zoom out" onClick={() => setZoom((z) => Math.max(1, z - 0.5))}><ZoomOut className="size-4" /></IconBtn>
          <IconBtn label="Zoom in" onClick={() => setZoom((z) => Math.min(3, z + 0.5))}><ZoomIn className="size-4" /></IconBtn>
          <IconBtn label="Full screen" onClick={() => dialogRef.current?.requestFullscreen?.()}><Expand className="size-4" /></IconBtn>
          <IconBtn label="Close preview" onClick={onClose}><X className="size-4" /></IconBtn>
        </div>
      </div>
      <div className="relative flex-1 overflow-auto">
        <div className="flex min-h-full items-center justify-center p-6">
          <Image key={a.src} src={a.src} alt={a.alt} width={a.width} height={a.height} loading="eager" sizes="100vw" quality={90} style={{ transform: `scale(${zoom})` }} className="h-auto max-h-[80vh] w-auto max-w-full origin-center object-contain transition-transform" />
        </div>
      </div>
      {assets.length > 1 && (
        <>
          <IconBtn label="Previous" onClick={() => go(-1)} className="absolute left-3 top-1/2"><ChevronLeft className="size-5" /></IconBtn>
          <IconBtn label="Next" onClick={() => go(1)} className="absolute right-3 top-1/2"><ChevronRight className="size-5" /></IconBtn>
        </>
      )}
    </div>
  );
}

function IconBtn({ label, onClick, children, className = "" }: { label: string; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={`grid size-10 place-items-center rounded-[4px] border border-line-2 bg-ink-2 hover:border-paper/50 ${className}`}>
      {children}
    </button>
  );
}
