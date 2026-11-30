import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { ButtonLink } from "@/components/layout/button-link";
import { workflowSteps } from "@/content/workflow";
import { appRoutes } from "@/config/site";

export function Workflow({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  return (
    <section id="how-it-works" aria-labelledby="workflow-title" className="scroll-mt-16 bg-px-plum py-16 md:py-20">
      <div className="px-container">
        <SectionHeading
          as={headingLevel}
          id="workflow-title"
          eyebrow="How it works"
          title={"From product to ready\u2011to\u2011post ad in 5 simple steps."}
          size="md"
        />
        <ol className="relative mt-12 grid gap-8 md:mt-14 md:grid-cols-5 md:gap-6">
          {/* desktop progress line */}
          <span aria-hidden="true" className="absolute top-[0.28rem] right-0 left-0 hidden h-px bg-gradient-to-r from-px-pink via-white/30 to-white/10 md:block" />
          {/* mobile vertical line */}
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[0.3rem] w-px bg-gradient-to-b from-px-pink via-white/25 to-white/5 md:hidden" />
          {workflowSteps.map((s, i) => (
            <li key={s.n} className="relative pl-8 md:pl-0">
              <span aria-hidden="true" className="absolute top-[0.35rem] left-0 size-2.5 rounded-full bg-px-pink ring-4 ring-px-plum md:static md:block" />
              <Reveal delay={i * 0.06}>
                <p className="text-xs font-semibold tracking-[0.14em] text-white/55 md:mt-5">{s.n}</p>
                <s.icon className="mt-3 size-6 text-white" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-3 font-display text-base font-semibold text-white">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/70">{s.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex justify-center">
          <ButtonLink href={appRoutes.signup} size="lg">Create Your First Ad</ButtonLink>
        </div>
      </div>
    </section>
  );
}
