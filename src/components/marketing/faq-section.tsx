import Link from "next/link";
import { FaqAccordion } from "./faq-accordion";
import { homeFaqItems } from "@/content/faq";

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-px-magenta scroll-mt-16 py-16 md:py-20">
      <div className="px-container grid gap-10 lg:grid-cols-[0.8fr_1.5fr] lg:gap-14">
        <div>
          <p className="eyebrow text-white/80">FAQ</p>
          <h2 id="faq-title" className="display-md mt-3 text-white">
            Questions?<br /> We&apos;ve got answers.
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/80">Everything you need to know about creating ads with Pixelise.</p>
          <p className="mt-6 text-sm font-semibold text-white">Still have questions?</p>
          <div className="mt-1 flex flex-col gap-1 text-sm">
            <Link href="/contact" className="w-fit text-white underline decoration-white/50 underline-offset-4 hover:decoration-white">Contact us →</Link>
            <Link href="/faq" className="w-fit text-white/85 underline decoration-white/30 underline-offset-4 hover:text-white">Read all FAQs</Link>
          </div>
        </div>
        <FaqAccordion items={homeFaqItems} />
      </div>
    </section>
  );
}
