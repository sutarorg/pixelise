import { ButtonLink } from "@/components/layout/button-link";
import { appRoutes } from "@/config/site";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="bg-px-magenta pb-16 md:pb-20">
      <div className="px-container">
        <div className="flex flex-col gap-6 rounded-2xl bg-px-plum px-6 py-8 shadow-[0_30px_70px_-30px_rgb(0_0_0/0.7)] ring-1 ring-white/10 md:flex-row md:items-center md:justify-between md:px-10">
          <div>
            <h2 id="final-cta-title" className="font-display text-2xl font-semibold tracking-tight text-white md:text-[1.75rem]">
              Your next winning ad is minutes away.
            </h2>
            <p className="mt-2 text-sm text-white/75">Create a creator-style video ad for Indian audiences — from product to MP4 in one guided flow.</p>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <ButtonLink href={appRoutes.signup} size="lg">Create Your First Ad</ButtonLink>
            <p className="text-xs text-white/60">No monthly subscription. Pay for the videos you create.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
