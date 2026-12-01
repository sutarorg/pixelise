import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/pages/page-hero";
import { CtaBand } from "@/components/pages/cta-band";
import { ButtonLink } from "@/components/layout/button-link";
import { JsonLd } from "@/components/layout/json-ld";
import { allCreators, publishedCreators } from "@/content/creators";
import { videoSpec } from "@/config/product";
import { absoluteUrl, appRoutes, siteConfig } from "@/config/site";

export const instant = false;

export function generateStaticParams() {
  return publishedCreators.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/creators/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const creator = allCreators.find((c) => c.slug === slug);
  if (!creator) return {};

  const description = `Meet ${creator.displayName}, an AI creator on Pixelise. Explore their creator profile, category, style and suitability for realistic AI UGC advertisements.`;
  const base = pageMetadata({
    title: creator.displayName,
    description,
    path: `/creators/${creator.slug}`,
    keywords: [
      "AI creator",
      "Indian AI influencer",
      "AI UGC creator",
      "virtual creator",
      "AI video spokesperson",
      `${creator.displayName} AI creator`,
      `${creator.category} AI creator`,
    ],
  });

  if (creator.status !== "generated") {
    return {
      ...base,
      robots: { index: false, follow: true },
    };
  }

  return base;
}

export default async function CreatorProfilePage({ params }: PageProps<"/creators/[slug]">) {
  const { slug } = await params;
  const creator = allCreators.find((c) => c.slug === slug);
  if (!creator) notFound();

  const description = `Meet ${creator.displayName}, an AI creator on Pixelise. Explore their creator profile, category, style and suitability for realistic AI UGC advertisements.`;
  const peers = publishedCreators.filter(
    (c) => c.categorySlug === creator.categorySlug && c.slug !== creator.slug,
  );

  return (
    <>
      <PageHero
        eyebrow={creator.category}
        title={`${creator.displayName} — AI Creator Profile`}
        description={`${creator.personality}. Designed as a fictional Indian AI creator for ${creator.category.toLowerCase()} video ads.`}
        crumbs={[
          { label: "Creators", href: "/creators" },
          { label: creator.displayName, href: `/creators/${creator.slug}` },
        ]}
      >
        <Link
          href="/creators"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-white/80 underline-offset-4 hover:text-white hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to all creators
        </Link>
      </PageHero>

      <section aria-labelledby="profile-overview" className="bg-white py-14 md:py-20">
        <div className="px-container grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:items-start lg:gap-14">
          <div className="overflow-hidden rounded-2xl bg-px-plum-800 shadow-[0_24px_60px_-28px_rgb(22_10_29/0.55)] ring-1 ring-px-blush-200">
            <div className="relative aspect-[2/3] w-full">
              <Image
                src={creator.previewImage}
                alt={`AI-generated portrait of ${creator.displayName}, a fictional ${creator.category} AI creator on Pixelise`}
                fill
                priority
                sizes="(min-width: 1024px) 22rem, 100vw"
                className="object-cover object-top"
              />
            </div>
          </div>

          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-px-blush-200 bg-px-blush px-3 py-1 text-xs font-semibold text-px-magenta">
              <Sparkles className="size-3.5" aria-hidden="true" />
              AI-generated fictional creator · {creator.id}
            </p>
            <h2 id="profile-overview" className="display-md mt-4 text-px-ink">
              About {creator.displayName}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-px-ink/80">
              {creator.displayName} is an Indian AI UGC creator persona built for {creator.category} brands.{" "}
              {creator.personality}, recorded in a {creator.setting.toLowerCase()} setting to give product demos and
              vertical hooks a natural creator feel without scheduling a studio shoot.
            </p>

            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-px-blush-200 bg-px-blush/40 p-4">
                <dt className="text-xs font-semibold tracking-wide text-px-magenta uppercase">Category</dt>
                <dd className="mt-1 font-display text-base font-semibold text-px-ink">{creator.category}</dd>
              </div>
              <div className="rounded-xl border border-px-blush-200 bg-px-blush/40 p-4">
                <dt className="text-xs font-semibold tracking-wide text-px-magenta uppercase">Age &amp; presentation</dt>
                <dd className="mt-1 font-display text-base font-semibold text-px-ink">
                  {creator.ageAppearance} ({creator.presentation === "feminine" ? "Woman" : "Man"})
                </dd>
              </div>
              <div className="rounded-xl border border-px-blush-200 bg-px-blush/40 p-4 sm:col-span-2">
                <dt className="text-xs font-semibold tracking-wide text-px-magenta uppercase">Visual appearance</dt>
                <dd className="mt-1 text-sm leading-relaxed text-px-ink/80">{creator.visualDescription}</dd>
              </div>
              <div className="rounded-xl border border-px-blush-200 bg-px-blush/40 p-4">
                <dt className="text-xs font-semibold tracking-wide text-px-magenta uppercase">Styling &amp; wardrobe</dt>
                <dd className="mt-1 text-sm leading-relaxed text-px-ink/80">{creator.styling}</dd>
              </div>
              <div className="rounded-xl border border-px-blush-200 bg-px-blush/40 p-4">
                <dt className="text-xs font-semibold tracking-wide text-px-magenta uppercase">Filming setting</dt>
                <dd className="mt-1 text-sm leading-relaxed text-px-ink/80">{creator.setting}</dd>
              </div>
              <div className="rounded-xl border border-px-blush-200 bg-px-blush/40 p-4 sm:col-span-2">
                <dt className="text-xs font-semibold tracking-wide text-px-magenta uppercase">Ad output &amp; tested languages</dt>
                <dd className="mt-1 text-sm leading-relaxed text-px-ink/80">
                  Delivers {videoSpec.durationSeconds}-second, {videoSpec.resolution}, {videoSpec.aspectRatio} vertical{" "}
                  {videoSpec.format} ads with voice (1 credit per delivered video).{" "}
                  {creator.testedLanguages.length > 0
                    ? `Verified languages: ${creator.testedLanguages.join(", ")}.`
                    : "Language testing for this creator is in progress; verified languages are listed on the studio script step."}
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href={appRoutes.signup} size="lg">
                Create an ad with {creator.displayName}
              </ButtonLink>
              <Link
                href="/how-it-works"
                className="inline-flex h-12 items-center rounded-lg border border-px-blush-200 px-5 text-sm font-semibold text-px-ink hover:border-px-magenta hover:text-px-magenta"
              >
                See how it works
              </Link>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-px-ink/60">
              {creator.displayName} is an original fictional AI persona, not a real person or endorser. Review our{" "}
              <Link href="/ai-disclosure" className="underline underline-offset-4 hover:text-px-magenta">
                AI disclosure
              </Link>{" "}
              for labelling guidance.
            </p>
          </div>
        </div>
      </section>

      {peers.length ? (
        <section aria-labelledby="more-in-category" className="bg-px-plum py-14 md:py-16">
          <div className="px-container">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-px-pink">{creator.category}</p>
                <h2 id="more-in-category" className="display-md mt-2 text-white">
                  More {creator.category} AI creators
                </h2>
              </div>
              <Link href="/creators" className="text-sm font-medium text-white/80 underline underline-offset-4 hover:text-white">
                View all 50 creators
              </Link>
            </div>
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {peers.map((peer) => (
                <li key={peer.id}>
                  <Link
                    href={`/creators/${peer.slug}`}
                    className="group relative block aspect-[2/3] overflow-hidden rounded-xl bg-px-plum-800 ring-1 ring-white/10 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Image
                      src={peer.previewImage}
                      alt={`AI-generated portrait of ${peer.displayName}, ${peer.category} AI creator`}
                      fill
                      sizes="(min-width: 640px) 24vw, 46vw"
                      className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-3">
                      <span className="block font-display text-sm font-semibold text-white">{peer.displayName}</span>
                      <span className="block text-xs text-white/75">{peer.personality}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand secondary={{ label: "See pricing", href: "/pricing" }} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          name: `${creator.displayName} | Pixelise`,
          description,
          url: absoluteUrl(`/creators/${creator.slug}`),
          isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
          mainEntity: {
            "@type": "Person",
            name: creator.displayName,
            identifier: creator.id,
            description: `${creator.personality}. Fictional AI-generated creator persona in ${creator.category}.`,
            image: absoluteUrl(creator.previewImage),
            jobTitle: `${creator.category} AI Video Creator`,
            url: absoluteUrl(`/creators/${creator.slug}`),
          },
        }}
      />
    </>
  );
}
