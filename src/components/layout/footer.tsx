import { CookieSettings } from "@/components/analytics/cookie-settings";
import Link from "next/link";
import { Logo } from "./logo";
import { brand, social, support } from "@/config/site";

const groups = [
  {
    title: "Product",
    links: [
      { href: "/", label: "Overview" },
      { href: "/details", label: "Product details" },
      { href: "/sample", label: "Free sample" },
      { href: "/#pricing", label: "Pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: `About ${brand.publisher}` },
      { href: "/support", label: "Contact and support" },
      { href: "/order-recovery", label: "Recover an order" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms and Conditions" },
      { href: "/refund-policy", label: "Refund Policy" },
      { href: "/license", label: "Product Licence" },
    ],
  },
];

async function copyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await copyrightYear();
  return (
    <footer className="border-t border-line bg-ink-2">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-12 md:py-16">
        <div className="col-span-2 max-w-sm md:col-span-1">
          <Logo />
          <p className="mt-5 text-sm leading-relaxed text-muted">
            {brand.positioning} Published by {brand.publisher}.
          </p>
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.12em] text-faint">{brand.statement}</p>
          {support.email && (
            <p className="mt-5 text-sm">
              <a href={`mailto:${support.email}`} className="text-paper underline-offset-4 hover:text-lime hover:underline">{support.email}</a>
            </p>
          )}
          {social.length > 0 && (
            <ul className="mt-5 flex gap-4 text-sm text-muted">
              {social.map((s) => (
                <li key={s.href}><a href={s.href} rel="noopener noreferrer" target="_blank" className="hover:text-paper">{s.label}</a></li>
              ))}
            </ul>
          )}
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h2 className="eyebrow">{g.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {g.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="text-muted transition-colors hover:text-paper">{l.label}</Link></li>
              ))}
              {g.title === "Policies" && <CookieSettings className="text-muted transition-colors hover:text-paper" />}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="container-x py-6 text-xs text-faint">
          © {year} {brand.publisher}. All rights reserved. {brand.siteName} is published and sold by {brand.publisher}.
        </p>
      </div>
    </footer>
  );
}
