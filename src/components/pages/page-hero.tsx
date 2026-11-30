import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/layout/json-ld";
import { absoluteUrl } from "@/config/site";
import { cn } from "@/lib/utils";

type Crumb = { label: string; href: string };

/** Interior page header: plum band that sits under the fixed site header, with breadcrumbs + JSON-LD. */
export function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  children,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  crumbs: Crumb[];
  children?: React.ReactNode;
  className?: string;
}) {
  const trail = [{ label: "Home", href: "/" }, ...crumbs];
  return (
    <section className={cn("relative isolate overflow-hidden bg-px-plum pt-28 pb-12 md:pt-32 md:pb-16", className)}>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_85%_0%,rgb(255_37_164/0.22),transparent_60%),radial-gradient(50%_70%_at_0%_100%,rgb(176_42_120/0.25),transparent_60%)]"
      />
      <div className="px-container">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-white/60">
            {trail.map((c, i) => (
              <li key={c.href} className="flex items-center gap-1">
                {i > 0 ? <ChevronRight className="size-3" aria-hidden="true" /> : null}
                {i < trail.length - 1 ? (
                  <Link href={c.href} className="hover:text-white">{c.label}</Link>
                ) : (
                  <span aria-current="page" className="text-white/85">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-6 max-w-3xl">
          {eyebrow ? <p className="eyebrow text-px-pink">{eyebrow}</p> : null}
          <h1 className="display-lg mt-3 text-white">{title}</h1>
          {description ? <div className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">{description}</div> : null}
        </div>
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: trail.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.label,
            item: absoluteUrl(c.href),
          })),
        }}
      />
    </section>
  );
}
