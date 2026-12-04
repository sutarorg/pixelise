import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/pages/page-hero";
import { CtaBand } from "@/components/pages/cta-band";
import { JsonLd } from "@/components/layout/json-ld";
import { blogPosts, formatPostDate, getPost } from "@/content/blog";
import { absoluteUrl, siteConfig } from "@/config/site";

export const instant = false;

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.metaTitle,
    description: post.metaDescription,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
    ogType: "article",
    publishedTime: post.published,
    modifiedTime: post.updated,
    authors: [post.author],
  });
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { Body } = post;
  const others = blogPosts.filter((p) => p.slug !== post.slug);

  return (
    <>
      <PageHero
        eyebrow="Comparison"
        title={post.title}
        description={
          <p className="text-sm text-white/70 md:text-base">
            By {post.author} · Published <time dateTime={post.published}>{formatPostDate(post.published)}</time>
            {post.updated !== post.published ? (
              <> · Updated <time dateTime={post.updated}>{formatPostDate(post.updated)}</time></>
            ) : null}{" "}
            · {post.readingMinutes} min read
          </p>
        }
        crumbs={[
          { label: "Blog", href: "/blog" },
          { label: post.shortTitle, href: `/blog/${post.slug}` },
        ]}
      />
      <section className="bg-white py-12 md:py-16">
        <div className="px-container grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <nav aria-labelledby="toc-title" className="rounded-xl border border-px-blush-200 p-4">
              <p id="toc-title" className="eyebrow text-px-magenta">On this page</p>
              <ol className="mt-3 space-y-1.5 text-sm">
                {post.toc.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="text-px-ink/75 hover:text-px-magenta">{t.label}</a>
                  </li>
                ))}
                <li>
                  <a href="#sources" className="text-px-ink/75 hover:text-px-magenta">Sources</a>
                </li>
              </ol>
            </nav>
          </aside>
          <div className="min-w-0">
            <article className="prose-px max-w-3xl [&_h2]:scroll-mt-24 [&_h3]:scroll-mt-24">
              <Body />
              <h2 id="sources">Sources</h2>
              <ol className="text-[0.9375rem]">
                {post.sources.map((s) => (
                  <li key={s.id} id={`source-${s.id}`} className="scroll-mt-24">
                    <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1">
                      {s.title}
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>{" "}
                    — {s.publisher}. Accessed {formatPostDate(s.accessed)}.{s.note ? ` ${s.note}` : ""}
                  </li>
                ))}
              </ol>
              <p className="text-sm text-px-ink/60">
                Product names and trademarks belong to their owners. This comparison is independent and not endorsed
                by any company mentioned. Found an error? <Link href="/contact">Contact us</Link>.
              </p>
            </article>
            {others.length ? (
              <div className="mt-14 max-w-3xl border-t border-px-blush-200 pt-8">
                <h2 className="font-display text-lg font-semibold text-px-ink">More comparisons</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {others.map((o) => (
                    <li key={o.slug}>
                      <Link href={`/blog/${o.slug}`} className="block rounded-xl border border-px-blush-200 p-4 hover:border-px-magenta">
                        <span className="block font-display font-semibold text-px-ink">{o.shortTitle}</span>
                        <span className="mt-1 block text-sm text-px-ink/65">{o.readingMinutes} min read</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>
      <CtaBand secondary={{ label: "See pricing", href: "/pricing" }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.metaDescription,
          image: absoluteUrl(`/blog/${post.slug}/opengraph-image`),
          datePublished: post.published,
          dateModified: post.updated,
          author: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
          publisher: {
            "@type": "Organization",
            name: siteConfig.name,
            url: siteConfig.url,
            logo: { "@type": "ImageObject", url: absoluteUrl("/logo-large.png") },
          },
          mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
          citation: post.sources.map((s) => s.url),
        }}
      />
    </>
  );
}
