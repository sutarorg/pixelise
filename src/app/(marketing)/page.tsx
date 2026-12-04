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
import { JsonLd } from "@/components/layout/json-ld";
import { creditPackages } from "@/config/packages";
import { absoluteUrl, siteConfig } from "@/config/site";

const DESCRIPTION =
  "Create realistic AI UGC video ads with Pixelise. Choose from 50+ Indian AI creators, generate high-converting ad scripts and create cinematic 720p videos in minutes.";

export const metadata: Metadata = pageMetadata({
  title: "Make UGC Video Ads With AI",
  ogTitle: "Make UGC Video Ads With AI",
  description: DESCRIPTION,
  path: "/",
  keywords: [
    "AI UGC video generator",
    "AI UGC ads",
    "Indian AI creators",
    "AI video ads",
    "UGC video generator",
    "AI advertisement generator",
    "AI product videos",
  ],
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
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: siteConfig.name,
            alternateName: siteConfig.name,
            url: siteConfig.url,
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: siteConfig.name,
            legalName: siteConfig.legalName,
            url: siteConfig.url,
            logo: absoluteUrl("/logo-large.png"),
            description: DESCRIPTION,
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "customer support",
              url: absoluteUrl("/contact"),
              availableLanguage: ["English"],
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: siteConfig.name,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            url: siteConfig.url,
            description: DESCRIPTION,
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "INR",
              lowPrice: String(creditPackages[0].pricePaise / 100),
              highPrice: String(creditPackages[creditPackages.length - 1].pricePaise / 100),
              offerCount: creditPackages.length,
              offers: creditPackages.map((pkg) => ({
                "@type": "Offer",
                name: `${pkg.name} Pack (${pkg.credits} videos)`,
                price: String(pkg.pricePaise / 100),
                priceCurrency: "INR",
                url: absoluteUrl("/pricing"),
              })),
            },
          },
        ]}
      />
    </>
  );
}
