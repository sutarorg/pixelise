import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/pages/page-hero";
import { CtaBand } from "@/components/pages/cta-band";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { JsonLd } from "@/components/layout/json-ld";
import { creditPackages, formatPerVideo, formatPrice } from "@/config/packages";
import { faqGroups } from "@/content/faq";
import { videoSpec } from "@/config/product";
import { absoluteUrl, siteConfig } from "@/config/site";

const DESCRIPTION =
  "Explore affordable one-time AI UGC video packages from Pixelise. Generate realistic 720p AI video ads with Indian creators. No monthly subscriptions. Pay once and create anytime.";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description: DESCRIPTION,
  path: "/pricing",
  keywords: [
    "AI UGC video pricing India",
    "AI video generator pricing",
    "affordable UGC ads",
    "one-time AI video credits",
    "AI video ad packages",
  ],
});

const howCredits = [
  { title: "1 credit = 1 video", body: `Each credit creates one ${videoSpec.durationSeconds}-second, ${videoSpec.resolution}, ${videoSpec.aspectRatio} video with audio.` },
  { title: "Used only on delivery", body: "A credit is deducted when your video is delivered successfully. If generation fails, your credit stays in your balance." },
  { title: "No renewals", body: "Every pack is a single payment. Nothing renews and there is no subscription to cancel." },
  { title: "Tax shown at checkout", body: "Prices are in INR. Any applicable GST is calculated by our payment provider and shown before you pay." },
];

export default function PricingPage() {
  const faqs = [
    ...(faqGroups.find((g) => g.id === "credits")?.items ?? []),
    ...(faqGroups.find((g) => g.id === "refunds")?.items ?? []),
  ];
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Simple, honest pricing. Pay once. Create anytime."
        description="One-time video packs. No monthly subscription. Pick the pack that matches how many ads you want to test."
        crumbs={[{ label: "Pricing", href: "/pricing" }]}
      />
      <section aria-label="Video packs" className="bg-magenta-field py-14 md:py-20">
        <div className="px-container">
          <PricingCards />
        </div>
      </section>

      <section aria-labelledby="compare-title" className="bg-white py-14 md:py-20">
        <div className="px-container">
          <h2 id="compare-title" className="display-md text-center text-px-ink">Compare packs</h2>
          <div className="mx-auto mt-8 max-w-4xl overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <caption className="sr-only">Pixelise video packs compared by price, videos and price per video</caption>
              <thead>
                <tr className="border-b border-px-blush-200 text-px-ink/70">
                  <th scope="col" className="py-3 pr-4 font-semibold">Pack</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Price</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Videos (credits)</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Price per video</th>
                  <th scope="col" className="py-3 font-semibold">Best for</th>
                </tr>
              </thead>
              <tbody>
                {creditPackages.map((p) => (
                  <tr key={p.id} className="border-b border-px-blush-200 text-px-ink">
                    <th scope="row" className="py-3.5 pr-4 font-display font-semibold">{p.name}</th>
                    <td className="py-3.5 pr-4">{formatPrice(p.pricePaise)}</td>
                    <td className="py-3.5 pr-4">{p.credits}</td>
                    <td className="py-3.5 pr-4">{formatPerVideo(p)}</td>
                    <td className="py-3.5 text-px-ink/75">{p.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mx-auto mt-4 max-w-4xl text-xs text-px-ink/60">Price per video is the pack price divided by its credits, rounded to the nearest rupee, before any tax.</p>
        </div>
      </section>

      <section aria-labelledby="credits-title" className="bg-px-plum py-14 md:py-20">
        <div className="px-container">
          <h2 id="credits-title" className="display-md text-center text-white">How credits work</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {howCredits.map((c) => (
              <li key={c.title} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
                <h3 className="font-display text-base font-semibold text-white">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{c.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center text-sm text-white/70">
            Questions about refunds? Read the <Link href="/refund-policy" className="text-white underline underline-offset-4">refund policy</Link>.
          </p>
        </div>
      </section>

      {faqs.length ? (
        <section aria-labelledby="pricing-faq-title" className="bg-px-magenta py-14 md:py-20">
          <div className="px-container grid gap-10 lg:grid-cols-[0.8fr_1.5fr] lg:gap-14">
            <div>
              <p className="eyebrow text-white/80">FAQ</p>
              <h2 id="pricing-faq-title" className="display-md mt-3 text-white">Credits, payments and refunds</h2>
            </div>
            <FaqAccordion items={faqs} />
          </div>
        </section>
      ) : null}
      <CtaBand />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Pricing | Pixelise",
          description: DESCRIPTION,
          url: absoluteUrl("/pricing"),
          isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
          mainEntity: creditPackages.map((pkg) => ({
            "@type": "Offer",
            name: `${pkg.name} Pack (${pkg.credits} videos)`,
            description: `${pkg.summary}. One-time purchase of ${pkg.credits} credits (${videoSpec.durationSeconds}s ${videoSpec.resolution} ${videoSpec.aspectRatio} video per credit).`,
            price: String(pkg.pricePaise / 100),
            priceCurrency: "INR",
            url: absoluteUrl("/pricing"),
          })),
        }}
      />
    </>
  );
}
