import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/pages/page-hero";
import { CtaBand } from "@/components/pages/cta-band";
import { JsonLd } from "@/components/layout/json-ld";
import { blogPosts, formatPostDate } from "@/content/blog";
import { absoluteUrl, siteConfig } from "@/config/site";

const DESCRIPTION =
  "Explore the Pixelise blog for insights into AI UGC advertising, AI video generation, Indian AI creators, performance marketing, product advertising and creative strategies.";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description: DESCRIPTION,
  path: "/blog",
  keywords: [
    "AI UGC blog",
    "AI video marketing",
    "UGC advertising strategies",
    "AI advertising India",
    "performance marketing",
    "AI creator marketing",
  ],
});

export default function BlogIndexPage() {
  return (
    <>
      <PageHero
        eyebrow="Blog"
        title="Guides and honest comparisons."
        description="Clear, cited articles to help you choose and use AI UGC tools. We disclose that Pixelise is our product and show the dates we checked our sources."
        crumbs={[{ label: "Blog", href: "/blog" }]}
      />
      <section aria-label="Articles" className="bg-white py-14 md:py-20">
        <div className="px-container">
          <ul className="grid gap-5 md:grid-cols-3">
            {blogPosts.map((p) => (
              <li key={p.slug}>
                <article className="group relative flex h-full flex-col rounded-2xl border border-px-blush-200 bg-px-blush/40 p-6 transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-25px_rgb(22_10_29/0.5)] motion-reduce:hover:translate-y-0">
                  <div aria-hidden="true" className="flex h-36 items-center justify-center rounded-xl bg-px-plum">
                    <p className="font-display text-xl font-semibold text-white">
                      Pixelise <span className="text-px-pink">vs</span> {p.competitor}
                    </p>
                  </div>
                  <p className="mt-5 text-xs text-px-ink/60">
                    <span className="font-semibold tracking-wide text-px-magenta uppercase">Comparison</span> ·{" "}
                    <time dateTime={p.published}>{formatPostDate(p.published)}</time> · {p.readingMinutes} min read
                  </p>
                  <h2 className="mt-2 font-display text-lg leading-snug font-semibold text-px-ink">
                    <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none group-focus-within:underline">
                      {p.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-px-ink/75">{p.description}</p>
                  <p className="mt-auto flex items-center gap-1 pt-5 text-sm font-semibold text-px-magenta" aria-hidden="true">
                    Read the comparison <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "Blog | Pixelise",
            description: DESCRIPTION,
            url: absoluteUrl("/blog"),
            publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
            blogPost: blogPosts.map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              url: absoluteUrl(`/blog/${p.slug}`),
              datePublished: p.published,
              dateModified: p.updated,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Blog | Pixelise",
            description: DESCRIPTION,
            url: absoluteUrl("/blog"),
            isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
          },
        ]}
      />
    </>
  );
}
