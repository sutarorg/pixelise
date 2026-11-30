import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { PageHero } from "@/components/pages/page-hero";
import { CtaBand } from "@/components/pages/cta-band";
import { CreatorDirectory } from "@/components/pages/creator-directory";
import { publishedCreators } from "@/content/creators";
import { creatorRoster } from "@/config/product";

export const metadata: Metadata = pageMetadata({
  title: "50 Indian AI Creators for UGC Video Ads",
  description:
    "Browse 50 fictional Indian AI creators across 10 categories — beauty, fashion, tech, fitness, food, home, parenting, education, travel and shopping — for AI UGC video ads.",
  path: "/ai-creators",
});

export default function AiCreatorsPage() {
  return (
    <>
      <PageHero
        eyebrow="AI creators"
        title={`${creatorRoster.total} Indian AI creators. All fictional. All ready to present your product.`}
        description={
          <>
            {creatorRoster.categories} categories, {creatorRoster.perCategory} creators each. Every creator is an
            AI-generated adult persona — not a real person, influencer or celebrity.{" "}
            {publishedCreators.length < creatorRoster.total
              ? `${publishedCreators.length} of ${creatorRoster.total} portraits are published; the rest are listed by name and style.`
              : null}
          </>
        }
        crumbs={[{ label: "AI creators", href: "/ai-creators" }]}
      />
      <section aria-label="Creator directory" className="bg-px-plum pb-14 md:pb-20">
        <div className="px-container">
          <CreatorDirectory />
        </div>
      </section>
      <section aria-labelledby="creator-notes" className="bg-white py-12 md:py-16">
        <div className="px-container">
          <div className="prose-px mx-auto max-w-3xl">
            <h2 id="creator-notes">About Pixelise creators</h2>
            <ul>
              <li>Each creator was designed for Pixelise as an original persona with a distinct look, personality and setting. They are not modelled on any real person.</li>
              <li>All creators are adults aged 21 or older in appearance. The Parenting &amp; Family category features adult parents only.</li>
              <li>A creator&apos;s profile lists only the languages we have tested end to end with them. If no languages are listed yet, testing for that creator is not complete.</li>
              <li>
                Because creators are synthetic, please don&apos;t present them as real customers. Our <Link href="/ai-disclosure">AI disclosure</Link> explains how to label AI ads.
              </li>
            </ul>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
