import Link from "next/link";
import { Outline, SectionHeading } from "./section-heading";
import { ShowcaseCarousel } from "./showcase-carousel";

export function ShowcaseSection() {
  return (
    <section id="examples" aria-labelledby="examples-title" className="scroll-mt-16 overflow-hidden bg-px-plum py-16 md:py-20">
      <div className="px-container">
        <SectionHeading
          id="examples-title"
          title={
            <>
              Shot by <Outline>no one.</Outline>
            </>
          }
          description="Creator-style vertical ads made with AI — no cameras, no studio, no shoot day. Tap any video to watch with sound."
        />
      </div>
      <div className="mt-10 md:mt-12">
        <ShowcaseCarousel />
      </div>
      <p className="px-container mt-6 text-center text-xs text-white/55">
        Example AI UGC-style ads supplied by the Pixelise team to show the format. Clip lengths vary; Pixelise generates
        15-second videos. Any brand names visible belong to their owners and imply no endorsement.{" "}
        <Link href="/examples" className="text-white/80 underline underline-offset-4 hover:text-white">See all examples and details</Link>
      </p>
    </section>
  );
}
