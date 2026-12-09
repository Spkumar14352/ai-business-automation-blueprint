import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { AboutAuthor } from "@/components/landing/about-author";
import { brand } from "@/config/site";

export const metadata: Metadata = { title: `About ${brand.publisher}`, description: brand.about, alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow={`About ${brand.publisher}`} title={<>{brand.positioning.replace(/\.$/, "")}<span className="text-lime">.</span></>} intro={brand.about} />
      <div className="container-x grid gap-6 py-16 md:grid-cols-3">
        {[
          ["Practical first", "Every resource is designed to be used in a real business, not just read."],
          ["Plain language", "Written for business owners, not engineers. No jargon you don't need."],
          ["Honest claims", "We describe what our products do and don't do, and we never invent results."],
        ].map(([t, b]) => (
          <div key={t} className="rounded-card border border-line bg-card p-7"><h2 className="font-display text-2xl">{t}</h2><p className="mt-3 text-muted">{b}</p></div>
        ))}
      </div>
      <AboutAuthor />
    </>
  );
}
