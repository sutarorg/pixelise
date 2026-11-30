import { SectionHeading } from "./section-heading";
import { TestimonialsRail } from "./testimonials";
import { publishedTestimonials } from "@/content/testimonials";

/** Hidden entirely until at least one testimonial is owner-verified with consent. */
export function TestimonialsSection() {
  if (publishedTestimonials.length === 0) return null;
  return (
    <section aria-labelledby="testimonials-title" className="bg-px-magenta py-16 md:py-20">
      <div className="px-container">
        <SectionHeading id="testimonials-title" eyebrow="Customer stories" title="Marketers ship more ads with Pixelise" size="md" />
        <div className="mt-10">
          <TestimonialsRail items={publishedTestimonials} />
        </div>
      </div>
    </section>
  );
}
