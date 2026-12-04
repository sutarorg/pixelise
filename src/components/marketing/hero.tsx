import Image from "next/image";
import { ArrowDown } from "lucide-react";
import heroImage from "../../../public/media/hero/hero-mosaic.webp";
import { ButtonLink } from "@/components/layout/button-link";
import { appRoutes } from "@/config/site";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-px-plum">
      <Image
        src={heroImage}
        alt="A mosaic of fictional AI-generated Indian creators presenting everyday products at home"
        fill
        priority
        fetchPriority="high"
        placeholder="blur"
        sizes="100vw"
        quality={72}
        className="-z-20 object-cover object-[50%_40%]"
      />
      {/* Contrast overlays: radial centre darkening + bottom fade into the next section */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_50%_50%,rgb(10_4_14/0.78),rgb(10_4_14/0.45)_60%,rgb(10_4_14/0.25))]"
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-px-plum/70" />

      <div className="px-container flex min-h-[34rem] flex-col items-center justify-center pt-24 pb-16 text-center sm:min-h-[36rem] lg:min-h-[min(44rem,82vh)]">
        <h1 id="hero-title" className="display-xl max-w-[15ch] text-white drop-shadow-[0_2px_24px_rgb(0_0_0/0.45)]">
          Make <span className="text-px-pink">AI UGC videos</span> that actually sell.
        </h1>
        <p className="mt-5 max-w-[34rem] text-[0.9375rem] leading-relaxed text-white/90 sm:text-base">
          An AI UGC video generator for Indian brands. Create realistic AI product videos with Indian AI creators — no cameras, no influencers, no editing teams.
        </p>
        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <ButtonLink href={appRoutes.signup} size="lg" className="w-full sm:w-auto">
            Create Your First Ad
          </ButtonLink>
          <ButtonLink href="#examples" variant="outline" size="lg" className="w-full sm:w-auto">
            Watch Examples
            <ArrowDown className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
