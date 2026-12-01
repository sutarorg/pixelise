import type { Metadata } from "next";
import Link from "next/link";
import { Layers, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/pages/page-hero";
import { CtaBand } from "@/components/pages/cta-band";
import { JsonLd } from "@/components/layout/json-ld";
import { creatorRoster, videoSpec } from "@/config/product";
import { absoluteUrl, siteConfig } from "@/config/site";

const DESCRIPTION =
  "Discover Pixelise, an AI-powered UGC advertising platform helping brands, marketers and businesses create realistic creator-style video advertisements more efficiently.";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description: DESCRIPTION,
  path: "/about",
  keywords: [
    "About Pixelise",
    "Pixelise AI",
    "AI UGC company India",
    "AI advertising platform",
    "AI marketing technology",
  ],
});

const pillars = [
  {
    icon: Sparkles,
    title: "Built for Indian D2C & marketers",
    body: `Pixelise focuses on Indian brands, agencies, and performance marketers with ${creatorRoster.total} original fictional Indian AI creators across ${creatorRoster.categories} product categories.`,
  },
  {
    icon: Layers,
    title: "Predictable vertical ad format",
    body: `Every generated video follows one consistent standard — ${videoSpec.durationSeconds} seconds, ${videoSpec.resolution}, ${videoSpec.aspectRatio} vertical ${videoSpec.format} with audio, ready for Reels, Shorts, and Stories.`,
  },
  {
    icon: Wallet,
    title: "One-time INR credit packs",
    body: "No recurring subscription or auto-renewal. Buy credits once in INR starting at ₹499 for 2 videos, and use a credit only when a video succeeds.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent & responsible AI",
    body: "All Pixelise creators are clearly labelled as synthetic, fictional adults. Customer uploads and generated videos are stored privately with short-lived signed access.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Pixelise"
        title="AI-powered UGC ads built for Indian brands."
        description="Pixelise helps D2C brands, marketers and agencies turn product photos and approved scripts into creator-style vertical video advertisements — without studio shoots or recurring subscriptions."
        crumbs={[{ label: "About Us", href: "/about" }]}
      />

      <section aria-labelledby="mission-title" className="bg-white py-14 md:py-20">
        <div className="px-container">
          <div className="mx-auto max-w-3xl">
            <h2 id="mission-title" className="display-md text-px-ink">
              Why we built Pixelise
            </h2>
            <p className="mt-4 text-base leading-relaxed text-px-ink/80">
              Performance creative teams need to test fresh hooks, angles, and presenters continuously, yet traditional
              creator shoots take days of shipping products, coordinating scripts, and editing. Pixelise provides a
              guided, self-serve AI advertising platform built around Indian audiences so teams can move from product
              brief to ready-to-review vertical video in minutes.
            </p>
            <p className="mt-4 text-base leading-relaxed text-px-ink/80">
              Instead of forcing brands into bloated monthly subscriptions or unverified templates, Pixelise keeps
              everything straightforward: one-time INR credit packs, curated adult AI personas, editable AI-drafted
              scripts, and clear disclosure standards.
            </p>
          </div>

          <ul className="mx-auto mt-12 grid max-w-5xl gap-5 sm:grid-cols-2">
            {pillars.map((p) => (
              <li key={p.title} className="rounded-2xl border border-px-blush-200 bg-px-blush/45 p-6">
                <span className="flex size-10 items-center justify-center rounded-xl bg-px-plum text-white">
                  <p.icon className="size-5" aria-hidden="true" strokeWidth={1.6} />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-px-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-px-ink/75">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="links-title" className="bg-px-plum py-14 md:py-16">
        <div className="px-container mx-auto max-w-4xl text-center">
          <h2 id="links-title" className="display-md text-white">
            Explore how Pixelise works
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/75 md:text-base">
            Review our creator directory, 5-step creation workflow, one-time INR pricing, and AI disclosure policies.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm font-semibold">
            <Link href="/creators" className="rounded-lg border border-white/25 px-4 py-2.5 text-white hover:border-white">
              Browse 50 AI creators
            </Link>
            <Link href="/how-it-works" className="rounded-lg border border-white/25 px-4 py-2.5 text-white hover:border-white">
              How it works
            </Link>
            <Link href="/pricing" className="rounded-lg border border-white/25 px-4 py-2.5 text-white hover:border-white">
              Pricing packs
            </Link>
            <Link href="/ai-disclosure" className="rounded-lg border border-white/25 px-4 py-2.5 text-white hover:border-white">
              AI disclosure
            </Link>
            <Link href="/contact" className="rounded-lg border border-white/25 px-4 py-2.5 text-white hover:border-white">
              Contact us
            </Link>
          </div>
        </div>
      </section>

      <CtaBand secondary={{ label: "Browse creators", href: "/creators" }} />

      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: "About Us | Pixelise",
            description: DESCRIPTION,
            url: absoluteUrl("/about"),
            isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: siteConfig.name,
            legalName: siteConfig.legalName,
            url: siteConfig.url,
            logo: absoluteUrl("/logo-large.png"),
            description: siteConfig.description,
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "customer support",
              url: absoluteUrl("/contact"),
              availableLanguage: ["English"],
            },
          },
        ]}
      />
    </>
  );
}
