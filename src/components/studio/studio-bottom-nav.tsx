"use client";

/**
 * Mobile bottom navigation: the most-used Studio routes as a compact, fixed
 * tab bar. Hidden on desktop (lg and up) where the sidebar takes over.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { STUDIO_BOTTOM_NAV } from "@/lib/studio/nav";

export function StudioBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-px-plum-700/60 bg-px-plum/95 backdrop-blur lg:hidden"
    >
      <ul className="m-0 flex list-none items-stretch justify-between px-1">
        {STUDIO_BOTTOM_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.end
            ? pathname === item.href
            : pathname === item.href ||
              pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active
                    ? "text-px-pink"
                    : "text-px-mist hover:text-white",
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
