import Link from "next/link";
import { BadgeCheck, Eye, FileCheck2, LockKeyhole } from "lucide-react";

const items = [
  { icon: BadgeCheck, title: "Original creator assets", body: "Every default creator is an original AI-generated persona made for Pixelise — not a real person's likeness.", href: "/ai-disclosure", link: "AI disclosure" },
  { icon: Eye, title: "Transparent synthetic media", body: "We label creators as AI-generated and ask you not to present them as real customers or people.", href: "/ai-disclosure", link: "Disclosure guidance" },
  { icon: FileCheck2, title: "Clear usage terms", body: "Use the videos you generate to advertise your business or your clients', under our Terms.", href: "/terms", link: "Terms of service" },
  { icon: LockKeyhole, title: "Privacy-first handling", body: "Uploads and videos are stored privately and shared through short-lived secure links.", href: "/privacy-policy", link: "Privacy policy" },
];

export function ResponsibleAi() {
  return (
    <section aria-labelledby="responsible-title" className="bg-magenta-field py-16 md:py-20">
      <div className="px-container">
        <div className="grid gap-10 rounded-3xl border border-white/20 bg-white/10 p-7 shadow-[inset_0_1px_0_rgb(255_255_255/0.2)] backdrop-blur-md md:p-10 lg:grid-cols-[0.9fr_2fr] lg:gap-12">
          <div>
            <p className="eyebrow text-white/80">Built responsibly</p>
            <h2 id="responsible-title" className="display-md mt-3 text-white">
              Realistic video.<br /> Built responsibly.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              Ads should persuade by being clear and useful — not by pretending. That&apos;s why every Pixelise creator is
              openly fictional.
            </p>
          </div>
          <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {items.map((it) => (
              <li key={it.title}>
                <it.icon className="size-6 text-white" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-3 font-display text-sm font-semibold text-white">{it.title}</h3>
                <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-white/75">{it.body}</p>
                <Link href={it.href} className="mt-2 inline-block text-[0.8125rem] font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                  {it.link}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
