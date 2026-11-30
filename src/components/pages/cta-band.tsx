import { ButtonLink } from "@/components/layout/button-link";
import { appRoutes } from "@/config/site";

export function CtaBand({
  title = "Your next winning ad is minutes away.",
  body = "No monthly subscription. Pay for the videos you create.",
  secondary,
}: {
  title?: string;
  body?: string;
  secondary?: { label: string; href: string };
}) {
  return (
    <section aria-label="Get started" className="bg-magenta-field py-14 md:py-16">
      <div className="px-container">
        <div className="flex flex-col gap-6 rounded-2xl bg-px-plum px-6 py-8 shadow-[0_30px_70px_-30px_rgb(0_0_0/0.7)] ring-1 ring-white/10 md:flex-row md:items-center md:justify-between md:px-10">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white md:text-[1.75rem]">{title}</h2>
            <p className="mt-2 text-sm text-white/75">{body}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {secondary ? (
              <ButtonLink href={secondary.href} variant="outline" size="lg">{secondary.label}</ButtonLink>
            ) : null}
            <ButtonLink href={appRoutes.signup} size="lg">Create Your First Ad</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
