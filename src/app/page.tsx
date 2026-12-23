import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { Stats } from "@/components/landing/stats";
import { PainPoints } from "@/components/landing/pain-points";
import { WorkflowDemo } from "@/components/landing/workflow-demo";
import { ResourceShowcase } from "@/components/landing/resource-showcase";
import { ChapterExplorer } from "@/components/landing/chapters";
import { PreviewStudio } from "@/components/landing/preview-studio";
import { FreeSample } from "@/components/landing/free-sample";
import { BeforeAfter } from "@/components/landing/before-after";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Audience } from "@/components/landing/audience";
import { Pricing } from "@/components/landing/pricing";
import { CheckoutAddon } from "@/components/landing/checkout-addon";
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

/**
 * Sales flow: promise → deliverables → problem → contents → price → see it work → free sample →
 * inside the book → examples → method → fit → FAQ. Each part of the package is described once
 * here; the interactive audit lives on /details.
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
      <ResourceShowcase />
      <Pricing counts={counts} />
      <CheckoutAddon />
      <WorkflowDemo />
      <FreeSample />
      <ChapterExplorer />
      <PreviewStudio />
      <BeforeAfter />
      <HowItWorks />
      <Audience />
      <Trust />
      <Faq items={faqItems()} />
      <FinalCta />
      <StickyCta />
    </>
  );
}
