"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";
import { Logo } from "./logo";
import { ButtonLink } from "./button-link";
import { appRoutes, marketingNav } from "@/config/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Subtle active-section state on the homepage only.
  useEffect(() => {
    if (!isHome) return;
    const ids = marketingNav.flatMap((n) => (n.anchor ? [n.anchor.slice(1)] : []));
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    // Track every section crossing the centre band; clear the highlight when the
    // band sits over a section that has no nav item (e.g. the responsible-AI panel).
    const visible = new Set<string>();
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        const current = ids.find((id) => visible.has(id));
        setActiveAnchor(current ? `#${current}` : null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [isHome]);

  const linkFor = (item: (typeof marketingNav)[number]) => (isHome && item.anchor ? item.anchor : item.href);
  const isActive = (item: (typeof marketingNav)[number]) =>
    isHome ? item.anchor !== null && activeAnchor === item.anchor : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const solid = scrolled || !isHome;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,backdrop-filter,box-shadow] duration-200",
        solid
          ? "bg-px-plum/80 shadow-[0_1px_0_rgb(255_255_255/0.08)] backdrop-blur-xl supports-[backdrop-filter]:bg-px-plum/65"
          : "bg-gradient-to-b from-black/55 to-transparent",
      )}
    >
      <div className="px-container flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {marketingNav.map((item) => (
            <Link
              key={item.href}
              href={linkFor(item)}
              aria-current={isActive(item) ? (isHome ? "location" : "page") : undefined}
              className={cn(
                "rounded-md px-3 py-2 text-[0.8125rem] font-medium text-white/80 transition-colors hover:text-white",
                isActive(item) && "text-white underline decoration-px-pink decoration-2 underline-offset-[10px]",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link href={appRoutes.login} className="rounded-md px-3 py-2 text-[0.8125rem] font-medium text-white/85 hover:text-white">
            Login
          </Link>
          <ButtonLink href={appRoutes.signup} size="sm">
            Create Your First Ad
          </ButtonLink>
        </div>

        <SheetPrimitive.Root open={open} onOpenChange={setOpen}>
          <SheetPrimitive.Trigger
            className="inline-flex size-10 items-center justify-center rounded-lg text-white hover:bg-white/10 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" aria-hidden="true" />
          </SheetPrimitive.Trigger>
          <SheetPrimitive.Portal>
            <SheetPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
            <SheetPrimitive.Popup className="fixed inset-y-0 right-0 z-50 flex w-[min(22rem,88vw)] flex-col bg-px-plum-800 p-5 text-white shadow-2xl outline-none transition-transform duration-200 data-ending-style:translate-x-full data-starting-style:translate-x-full">
              <div className="flex items-center justify-between">
                <SheetPrimitive.Title className="sr-only">Menu</SheetPrimitive.Title>
                <Logo />
                <SheetPrimitive.Close
                  className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-white/10"
                  aria-label="Close menu"
                >
                  <X className="size-5" aria-hidden="true" />
                </SheetPrimitive.Close>
              </div>
              <nav aria-label="Mobile" className="mt-8 flex flex-col">
                {marketingNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="border-b border-white/10 py-3.5 font-display text-lg font-medium text-white/90 hover:text-white aria-[current=page]:text-px-pink"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/examples"
                  onClick={() => setOpen(false)}
                  className="border-b border-white/10 py-3.5 font-display text-lg font-medium text-white/90 hover:text-white"
                >
                  Examples
                </Link>
              </nav>
              <div className="mt-auto flex flex-col gap-3 pt-8">
                <ButtonLink href={appRoutes.signup} size="lg" onClick={() => setOpen(false)}>
                  Create Your First Ad
                </ButtonLink>
                <ButtonLink href={appRoutes.login} variant="outline" size="lg" onClick={() => setOpen(false)}>
                  Login
                </ButtonLink>
              </div>
            </SheetPrimitive.Popup>
          </SheetPrimitive.Portal>
        </SheetPrimitive.Root>
      </div>
    </header>
  );
}
