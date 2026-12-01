import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/pages/page-hero";
import { CtaBand } from "@/components/pages/cta-band";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { JsonLd } from "@/components/layout/json-ld";
import { allFaqItems, faqGroups } from "@/content/faq";
import { absoluteUrl, siteConfig } from "@/config/site";

const DESCRIPTION =
  "Find answers to common questions about Pixelise, including AI UGC video generation, Indian AI creators, pricing, credits, video quality, payments and account management.";

export const metadata: Metadata = pageMetadata({
  title: "FAQ",
  description: DESCRIPTION,
  path: "/faq",
  keywords: [
    "Pixelise FAQ",
    "AI UGC questions",
    "AI video generator help",
    "AI UGC pricing questions",
    "AI creator platform support",
  ],
});

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Help & FAQ"
        title="Questions? We've got answers."
        description={
          <>
            Can&apos;t find what you need? <Link href="/contact" className="text-white underline underline-offset-4">Contact us</Link> and we&apos;ll reply by email.
          </>
        }
        crumbs={[{ label: "FAQ", href: "/faq" }]}
      >
        <nav aria-label="FAQ topics">
          <ul className="flex flex-wrap gap-2">
            {faqGroups.map((g) => (
              <li key={g.id}>
                <a href={`#${g.id}`} className="inline-flex h-9 items-center rounded-full border border-white/25 px-3.5 text-sm text-white/85 hover:border-white hover:text-white">
                  {g.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>
      <section className="bg-px-magenta py-14 md:py-20">
        <div className="px-container space-y-14">
          {faqGroups.map((g) => (
            <div key={g.id} id={g.id} className="grid scroll-mt-24 gap-6 lg:grid-cols-[0.8fr_1.5fr] lg:gap-14">
              <h2 className="font-display text-2xl font-semibold text-white">{g.title}</h2>
              <FaqAccordion items={g.items} defaultOpen={null} />
            </div>
          ))}
        </div>
      </section>
      <CtaBand />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "FAQ | Pixelise",
            description: DESCRIPTION,
            url: absoluteUrl("/faq"),
            isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: allFaqItems.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer.join(" ") },
            })),
          },
        ]}
      />
    </>
  );
}
