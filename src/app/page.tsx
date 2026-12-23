import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { Stats } from "@/components/landing/stats";
import { PainPoints } from "@/components/landing/pain-points";
import { Introduction } from "@/components/landing/introduction";
import { Bento } from "@/components/landing/bento";
import { WorkflowDemo } from "@/components/landing/workflow-demo";
import { BonusResources } from "@/components/landing/bonus-resources";
import { ResourceShowcase } from "@/components/landing/resource-showcase";
import { ChapterExplorer } from "@/components/landing/chapters";
import { PreviewStudio } from "@/components/landing/preview-studio";
import { FreeSample } from "@/components/landing/free-sample";
import { AutomationAudit } from "@/components/landing/audit";
import { BeforeAfter } from "@/components/landing/before-after";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Audience } from "@/components/landing/audience";
import { AboutAuthor } from "@/components/landing/about-author";
import { Pricing } from "@/components/landing/pricing";
import { CheckoutAddon } from "@/components/landing/checkout-addon";
import { Trust } from "@/components/landing/trust";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { StickyCta } from "@/components/landing/sticky-cta";
import { CtaBand } from "@/components/landing/cta-band";
import { ProductJsonLd } from "@/components/product/json-ld";
import { getLaunchMode, visibleCount } from "@/lib/launch";
import { resources } from "@/config/product";
import { faqItems } from "@/config/faq";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/**
 * Sales flow: promise → deliverables → problem → what it is → contents → see it work →
 * free sample → detail (resources, bonuses, chapters, pages) → examples → method → fit → price.
 */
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
      <WorkflowDemo />
      <FreeSample />
      <ResourceShowcase />
      <BonusResources />
      <CtaBand
        title="Everything above comes in one package."
        body="The eBook, prompts, workflows, agent templates, workbooks and all ten bonuses, for one payment."
      />
      <ChapterExplorer />
      <PreviewStudio />
      <BeforeAfter />
      <HowItWorks />
      <AutomationAudit />
      <CtaBand
        title="Ready to pick your first workflow?"
        body="Start with the 30-day plan in Chapter 14, or read the free sample first."
        sample
      />
      <Audience />
      <AboutAuthor />
      <Pricing counts={counts} />
      <CheckoutAddon />
      <Trust />
      <Faq items={faqItems()} />
      <FinalCta />
      <StickyCta />
    </>
  );
}
