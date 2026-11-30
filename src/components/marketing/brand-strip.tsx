import { brandStrip, brandStripDisclaimer, brandStripEyebrow } from "@/content/brands";

/** Plain typographic wordmarks — no proprietary logos are reproduced. */
const wordmarkStyle: Record<string, string> = {
  mamaearth: "font-display font-bold lowercase tracking-tight",
  boAt: "font-display font-semibold tracking-tight",
  plum: "font-display font-medium lowercase tracking-wide",
  "The Derma Co.": "font-display font-semibold tracking-tight",
  BEARDO: "font-display font-extrabold tracking-[0.12em]",
  "WOW Skin Science": "font-display font-bold italic tracking-tight",
  "THE MAN COMPANY": "font-sans font-medium tracking-[0.14em] text-[0.8em]",
};

export function BrandStrip() {
  return (
    <section aria-labelledby="brand-strip-title" className="border-y border-white/10 bg-px-magenta">
      <div className="px-container py-7">
        <h2 id="brand-strip-title" className="eyebrow text-center text-white/80">
          {brandStripEyebrow}
        </h2>
        <ul
          className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[1.05rem] text-white/90 sm:text-[1.15rem] lg:text-[1.2rem] xl:flex-nowrap xl:justify-between xl:gap-x-6 xl:text-[1.3rem]"
          aria-label="Brand names"
        >
          {brandStrip.names.map((name) => (
            <li key={name} className={`whitespace-nowrap ${wordmarkStyle[name] ?? "font-display"}`}>
              {name}
            </li>
          ))}
        </ul>
        {brandStripDisclaimer ? (
          <p className="mx-auto mt-4 max-w-2xl text-center text-[0.6875rem] leading-snug text-white/60">{brandStripDisclaimer}</p>
        ) : null}
      </div>
    </section>
  );
}
