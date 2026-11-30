import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ButtonLink } from "@/components/layout/button-link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="relative isolate flex min-h-[75dvh] items-center overflow-hidden bg-px-plum pt-28 pb-16">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_50%_0%,rgb(255_37_164/0.25),transparent_70%)]" />
        <div className="px-container text-center">
          <p className="eyebrow text-px-pink">Error 404</p>
          <h1 className="display-lg mt-3 text-white">
            This page was shot by <span className="text-outline-white">no one.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-white/75">The page you’re looking for doesn’t exist or has moved.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/" size="lg">Back to home</ButtonLink>
            <ButtonLink href="/ai-creators" variant="outline" size="lg">Browse creators</ButtonLink>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
