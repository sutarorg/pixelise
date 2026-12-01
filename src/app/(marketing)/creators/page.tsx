import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/pages/page-hero";
import { CtaBand } from "@/components/pages/cta-band";
import { CreatorDirectory } from "@/components/pages/creator-directory";
import { JsonLd } from "@/components/layout/json-ld";
import { publishedCreators } from "@/content/creators";
import { creatorRoster } from "@/config/product";
import { absoluteUrl, siteConfig } from "@/config/site";

const DESCRIPTION =
  "Explore 50+ realistic Indian AI creators across 10 categories. Find the perfect AI creator for beauty, fashion, fitness, food, technology, lifestyle and more with Pixelise.";

export const metadata: Metadata = pageMetadata({
  title: "Creators",
  description: DESCRIPTION,
  path: "/creators",
  keywords: [
    "Indian AI creators",
    "AI influencers India",
    "AI UGC creators",
    "virtual influencers",
    "AI creator platform",
    "Indian virtual creators",
  ],
});

export default function CreatorsPage() {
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
        crumbs={[{ label: "Creators", href: "/creators" }]}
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
                Because creators are synthetic, please don&apos;t present them as real customers. Our{" "}
                <Link href="/ai-disclosure">AI disclosure</Link> explains how to label AI ads, and our{" "}
                <Link href="/acceptable-use">Acceptable Use Policy</Link> covers permitted usage.
              </li>
            </ul>
          </div>
        </div>
      </section>
      <CtaBand />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Creators | Pixelise",
          description: DESCRIPTION,
          url: absoluteUrl("/creators"),
          isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: publishedCreators.length,
            itemListElement: publishedCreators.map((c, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: c.displayName,
              url: absoluteUrl(`/creators/${c.slug}`),
            })),
          },
        }}
      />
    </>
  );
}
