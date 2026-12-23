"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { checkoutOrigin, metaPixelId, trackingHosts, utmKeys } from "@/config/tracking";
import { product } from "@/config/product";
import { regions } from "@/config/pricing";

type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; callMethod?: (...a: unknown[]) => void; loaded?: boolean; version?: string; push?: unknown };
declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq; pxsConsent?: { reopen(): void; track(name: string, params: Record<string, unknown>): void }; __pxsTrack?: { pixelId: string; hosts: string[] } }
}

const CONSENT = "pxs_consent";

/** Campaign tags from the address bar, kept for this browser session (no cookie, no consent needed). */
function rememberUtm(): Record<string, string> {
  const q = new URLSearchParams(window.location.search), now: Record<string, string> = {};
  utmKeys.forEach((k) => { const v = q.get(k); if (v) now[k] = v.slice(0, 100); });
  try {
    if (Object.keys(now).length) sessionStorage.setItem("pxs_utm", JSON.stringify(now));
    return Object.keys(now).length ? now : JSON.parse(sessionStorage.getItem("pxs_utm") || "{}");
  } catch { return now; }
}

/** Adds the visitor's campaign tags to a checkout link (keeps any the link already has). */
export function withUtm(href: string, utm: Record<string, string>): string {
  if (!href.startsWith(checkoutOrigin) || !Object.keys(utm).length) return href;
  const u = new URL(href);
  for (const [k, v] of Object.entries(utm)) if (!u.searchParams.has(k)) u.searchParams.set(k, v);
  return u.toString();
}

function readConsent(): string { return (document.cookie.match(/(?:^|; )pxs_consent=(granted|denied)/) || [])[1] || ""; }
function writeConsent(v: string) {
  const domain = window.location.hostname.endsWith(".prodxstore.com") ? "; domain=.prodxstore.com" : "";
  document.cookie = v
    ? `${CONSENT}=${v}; max-age=${180 * 86400}; path=/; samesite=lax; secure${domain}`
    : `${CONSENT}=; max-age=0; path=/${domain}`;
}

export function Tracking() {
  const pathname = usePathname();

  // Attribution: forward campaign tags to the checkout on click (links may render after this runs).
  useEffect(() => {
    const utm = rememberUtm();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && a.href.startsWith(checkoutOrigin)) a.href = withUtm(a.href, utm);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Meta Pixel, consent first.
  useEffect(() => {
    const cfg = window.__pxsTrack ?? { pixelId: metaPixelId, hosts: trackingHosts };
    if (!cfg.pixelId || !cfg.hosts.includes(window.location.hostname) || window.pxsConsent) return;
    const queue: unknown[][] = []; let loaded = false;
    const load = () => {
      if (loaded) return; loaded = true;
      if (!window.fbq) {
        const n: Fbq = function (...args: unknown[]) { if (n.callMethod) n.callMethod(...args); else n.queue!.push(args); } as Fbq;
        n.queue = []; n.loaded = true; n.version = "2.0"; n.push = n;
        window.fbq = n; window._fbq = n;
      }
      // Add Meta's script even if something else (e.g. a browser extension) already defined an fbq stub.
      const src = "https://connect.facebook.net/en_US/fbevents.js";
      if (!document.querySelector(`script[src="${src}"]`)) {
        const s = document.createElement("script"); s.async = true; s.src = src;
        document.head.appendChild(s);
      }
      window.fbq("init", cfg.pixelId); window.fbq("track", "PageView");
      queue.splice(0).forEach((a) => window.fbq!(...a));
    };
    const banner = () => {
      if (document.getElementById("consentbar")) return;
      const el = document.createElement("div");
      el.id = "consentbar"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Cookie choice");
      el.className = "fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-card border border-line bg-card p-4 text-sm text-muted shadow-2xl";
      el.innerHTML = `<p class="mb-3 leading-relaxed">We'd like to use Meta (Facebook) cookies to measure which ads bring visitors and buyers. The site and your purchase work the same either way. <a class="underline text-paper" href="/privacy">Privacy policy</a></p>
        <div class="flex flex-wrap gap-2"><button type="button" data-c="granted" class="min-h-11 rounded-[6px] bg-lime px-4 font-medium text-ink">Allow</button><button type="button" data-c="denied" class="min-h-11 rounded-[6px] border border-line px-4 text-paper">No thanks</button></div>`;
      el.addEventListener("click", (e) => {
        const b = (e.target as Element).closest("[data-c]") as HTMLElement | null; if (!b) return;
        writeConsent(b.dataset.c!); el.remove(); if (b.dataset.c === "granted") load();
      });
      document.body.appendChild(el);
    };
    window.pxsConsent = {
      reopen() { writeConsent(""); banner(); },
      track(name, params) {
        if (readConsent() === "denied") return;
        const a = ["track", name, params];
        if (loaded) window.fbq!(...a); else queue.push(a);
      },
    };
    document.querySelectorAll<HTMLElement>("[data-cookie-settings]").forEach((b) => { b.hidden = false; });
    const c = readConsent();
    if (c === "granted") load(); else if (!c) banner();
  }, []);

  // ViewContent on the product page.
  useEffect(() => {
    if (pathname !== "/" || !window.pxsConsent) return;
    window.pxsConsent.track("ViewContent", { content_ids: [product.slug], content_name: product.name, content_type: "product", value: regions.in.amountMinor / 100, currency: "INR" });
  }, [pathname]);

  return null;
}
