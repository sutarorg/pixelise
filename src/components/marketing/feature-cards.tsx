import Image from "next/image";
import { ArrowRight, Check, ChevronDown, Clapperboard, FileText, Package, UserRound } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { creatorCategories, publishedCreators } from "@/content/creators";
import { creatorRoster, videoSpec } from "@/config/product";
import { creditPackages, formatPrice } from "@/config/packages";
import { cn } from "@/lib/utils";

function Card({ eyebrow, title, body, children, className }: { eyebrow: string; title: string; body: string; children: React.ReactNode; className?: string }) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col justify-between gap-6 overflow-hidden rounded-2xl bg-px-blush p-6 text-px-ink shadow-[0_20px_50px_-30px_rgb(22_10_29/0.7)] ring-1 ring-white/60 transition-transform duration-200 hover:-translate-y-1 motion-reduce:hover:translate-y-0 sm:flex-row sm:items-center",
        className,
      )}
    >
      <div className="max-w-sm">
        <p className="eyebrow text-px-magenta">{eyebrow}</p>
        <h3 className="mt-2 font-display text-lg font-semibold leading-snug">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-px-ink/75">{body}</p>
      </div>
      <div className="shrink-0 transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100" aria-hidden="true">
        {children}
      </div>
    </article>
  );
}

function CreatorsIllustration() {
  const faces = publishedCreators.slice(0, 6);
  if (faces.length < 3) {
    // Until portraits exist, illustrate the real roster structure instead of faces.
    return (
      <ul className="flex w-52 flex-wrap gap-1.5">
        {creatorCategories.slice(0, 5).map((c) => (
          <li key={c.slug} className="rounded-full bg-white px-2.5 py-1 text-[0.6875rem] font-medium text-px-ink/80 ring-1 ring-px-blush-200">
            {c.label.split(" &")[0]}
          </li>
        ))}
        <li className="rounded-full bg-px-magenta px-2.5 py-1 text-[0.6875rem] font-semibold text-white">
          +{creatorCategories.length - 5} more · {creatorRoster.total} creators
        </li>
      </ul>
    );
  }
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {faces.map((c) => (
        <span key={c.id} className="relative block size-11 overflow-hidden rounded-full ring-2 ring-white">
          <Image src={c.previewImage} alt="" fill sizes="44px" className="object-cover object-top" />
        </span>
      ))}
      <span className="flex size-11 items-center justify-center rounded-full bg-px-magenta text-[0.7rem] font-semibold text-white ring-2 ring-white">
        {creatorRoster.total}
      </span>
    </div>
  );
}

function ScriptIllustration() {
  const rows = [
    { label: "Hook", w: "w-28" },
    { label: "Benefit", w: "w-32" },
    { label: "CTA", w: "w-20" },
  ];
  return (
    <div className="w-48 space-y-1.5 rounded-xl bg-white p-3 shadow-sm ring-1 ring-px-blush-200">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2 rounded-lg bg-px-blush/70 px-2 py-1.5">
          <span className="w-12 text-[0.625rem] font-semibold tracking-wide text-px-magenta uppercase">{r.label}</span>
          <span className={cn("h-1.5 rounded-full bg-px-ink/20", r.w)} />
        </div>
      ))}
    </div>
  );
}

function LanguageIllustration() {
  return (
    <div className="w-48 rounded-xl bg-white p-3 shadow-sm ring-1 ring-px-blush-200">
      <p className="text-[0.625rem] font-semibold tracking-wide text-px-ink/60 uppercase">Script language</p>
      <div className="mt-1.5 flex items-center justify-between rounded-lg border border-px-blush-200 px-2.5 py-2 text-xs text-px-ink/70">
        Verified languages only <ChevronDown className="size-3.5" />
      </div>
      <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[0.625rem] font-medium text-emerald-700">
        <Check className="size-3" /> Tested end-to-end
      </p>
    </div>
  );
}

function FlowIllustration() {
  const steps = [
    { icon: Package, label: "Product" },
    { icon: UserRound, label: "Creator" },
    { icon: FileText, label: "Script" },
    { icon: Clapperboard, label: `${videoSpec.durationSeconds}s video` },
  ];
  return (
    <ol className="flex items-center gap-1.5">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-1.5">
          <span className="flex flex-col items-center gap-1">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white text-px-magenta shadow-sm ring-1 ring-px-blush-200">
              <s.icon className="size-4.5" />
            </span>
            <span className="text-[0.625rem] font-medium whitespace-nowrap text-px-ink/70">{s.label}</span>
          </span>
          {i < steps.length - 1 ? <ArrowRight className="mb-4 size-3 text-px-ink/40" /> : null}
        </li>
      ))}
    </ol>
  );
}

function PacksIllustration() {
  const featured = creditPackages.find((p) => p.featured) ?? creditPackages[0];
  return (
    <div className="w-52 rounded-xl bg-white p-3.5 shadow-sm ring-1 ring-px-blush-200">
      <div className="flex items-center justify-between">
        <span className="text-[0.625rem] font-semibold tracking-wide text-px-ink/60 uppercase">{featured.name} pack</span>
        <span className="rounded-full bg-px-blush px-2 py-0.5 text-[0.625rem] font-medium text-px-magenta">One-time</span>
      </div>
      <p className="mt-1 font-display text-2xl font-semibold text-px-ink">
        {featured.credits} <span className="text-sm font-medium text-px-ink/60">credits</span>
      </p>
      <p className="text-[0.6875rem] text-px-ink/60">{formatPrice(featured.pricePaise)} · no renewal</p>
    </div>
  );
}

export function FeatureCards() {
  return (
    <section aria-labelledby="features-title" className="bg-magenta-field py-16 md:py-20">
      <div className="px-container">
        <SectionHeading
          id="features-title"
          eyebrow="Everything you need"
          title="Built for marketers who are tired of the usual catch."
          size="md"
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-6">
          <Reveal className="lg:col-span-2">
            <Card eyebrow="Creators" title={`${creatorRoster.total} Indian AI creators`} body={`Exactly ${creatorRoster.total} fictional adult personas across ${creatorRoster.categories} categories — ${creatorRoster.perCategory} in each.`} className="sm:flex-col sm:items-start">
              <CreatorsIllustration />
            </Card>
          </Reveal>
          <Reveal className="lg:col-span-2" delay={0.05}>
            <Card eyebrow="Scripts" title="AI ad scripts, hooks & CTAs" body="Get a draft with a hook, benefit and call to action. Edit and approve it before anything is generated." className="sm:flex-col sm:items-start">
              <ScriptIllustration />
            </Card>
          </Reveal>
          <Reveal className="lg:col-span-2" delay={0.1}>
            <Card eyebrow="Languages" title="Indian language selection" body="Languages are offered only after end-to-end testing, and each creator lists only verified languages." className="sm:flex-col sm:items-start">
              <LanguageIllustration />
            </Card>
          </Reveal>
          <Reveal className="lg:col-span-3">
            <Card eyebrow="Workflow" title="Product to video in one flow" body={`Use our AI advertisement generator to add your product, choose a creator, approve the script and generate a ${videoSpec.durationSeconds}-second, ${videoSpec.resolution}, ${videoSpec.aspectRatio} AI video ad.`}>
              <FlowIllustration />
            </Card>
          </Reveal>
          <Reveal className="lg:col-span-3" delay={0.05}>
            <Card eyebrow="Pricing" title="One-time video credit packs" body="Buy credits once and create when you need to. No mandatory subscription and nothing renews automatically.">
              <PacksIllustration />
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
