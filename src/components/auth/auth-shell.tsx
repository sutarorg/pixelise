import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { creatorRoster, videoSpec } from "@/config/product";
import { cn } from "@/lib/utils";

/**
 * Unified split-screen authentication shell.
 *
 * Desktop (>= lg):
 * - Left (~47%): Dark plum/magenta brand showcase with Pixelise logo, editorial
 *   headline, 4 verified benefits, 3 fanned AI creator showcase cards, a
 *   non-attributed product-value callout, and a 3-column verified facts strip.
 * - Right (~53%): Clean white form workspace with balanced vertical rhythm.
 *
 * Tablet & Mobile (< lg):
 * - Compact white top bar with Logo and "Back to site" link.
 * - Form workspace appears FIRST so mobile keyboards never scroll past marketing.
 * - A compact brand trust summary follows neatly below the form card.
 */

export type AuthShellMode = "login" | "signup" | "verify" | "recovery";

type BenefitItem = {
  icon: "sparkles" | "clock" | "card" | "shield" | "users" | "video";
  text: string;
};

const MODE_COPY: Record<
  AuthShellMode,
  {
    eyebrow: string;
    headlineStart: string;
    headlineAccent: string;
    headlineEnd?: string;
    subheadline: string;
    benefits: readonly BenefitItem[];
    spotlightEyebrow: string;
    spotlightBody: string;
  }
> = {
  login: {
    eyebrow: "AI UGC studio for Indian brands",
    headlineStart: "Create scroll-stopping",
    headlineAccent: "AI UGC ads",
    headlineEnd: "in minutes",
    subheadline:
      "Turn product photos and scripts into studio-ready 9:16 vertical videos with Indian AI creators.",
    benefits: [
      { icon: "users", text: `${creatorRoster.total} synthetic Indian AI creators across ${creatorRoster.categories} categories` },
      { icon: "video", text: `${videoSpec.durationSeconds}-second ${videoSpec.aspectRatio} vertical ${videoSpec.resolution} MP4 ads with voice` },
      { icon: "card", text: "One-time INR credit packs — no recurring subscription" },
      { icon: "shield", text: "Transparent AI disclosure built into every deliverable" },
    ],
    spotlightEyebrow: "Built for D2C creative testing",
    spotlightBody:
      "Generate creator-style product showcases without studio shoots, courier delays, or talent retainers — one credit delivers one finished ad.",
  },
  signup: {
    eyebrow: "Start producing AI UGC",
    headlineStart: "Launch authentic",
    headlineAccent: "product ads",
    headlineEnd: "without studio shoots",
    subheadline:
      "Pick a synthetic creator, describe your product angle, and receive a ready-to-post vertical video.",
    benefits: [
      { icon: "sparkles", text: "Brief a creator in minutes from a product photo or prompt" },
      { icon: "users", text: `Roster of ${creatorRoster.total} adult AI personas across ${creatorRoster.categories} niches` },
      { icon: "card", text: "Pay per credit pack in INR — one credit buys one finished ad" },
      { icon: "shield", text: "Creators are clearly labelled synthetic & fictional by design" },
    ],
    spotlightEyebrow: "Simple credit economics",
    spotlightBody:
      "Credits are reserved only while your video generates and captured only on verified delivery — failed runs release your credit automatically.",
  },
  verify: {
    eyebrow: "Account verification",
    headlineStart: "One quick step before",
    headlineAccent: "your studio",
    headlineEnd: "is ready",
    subheadline:
      "Confirming your inbox protects your account, receipts, and credit ledger before you begin.",
    benefits: [
      { icon: "shield", text: "Verified email protects account recovery and billing receipts" },
      { icon: "clock", text: "Single-use verification links expire quickly for security" },
      { icon: "users", text: `Full access to ${creatorRoster.total} synthetic Indian AI creators once signed in` },
      { icon: "card", text: "One-time credit packs starting at ₹499 for 2 ads" },
    ],
    spotlightEyebrow: "Security by default",
    spotlightBody:
      "Pixelise uses single-use confirmation links and server-verified sessions so only you can access your workspace and credit wallet.",
  },
  recovery: {
    eyebrow: "Account security",
    headlineStart: "Regain access to",
    headlineAccent: "your Pixelise",
    headlineEnd: "workspace",
    subheadline:
      "Reset links are single-use and time-limited to keep your projects, products, and credits secure.",
    benefits: [
      { icon: "shield", text: "NIST SP 800-63B-4 length-first password protection (15+ chars)" },
      { icon: "clock", text: "Single-use recovery links automatically invalidate once used" },
      { icon: "video", text: "All saved products, scripts, and generated ads remain intact" },
      { icon: "card", text: "Credit ledger and payment history stay protected on our server" },
    ],
    spotlightEyebrow: "Passphrases beat complexity",
    spotlightBody:
      "Choose a memorable 15+ character passphrase — spaces are welcome, and no arbitrary symbol or uppercase juggling is required.",
  },
};

const SHOWCASE_CARDS = [
  {
    id: "serum",
    src: "/media/auth/showcase-ananya-serum.webp",
    product: "Glow Serum",
    creator: "by Ananya",
    category: "Beauty",
    className:
      "-rotate-5 translate-y-1.5 z-10 hover:-translate-y-1 hover:-rotate-3",
  },
  {
    id: "tech",
    src: "/media/auth/showcase-imran-tech.webp",
    product: "Tech Gadget",
    creator: "by Imran",
    category: "Tech",
    className: "z-20 -translate-y-1.5 scale-[1.03] hover:-translate-y-3",
  },
  {
    id: "protein",
    src: "/media/auth/showcase-neha-protein.webp",
    product: "Protein Powder",
    creator: "by Neha",
    category: "Wellness",
    className:
      "rotate-5 translate-y-1.5 z-10 hover:-translate-y-1 hover:rotate-3",
  },
] as const;

const VERIFIED_STATS = [
  { value: `${creatorRoster.total}`, label: `${creatorRoster.categories} creator niches` },
  { value: `${videoSpec.durationSeconds}s · ${videoSpec.aspectRatio}`, label: `${videoSpec.resolution} MP4 with audio` },
  { value: "1 Credit", label: "Per finished ad" },
] as const;

function BenefitIcon({ icon }: { icon: BenefitItem["icon"] }) {
  const cls = "size-3.5 text-[#FF77C6]";
  switch (icon) {
    case "sparkles":
      return <Sparkles className={cls} aria-hidden="true" />;
    case "clock":
      return <Clock className={cls} aria-hidden="true" />;
    case "card":
      return <CreditCard className={cls} aria-hidden="true" />;
    case "shield":
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case "users":
      return <Users className={cls} aria-hidden="true" />;
    case "video":
      return <Video className={cls} aria-hidden="true" />;
  }
}

function BrandShowcasePanel({ mode }: { mode: AuthShellMode }) {
  const copy = MODE_COPY[mode];

  return (
    <aside
      aria-label="About Pixelise"
      className="relative hidden overflow-hidden border-r border-white/10 bg-[#160A1D] text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-between lg:overflow-y-auto"
    >
      {/* Layered dark plum → magenta ambient gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(65% 45% at 18% 12%, rgba(255, 37, 164, 0.22), transparent 68%), radial-gradient(60% 50% at 88% 72%, rgba(176, 42, 120, 0.28), transparent 70%), linear-gradient(165deg, #160A1D 0%, #24102E 52%, #341340 100%)",
        }}
      />
      {/* Decorative blurred orbs clipped cleanly inside panel bounds */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-28 -right-28 size-80 rounded-full bg-[#FF25A4]/12 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 size-72 rounded-full bg-[#B02A78]/20 blur-3xl" />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between gap-4 px-7 py-6 xl:gap-5 xl:px-11 xl:py-8">
        {/* Top bar: Official Pixelise logo + subtle site return */}
        <div className="flex items-center justify-between gap-4">
          <Logo className="text-white" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#EADAE4] transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF8FD0] motion-reduce:transition-none"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Home
          </Link>
        </div>

        {/* Hero headline + 4 benefit rows */}
        <div className="max-w-[460px]">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-[#FF8FD0]">
            {copy.eyebrow}
          </p>
          <h2 className="mt-2 font-display text-[1.75rem] leading-[1.12] font-bold tracking-[-0.03em] text-white xl:text-[2.125rem]">
            {copy.headlineStart}{" "}
            <span className="bg-gradient-to-r from-[#FF4BB6] via-[#FF77C6] to-[#FFC2E6] bg-clip-text text-transparent">
              {copy.headlineAccent}
            </span>
            {copy.headlineEnd ? ` ${copy.headlineEnd}` : null}
          </h2>
          <p className="mt-2 text-[0.875rem] leading-relaxed text-[#D6BFD0] xl:text-[0.9375rem]">
            {copy.subheadline}
          </p>

          <ul className="mt-3.5 space-y-2 xl:mt-4 xl:space-y-2.5">
            {copy.benefits.map((b) => (
              <li
                key={b.text}
                className="flex items-start gap-2.5 text-[0.8125rem] leading-snug text-[#F3E8EF] xl:text-[0.875rem]"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-[#FF25A4]/15 ring-1 ring-[#FF25A4]/30">
                  <BenefitIcon icon={b.icon} />
                </span>
                <span>{b.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Floating 3-Card Creator Product Showcase (decorative preview, no fake player) */}
        <div
          aria-hidden="true"
          className="relative mx-auto flex w-full max-w-[460px] items-center justify-center py-1"
        >
          <div className="flex items-end justify-center gap-2 xl:gap-2.5">
            {SHOWCASE_CARDS.map((card) => (
              <div
                key={card.id}
                className={cn(
                  "group relative aspect-[4/5] w-[118px] overflow-hidden rounded-2xl border border-white/20 bg-[#220D28] shadow-[0_22px_45px_-16px_rgba(0,0,0,0.85)] transition-transform duration-300 xl:w-[138px]",
                  card.className,
                )}
              >
                <Image
                  src={card.src}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 138px, 118px"
                  className="object-cover object-top"
                  priority={mode === "login" || mode === "signup"}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#160A1D]/95 via-[#160A1D]/20 to-transparent" />
                <div className="absolute top-2 left-2 rounded-full bg-[#160A1D]/75 px-1.5 py-0.5 text-[0.625rem] font-medium text-[#EADAE4] ring-1 ring-white/15 backdrop-blur-sm">
                  AI Creator
                </div>
                <div className="absolute inset-x-2 bottom-2">
                  <p className="font-display text-[0.6875rem] leading-tight font-semibold text-white xl:text-[0.75rem]">
                    {card.product}
                  </p>
                  <p className="mt-0.5 text-[0.625rem] text-[#D6BFD0] xl:text-[0.6875rem]">
                    {card.creator}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Non-attributed product-value spotlight + verified stats strip */}
        <div className="space-y-3">
          <div className="rounded-xl border border-white/12 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[#FF8FD0]">
                {copy.spotlightEyebrow}
              </p>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.625rem] font-medium text-[#EADAE4]">
                One-time credits
              </span>
            </div>
            <p className="mt-1 text-[0.8125rem] leading-relaxed text-[#EFE3EB]">
              {copy.spotlightBody}
            </p>
          </div>

          <dl className="grid grid-cols-3 divide-x divide-white/12 rounded-xl border border-white/10 bg-[#14081B]/70 py-2.5 text-center">
            {VERIFIED_STATS.map((stat) => (
              <div key={stat.label} className="px-2">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-sm font-bold tracking-tight text-white tabular-nums xl:text-base">
                  {stat.value}
                </dd>
                <dd className="mt-0.5 text-[0.6875rem] leading-tight text-[#D6BFD0]">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </aside>
  );
}

function MobileBrandSummary() {
  return (
    <section
      aria-label="Pixelise highlights"
      className="mx-auto mt-6 w-full max-w-[540px] px-4 pb-8 sm:px-6 lg:hidden"
    >
      <div className="overflow-hidden rounded-2xl border border-[#2F1437] bg-[#160A1D] p-5 text-white shadow-[0_20px_50px_-28px_rgba(22,10,29,0.55)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-[#FF8FD0]">
              Pixelise Studio
            </p>
            <p className="mt-1 font-display text-base font-semibold text-white">
              15s AI UGC ads built for Indian brands
            </p>
          </div>
          <div className="hidden shrink-0 -space-x-2 sm:flex" aria-hidden="true">
            {SHOWCASE_CARDS.map((card) => (
              <div
                key={card.id}
                className="relative size-10 overflow-hidden rounded-full border-2 border-[#160A1D]"
              >
                <Image
                  src={card.src}
                  alt=""
                  fill
                  sizes="40px"
                  className="object-cover object-top"
                />
              </div>
            ))}
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-3 divide-x divide-white/12 rounded-xl border border-white/10 bg-white/[0.04] py-2.5 text-center">
          {VERIFIED_STATS.map((stat) => (
            <div key={stat.label} className="px-1.5">
              <dt className="sr-only">{stat.label}</dt>
              <dd className="font-display text-sm font-bold text-white tabular-nums">
                {stat.value}
              </dd>
              <dd className="mt-0.5 text-[0.6875rem] leading-tight text-[#D6BFD0]">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function AuthShell({
  children,
  mode = "login",
  wide = false,
}: {
  children: React.ReactNode;
  mode?: AuthShellMode;
  wide?: boolean;
}) {
  return (
    <div className="min-h-dvh bg-[#FDF7FA] text-[#220D28] [color-scheme:light] lg:grid lg:grid-cols-[46.5%_53.5%] lg:bg-white xl:grid-cols-[47.5%_52.5%]">
      {/* Desktop brand showcase panel (order-1 on left) */}
      <BrandShowcasePanel mode={mode} />

      {/* Mobile & tablet compact white header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#F1DBE7] bg-white/95 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:hidden">
        <Logo className="text-[#220D28]" />
        <div className="flex items-center gap-3">
          <Link
            href="/pricing"
            className="hidden text-xs font-medium text-[#5B4263] transition-colors hover:text-[#9A2168] sm:inline-block"
          >
            Pricing
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full border border-[#E7C6D9] bg-[#FDF7FA] px-3 py-1.5 text-xs font-medium text-[#220D28] transition-colors hover:border-[#B02A78] hover:text-[#9A2168] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78]"
          >
            <ArrowLeft className="size-3" aria-hidden="true" />
            Home
          </Link>
        </div>
      </header>

      {/* Form workspace (always appears first on mobile/tablet; right column on desktop) */}
      <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between bg-[#FDF7FA] lg:min-h-dvh lg:bg-white">
        <main
          id="main"
          tabIndex={-1}
          className="flex flex-1 items-center justify-center px-4 py-6 sm:px-8 sm:py-10 lg:px-10 lg:py-8 xl:px-14"
        >
          <div
            className={cn(
              "w-full",
              wide ? "max-w-[540px]" : "max-w-[460px]",
              "rounded-2xl border border-[#F1DBE7] bg-white p-6 shadow-[0_24px_60px_-34px_rgba(34,13,40,0.18)] sm:p-8 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none",
            )}
          >
            {children}

            {/* Clean legal & disclosure footer */}
            <footer className="mt-7 border-t border-[#F1DBE7] pt-5 text-center text-xs leading-relaxed text-[#695070]">
              <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                <Link
                  href="/terms"
                  className="font-medium text-[#5B4263] underline-offset-4 hover:text-[#9A2168] hover:underline"
                >
                  Terms of Service
                </Link>
                <Link
                  href="/privacy"
                  className="font-medium text-[#5B4263] underline-offset-4 hover:text-[#9A2168] hover:underline"
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/ai-disclosure"
                  className="font-medium text-[#5B4263] underline-offset-4 hover:text-[#9A2168] hover:underline"
                >
                  AI Disclosure
                </Link>
              </p>
              <p className="mt-1.5 text-[0.75rem] text-[#7A6182]">
                Pixelise AI creators are synthetic and fictional.
              </p>
            </footer>
          </div>
        </main>

        {/* Compact dark plum showcase strip below form on mobile & tablet */}
        <MobileBrandSummary />
      </div>
    </div>
  );
}
