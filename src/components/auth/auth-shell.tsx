import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";

/**
 * The two-column auth shell.
 *
 * Desktop: a cinematic Pixelise brand panel on the left, the auth card on the
 * right. Mobile: a compact brand header, then the form first — the brand panel
 * is dropped so the keyboard never has to scroll past it.
 *
 * Uses only real Prompt 1 assets: the hero mosaic, or the showcase ad posters.
 */

type BrandPanelVariant = "hero" | "ads";

/** Short, factual copy shown on the brand panel. */
export const BRAND_PANEL_COPY = {
  eyebrow: "AI UGC video ads",
  title: "Ads that look like they were shot by a person.",
  lines: [
    "15-second vertical ads, generated from a prompt.",
    "Fictional AI creators, labelled as synthetic.",
    "One credit buys one finished ad.",
  ],
} as const;

function BrandPanel({ variant }: { variant: BrandPanelVariant }) {
  return (
    <aside
      aria-hidden="true"
      className="relative hidden order-2 overflow-hidden lg:order-1 lg:block"
    >
      <div className="absolute inset-0 bg-px-plum-800">
        {variant === "hero" ? (
          <Image
            src="/media/hero/hero-mosaic.webp"
            alt=""
            fill
            sizes="(min-width: 1024px) 52vw, 100vw"
            className="object-cover opacity-70 motion-reduce:transition-none"
          />
        ) : (
          <div className="grid h-full grid-cols-2 gap-3 p-8 sm:grid-cols-3">
            {[
              "/media/ads/hair-serum-poster.webp",
              "/media/ads/everyday-tote-poster.webp",
              "/media/ads/energy-drink-poster.webp",
              "/media/ads/hair-care-poster.webp",
              "/media/ads/sneaker-walkthrough-poster.webp",
              "/media/ads/everyday-sneakers-poster.webp",
            ].map((src) => (
              <Image
                key={src}
                src={src}
                alt=""
                fill
                sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 18vw, 32vw"
                className="aspect-[9/16] origin-top rounded-xl object-cover ring-1 ring-white/15"
              />
            ))}
          </div>
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-px-plum via-px-plum/85 to-px-plum/40" />
      <div className="relative flex h-full flex-col justify-between p-10 sm:p-14">
        <Logo className="text-white" />
        <div className="max-w-md">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-px-mist/80">
            {BRAND_PANEL_COPY.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
            {BRAND_PANEL_COPY.title}
          </h2>
          <ul className="mt-6 space-y-3 text-sm leading-relaxed text-px-mist">
            {BRAND_PANEL_COPY.lines.map((line) => (
              <li key={line} className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-px-pink" aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}

export function AuthShell({
  children,
  variant = "hero",
}: {
  children: React.ReactNode;
  variant?: BrandPanelVariant;
}) {
  return (
    <div className="grid min-h-dvh">
      {/* Compact brand header on mobile only */}
      <header className="order-1 flex items-center justify-between px-4 py-5 lg:order-1 lg:hidden">
        <Logo className="text-white" />
        <Link
          href="/"
          className="text-sm text-px-mist transition-colors hover:text-white motion-reduce:transition-none"
        >
          Home
        </Link>
      </header>

      <BrandPanel variant={variant} />

      <main
        id="main"
        tabIndex={-1}
        className="order-1 flex items-center justify-center px-4 py-8 lg:order-2 lg:py-16"
      >
        <div className="w-full max-w-[440px]">{children}</div>
      </main>
    </div>
  );
}
