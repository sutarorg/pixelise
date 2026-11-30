import { BriefcaseBusiness, ShoppingBag, Store, TrendingUp } from "lucide-react";
import { SectionHeading } from "./section-heading";

const audiences = [
  { icon: ShoppingBag, title: "D2C & ecommerce brands", body: "Create fresh product ads for every launch, sale and SKU without booking a creator for each one." },
  { icon: TrendingUp, title: "Performance marketers", body: "Test more hooks, creators and angles each week, then put budget behind the ones that perform." },
  { icon: BriefcaseBusiness, title: "Marketing agencies", body: "Produce creator-style concepts for several clients from one place, with predictable per-video costs." },
  { icon: Store, title: "Indian small businesses", body: "Get a professional-looking vertical video ad without hiring a production team or learning to edit." },
];

export function Audience() {
  return (
    <section aria-labelledby="audience-title" className="bg-px-magenta py-16 md:py-20">
      <div className="px-container">
        <SectionHeading id="audience-title" eyebrow="Made for" title="Made for teams that live and die by their ads." size="md" />
        <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {audiences.map((a) => (
            <li key={a.title} className="group">
              <span className="inline-flex size-11 items-center justify-center rounded-xl border border-white/30 text-white transition-[background-color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:bg-white/10 motion-reduce:group-hover:translate-y-0">
                <a.icon className="size-5" aria-hidden="true" strokeWidth={1.6} />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold text-white">{a.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{a.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
