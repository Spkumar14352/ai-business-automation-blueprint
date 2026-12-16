import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { Stats } from "@/components/landing/stats";
import { PainPoints } from "@/components/landing/pain-points";
import { Introduction } from "@/components/landing/introduction";
import { Bento } from "@/components/landing/bento";
import { BonusResources } from "@/components/landing/bonus-resources";
import { ResourceShowcase } from "@/components/landing/resource-showcase";
import { ChapterExplorer } from "@/components/landing/chapters";
import { PreviewStudio } from "@/components/landing/preview-studio";
import { FreeSample } from "@/components/landing/free-sample";
import { AutomationAudit } from "@/components/landing/audit";
import { BeforeAfter } from "@/components/landing/before-after";
import { HowItWorks } from "@/components/landing/how-it-works";
import { UseCases } from "@/components/landing/use-cases";
import { Audience } from "@/components/landing/audience";
import { AboutAuthor } from "@/components/landing/about-author";
import { Pricing } from "@/components/landing/pricing";
import { Trust } from "@/components/landing/trust";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { StickyCta } from "@/components/landing/sticky-cta";
import { ProductJsonLd } from "@/components/product/json-ld";
import { getLaunchMode, visibleCount } from "@/lib/launch";
import { resources } from "@/config/product";
import { faqItems } from "@/config/faq";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  const mode = getLaunchMode();
  const counts = Object.fromEntries(resources.map((r) => [r.key, r.count ? visibleCount(r.count, mode) : null]));
  return (
    <>
      <ProductJsonLd mode={mode} />
      <Hero />
      <Stats mode={mode} />
      <PainPoints />
      <Introduction />
      <Bento mode={mode} />
      <ResourceShowcase />
      <BonusResources />
      <ChapterExplorer />
      <PreviewStudio />
      <FreeSample />
      <AutomationAudit />
      <BeforeAfter />
      <HowItWorks />
      <UseCases />
      <Audience />
      <AboutAuthor />
      <Pricing counts={counts} />
      <Trust />
      <Faq items={faqItems()} />
      <FinalCta />
      <StickyCta />
    </>
  );
}
