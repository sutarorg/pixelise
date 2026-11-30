import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { Hero } from "@/components/marketing/hero";
import { BrandStrip } from "@/components/marketing/brand-strip";
import { CreatorGallery } from "@/components/marketing/creator-gallery";
import { ShowcaseSection } from "@/components/marketing/showcase-section";
import { FeatureCards } from "@/components/marketing/feature-cards";
import { Audience } from "@/components/marketing/audience";
import { Workflow } from "@/components/marketing/workflow";
import { PricingSection } from "@/components/marketing/pricing-section";
import { TestimonialsSection } from "@/components/marketing/testimonials-section";
import { ResponsibleAi } from "@/components/marketing/responsible-ai";
import { FaqSection } from "@/components/marketing/faq-section";
import { FinalCta } from "@/components/marketing/final-cta";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Pixelise — AI UGC Video Ads with Indian AI Creators",
  description:
    siteConfig.description,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <BrandStrip />
      <CreatorGallery />
      <ShowcaseSection />
      <FeatureCards />
      <Audience />
      <Workflow />
      <PricingSection />
      <TestimonialsSection />
      <ResponsibleAi />
      <FaqSection />
      <FinalCta />
    </>
  );
}
