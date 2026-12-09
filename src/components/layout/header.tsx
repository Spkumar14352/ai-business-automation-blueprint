"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { RegionSelect } from "./region-select";
import { useStore } from "./store-provider";
import { buttonClass } from "@/components/ui/button";
import { useCheckoutCta } from "@/components/landing/cta";

export const navLinks = [
  { href: "/#overview", label: "Overview" },
  { href: "/#included", label: "What's included" },
  { href: "/#preview", label: "Book preview" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function Header() {
  const { mode, price } = useStore();
  const checkoutCta = useCheckoutCta();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    menuRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const cta = checkoutCta.open ? checkoutCta.label : checkoutCta.short === "Launch list" ? "Join the launch list" : checkoutCta.short;
  const ctaHref = checkoutCta.href;

  return (
    <header className={`sticky top-0 z-40 transition-colors ${scrolled || open ? "border-b border-line bg-ink/90 backdrop-blur-md" : "border-b border-transparent"}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-lime focus:px-3 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-sm text-muted">
            {navLinks.map((l) => (
              <li key={l.href}><Link href={l.href} className="transition-colors hover:text-paper">{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <RegionSelect compact />
          <Link href={ctaHref} className={buttonClass("primary", "sm")}>{cta}</Link>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/#pricing" className="inline-flex h-10 items-center rounded-[4px] border border-lime/50 px-3 font-mono text-xs text-lime" aria-label={`Pricing: ${price}${mode === "prelaunch" && !checkoutCta.open ? ", planned" : ""}`}>
            {price}
          </Link>
        <button
          type="button"
          className="grid size-10 place-items-center rounded-[4px] border border-line-2 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
        </div>
      </div>
      {open && (
        <div id="mobile-menu" ref={menuRef} className="border-t border-line lg:hidden">
          <nav aria-label="Mobile" className="container-x py-4">
            <ul className="divide-y divide-line">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="block py-3 text-base">{l.label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <RegionSelect compact />
              <Link href={ctaHref} onClick={() => setOpen(false)} className={buttonClass("primary", "sm")}>{cta}</Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
