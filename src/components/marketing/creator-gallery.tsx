import { CreatorCard } from "./creator-card";
import { Outline, SectionHeading } from "./section-heading";
import { ButtonLink } from "@/components/layout/button-link";
import { getFeaturedCreators, publishedCreators } from "@/content/creators";
import { creatorRoster } from "@/config/product";
import { cn } from "@/lib/utils";

export function CreatorGallery() {
  const featured = getFeaturedCreators(14);
  const cols = featured.length >= 14 ? "lg:grid-cols-7" : "lg:grid-cols-5";
  return (
    <section id="creators" aria-labelledby="creators-title" className="bg-magenta-field scroll-mt-16 py-16 md:py-20">
      <div className="px-container">
        <SectionHeading
          id="creators-title"
          title={
            <>
              Feels real. <Outline>Isn&apos;t.</Outline>
            </>
          }
          description={`${creatorRoster.total} fictional Indian AI creators across ${creatorRoster.categories} categories. Realistic, relatable and ready for your brand.`}
        />
        {featured.length > 0 ? (
          <ul
            className={cn(
              "no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 md:grid-cols-5",
              cols,
            )}
          >
            {featured.map((c) => (
              <li key={c.id} className="w-[42%] shrink-0 snap-start sm:w-auto">
                <CreatorCard creator={c} sizes="(min-width: 1024px) 170px, (min-width: 640px) 22vw, 42vw" />
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-6 text-center text-xs text-white/70">
          {publishedCreators.length < creatorRoster.total
            ? `${publishedCreators.length} of ${creatorRoster.total} creator portraits published. Every creator is a fictional, AI-generated adult persona.`
            : "Every creator shown is a fictional, AI-generated adult persona."}
        </p>
        <div className="mt-6 flex justify-center">
          <ButtonLink href="/ai-creators" variant="outline" size="md">
            View all {creatorRoster.total} Creators
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
