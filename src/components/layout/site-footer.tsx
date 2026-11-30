import Link from "next/link";
import { Logo } from "./logo";
import { footerNav, siteConfig } from "@/config/site";
import { CopyrightYear } from "./copyright-year";

function FooterColumn({ title, links }: { title: string; links: readonly { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="eyebrow text-px-mist">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-white/75 transition-colors hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-px-plum text-white">
      <div className="px-container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            Pixelise helps Indian businesses create creator-style video ads with fictional AI creators — no cameras,
            influencers or editing teams.
          </p>
          <Link href={siteConfig.contactPath} className="mt-5 inline-block text-sm font-medium text-px-pink hover:text-white">
            Contact support →
          </Link>
        </div>
        <FooterColumn title="Product" links={footerNav.product} />
        <FooterColumn title="Company" links={footerNav.company} />
        <FooterColumn title="Legal" links={footerNav.legal} />
      </div>
      <div className="border-t border-white/10">
        <div className="px-container flex flex-col gap-2 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> {siteConfig.legalName}. All rights reserved.
          </p>
          <p>All Pixelise creators are fictional and AI-generated.</p>
        </div>
      </div>
    </footer>
  );
}
