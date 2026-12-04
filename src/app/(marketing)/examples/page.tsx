import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/pages/page-hero";
import { CtaBand } from "@/components/pages/cta-band";
import { ExamplesGrid } from "@/components/pages/examples-grid";
import { JsonLd } from "@/components/layout/json-ld";
import { showcaseVideos } from "@/content/showcase";
import { absoluteUrl, siteConfig } from "@/config/site";
import { videoSpec } from "@/config/product";

const DESCRIPTION =
  "Watch example AI UGC-style vertical video ads across beauty, fashion, footwear and beverages, and see what a Pixelise creator-style ad looks like.";

export const metadata: Metadata = pageMetadata({
  title: "Examples",
  description: DESCRIPTION,
  path: "/examples",
  keywords: [
    "AI UGC video examples",
    "AI video ad samples",
    "Indian AI creator ads",
  ],
});

export default function ExamplesPage() {
  return (
    <>
      <PageHero
        eyebrow="Examples"
        title="Shot by no one."
        description="Example AI UGC-style vertical ads that show the look and pacing Pixelise is built for. Tap any video to watch it with sound."
        crumbs={[{ label: "Examples", href: "/examples" }]}
      />
      <section aria-label="Example videos" className="bg-px-plum pb-14 md:pb-20">
        <div className="px-container">
          <ExamplesGrid />
        </div>
      </section>
      <section aria-labelledby="about-examples" className="bg-white py-12 md:py-16">
        <div className="px-container">
          <div className="prose-px mx-auto max-w-3xl">
            <h2 id="about-examples">About these examples</h2>
            <ul>
              <li>These clips were supplied by the Pixelise team to illustrate the style of AI UGC ads. They are not customer campaigns and do not show results.</li>
              <li>
                Their length and resolution vary. Every video you generate with Pixelise is {videoSpec.durationSeconds} seconds, {videoSpec.resolution}, {videoSpec.aspectRatio} vertical with audio.
              </li>
              <li>Any brand or product names that appear in a clip belong to their owners. Their appearance does not mean that brand endorses or uses Pixelise.</li>
              <li>
                AI output varies between generations. See <Link href="/how-it-works">how it works</Link> for what to expect, and our <Link href="/ai-disclosure">AI disclosure</Link> for how to label synthetic ads.
              </li>
            </ul>
          </div>
        </div>
      </section>
      <CtaBand secondary={{ label: "Browse creators", href: "/creators" }} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Examples | Pixelise",
            description: DESCRIPTION,
            url: absoluteUrl("/examples"),
            isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
          },
          ...showcaseVideos.map((v) => ({
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: `${v.title} — AI UGC-style example ad`,
            description: v.description,
            thumbnailUrl: absoluteUrl(v.poster),
            contentUrl: absoluteUrl(v.src),
            duration: `PT${Math.round(v.durationSeconds)}S`,
            uploadDate: v.uploadDate,
          })),
        ]}
      />
    </>
  );
}
