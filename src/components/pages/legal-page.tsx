import { PageHero } from "./page-hero";
import { legalReviewDate } from "@/config/product";

/** Shared shell for legal drafts. Flags review status truthfully at the top of each page. */
export function LegalPage({
  title,
  href,
  summary,
  children,
}: {
  title: string;
  href: string;
  summary: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} description={summary} crumbs={[{ label: title, href }]} />
      <section className="bg-white py-12 md:py-16">
        <div className="px-container">
          <div className="mx-auto max-w-3xl">
            <aside className="rounded-xl border border-px-blush-200 bg-px-blush p-4 text-sm leading-relaxed text-px-ink/85">
              <p>
                <strong className="font-semibold text-px-ink">Draft for legal review.</strong> Last updated {legalReviewDate}.
                This document describes how Pixelise intends to operate and has not yet been reviewed by a qualified
                lawyer. It may change before Pixelise accepts payments. Where it conflicts with mandatory law in India,
                the law prevails.
              </p>
            </aside>
            <article className="prose-px mt-10">{children}</article>
          </div>
        </div>
      </section>
    </>
  );
}
