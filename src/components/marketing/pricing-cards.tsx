import { Check } from "lucide-react";
import { ButtonLink } from "@/components/layout/button-link";
import { creditPackages, formatPerVideo, formatPrice } from "@/config/packages";
import { taxDisclosure, videoSpec } from "@/config/product";
import { appRoutes } from "@/config/site";
import { cn } from "@/lib/utils";

export function PricingCards() {
  return (
    <div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {creditPackages.map((p) => (
          <li key={p.id} className="flex">
            <article
              aria-labelledby={`pack-${p.id}`}
              className={cn(
                "relative flex w-full flex-col rounded-2xl p-6 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 motion-reduce:hover:translate-y-0",
                p.featured
                  ? "bg-px-plum text-white shadow-[0_0_0_1px_rgb(255_37_164/0.5),0_30px_60px_-25px_rgb(255_37_164/0.6)]"
                  : "bg-white text-px-ink shadow-[0_20px_50px_-30px_rgb(22_10_29/0.7)] hover:shadow-[0_0_0_2px_rgb(255_37_164/0.45),0_20px_50px_-30px_rgb(22_10_29/0.7)]",
              )}
            >
              {p.featured ? (
                <p className="absolute -top-3 left-6 rounded-full bg-px-pink px-2.5 py-1 text-[0.625rem] font-semibold tracking-[0.12em] text-white uppercase">
                  Recommended start
                </p>
              ) : null}
              <h3 id={`pack-${p.id}`} className={cn("font-display text-sm font-semibold", p.featured ? "text-white/80" : "text-px-ink/70")}>
                {p.name}
              </h3>
              <p className="mt-2 font-display text-4xl font-semibold tracking-tight">{formatPrice(p.pricePaise)}</p>
              <p className={cn("mt-1 text-sm", p.featured ? "text-white/80" : "text-px-ink/70")}>
                {p.credits} videos · <span className="font-semibold">{formatPerVideo(p)} per video</span>
              </p>
              <p className={cn("mt-3 text-sm", p.featured ? "text-white/70" : "text-px-ink/65")}>{p.summary}</p>
              <ul className={cn("mt-5 space-y-2 text-sm", p.featured ? "text-white/90" : "text-px-ink/85")}>
                {[
                  `${p.credits} credits — 1 credit per delivered video`,
                  `${videoSpec.durationSeconds} sec · ${videoSpec.resolution} · ${videoSpec.aspectRatio} vertical`,
                  "Any creator, any category",
                  "One-time payment, no renewal",
                ].map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className={cn("mt-0.5 size-4 shrink-0", p.featured ? "text-px-pink" : "text-px-magenta")} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <ButtonLink
                  href={`${appRoutes.signup}?pack=${p.id}`}
                  variant={p.featured ? "primary" : "plum"}
                  className="w-full"
                  aria-label={`Buy the ${p.name} pack — ${formatPrice(p.pricePaise)} for ${p.credits} videos`}
                >
                  Buy pack
                </ButtonLink>
              </div>
            </article>
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-relaxed text-white/75">
        All packs are one-time payments — no monthly subscription. {taxDisclosure}
      </p>
    </div>
  );
}
