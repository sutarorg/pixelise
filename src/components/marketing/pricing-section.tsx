import { SectionHeading } from "./section-heading";
import { PricingCards } from "./pricing-cards";

export function PricingSection() {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="bg-magenta-field scroll-mt-16 py-16 md:py-20">
      <div className="px-container">
        <SectionHeading
          id="pricing-title"
          eyebrow="Pricing"
          title={<>Simple, honest pricing.<br className="hidden sm:block" /> Pay once. Create anytime.</>}
          description="One-time video packs. No monthly subscription."
          size="md"
        />
        <div className="mt-12">
          <PricingCards />
        </div>
      </div>
    </section>
  );
}
