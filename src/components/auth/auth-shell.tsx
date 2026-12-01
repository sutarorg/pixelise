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
 *   headline, 4 concise benefits, and 3 fanned AI creator showcase cards.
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

const SHARED_SHORT_BENEFITS: readonly BenefitItem[] = [
  { icon: "users", text: `${creatorRoster.total} synthetic creators across ${creatorRoster.categories} categories` },
  { icon: "video", text: `${videoSpec.durationSeconds}s vertical ${videoSpec.resolution} MP4 ads with voice` },
  { icon: "card", text: "One-time INR packs — no subscription" },
  { icon: "shield", text: "Transparent AI disclosure on every ad" },
];

const MODE_COPY: Record<
  AuthShellMode,
  {
    eyebrow: string;
    headlineStart: string;
    headlineAccent: string;
    headlineEnd?: string;
    subheadline: string;
    benefits: readonly BenefitItem[];
  }
> = {
  login: {
    eyebrow: "AI UGC studio for Indian brands",
    headlineStart: "Create scroll-stopping",
    headlineAccent: "AI UGC ads",
    headlineEnd: "in minutes",
    subheadline:
      "Turn product photos and scripts into studio-ready 9:16 vertical videos with Indian AI creators.",
    benefits: SHARED_SHORT_BENEFITS,
  },
  signup: {
    eyebrow: "Start producing AI UGC",
    headlineStart: "Launch authentic",
    headlineAccent: "product ads",
    headlineEnd: "without studio shoots",
    subheadline:
      "Pick a synthetic creator, describe your product angle, and receive a ready-to-post vertical video.",
    benefits: [
      { icon: "sparkles", text: "Brief from a product photo or prompt" },
      { icon: "users", text: `${creatorRoster.total} adult AI personas across ${creatorRoster.categories} niches` },
      { icon: "card", text: "INR credit packs — 1 credit per ad" },
      { icon: "shield", text: "Clearly labelled synthetic creators" },
    ],
  },
  verify: {
    eyebrow: "Account verification",
    headlineStart: "One quick step before",
    headlineAccent: "your studio",
    headlineEnd: "is ready",
    subheadline:
      "Confirming your inbox protects your account, receipts, and credit ledger before you begin.",
    benefits: SHARED_SHORT_BENEFITS,
  },
  recovery: {
    eyebrow: "Account security",
    headlineStart: "Regain access to",
    headlineAccent: "your Pixelise",
    headlineEnd: "workspace",
    subheadline:
      "Reset links are single-use and time-limited to keep your projects, products, and credits secure.",
    benefits: SHARED_SHORT_BENEFITS,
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
      className="relative hidden overflow-hidden border-r border-white/10 bg-[#160A1D] text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto"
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

      <div className="relative z-10 flex min-h-full flex-col px-7 py-6 xl:px-11 xl:py-8">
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

        {/* Centered headline + 4 short benefits + 3 creator product cards */}
        <div className="my-auto flex flex-col gap-8 py-6 xl:gap-10">
          <div className="max-w-[460px]">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-[#FF8FD0]">
              {copy.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-[1.85rem] leading-[1.12] font-bold tracking-[-0.03em] text-white xl:text-[2.25rem]">
              {copy.headlineStart}{" "}
              <span className="bg-gradient-to-r from-[#FF4BB6] via-[#FF77C6] to-[#FFC2E6] bg-clip-text text-transparent">
                {copy.headlineAccent}
              </span>
              {copy.headlineEnd ? ` ${copy.headlineEnd}` : null}
            </h2>
            <p className="mt-2.5 text-[0.9rem] leading-relaxed text-[#D6BFD0] xl:text-[0.9375rem]">
              {copy.subheadline}
            </p>

            <ul className="mt-5 space-y-2.5 xl:mt-6 xl:space-y-3">
              {copy.benefits.map((b) => (
                <li
                  key={b.text}
                  className="flex items-center gap-2.5 text-[0.875rem] leading-snug text-[#F3E8EF] xl:text-[0.9375rem]"
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-[#FF25A4]/15 ring-1 ring-[#FF25A4]/30">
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
            className="relative flex w-full max-w-[460px] items-center justify-center pt-1"
          >
            <div className="flex items-end justify-center gap-2.5 xl:gap-3">
              {SHOWCASE_CARDS.map((card) => (
                <div
                  key={card.id}
                  className={cn(
                    "group relative aspect-[4/5] w-[126px] overflow-hidden rounded-2xl border border-white/20 bg-[#220D28] shadow-[0_22px_45px_-16px_rgba(0,0,0,0.85)] transition-transform duration-300 xl:w-[146px]",
                    card.className,
                  )}
                >
                  <Image
                    src={card.src}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 146px, 126px"
                    className="object-cover object-top"
                    priority={mode === "login" || mode === "signup"}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#160A1D]/95 via-[#160A1D]/20 to-transparent" />
                  <div className="absolute top-2 left-2 rounded-full bg-[#160A1D]/75 px-1.5 py-0.5 text-[0.625rem] font-medium text-[#EADAE4] ring-1 ring-white/15 backdrop-blur-sm">
                    AI Creator
                  </div>
                  <div className="absolute inset-x-2.5 bottom-2.5">
                    <p className="font-display text-[0.75rem] leading-tight font-semibold text-white xl:text-[0.8125rem]">
                      {card.product}
                    </p>
                    <p className="mt-0.5 text-[0.6875rem] text-[#D6BFD0]">
                      {card.creator}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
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
          <div className="flex shrink-0 -space-x-2" aria-hidden="true">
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
                  href="/privacy-policy"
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
            </footer>
          </div>
        </main>

        {/* Compact dark plum showcase strip below form on mobile & tablet */}
        <MobileBrandSummary />
      </div>
    </div>
  );
}
