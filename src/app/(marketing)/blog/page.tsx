import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { CtaBand } from "@/components/pages/cta-band";
import { blogPosts, formatPostDate } from "@/content/blog";

export const metadata: Metadata = pageMetadata({
  title: "Blog — AI UGC Video Ads for Indian Brands",
  description:
    "Honest, cited comparisons and guides on AI UGC video ads for Indian D2C brands, agencies and small businesses, from the Pixelise team.",
  path: "/blog",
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
    </>
  );
}
