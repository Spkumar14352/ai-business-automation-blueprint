"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/components/layout/store-provider";
import { PrimaryCta, useCheckoutCta } from "./cta";

/**
 * Mobile-only bottom bar. Appears after the hero and hides near pricing and
 * the footer so it never covers the form or links it duplicates.
 */
export function StickyCta() {
  const { indiaPrice } = useStore();
  const cta = useCheckoutCta();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const pricing = document.getElementById("pricing");
    const footer = document.querySelector("footer");
    const onScroll = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const nearPricing = pricing ? pricing.getBoundingClientRect().top < vh && pricing.getBoundingClientRect().bottom > 0 : false;
      const nearFooter = footer ? footer.getBoundingClientRect().top < vh : false;
      setShow(y > vh * 0.9 && !nearPricing && !nearFooter);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div aria-hidden={!show} className={`fixed inset-x-0 bottom-0 z-30 border-t border-lime/40 bg-ink/95 backdrop-blur-md transition-transform duration-200 md:hidden ${show ? "translate-y-0" : "pointer-events-none invisible translate-y-full"}`} style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="container-x flex items-center justify-between gap-3 py-3">
        <p className="min-w-0 text-sm leading-tight"><span className="block truncate font-semibold">The Blueprint · <span className="text-lime">{indiaPrice}</span></span><span className={`text-xs ${cta.state === "test" ? "text-warning" : "text-faint"}`}>{cta.state === "test" ? "Test mode · no real charge" : cta.state === "live" ? "One-time payment" : "Not on sale yet"}</span></p>
        <div className={show ? "" : "invisible"}><PrimaryCta size="md" /></div>
      </div>
    </div>
  );
}
