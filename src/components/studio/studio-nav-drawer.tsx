"use client";

/**
 * Mobile navigation drawer: a left Sheet holding the full Studio nav. Opened
 * from the header's menu button on small screens. Keyboard and focus are
 * handled by the Sheet primitive.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { STUDIO_NAV } from "@/lib/studio/nav";
import { LogoMark } from "@/components/layout/logo";

export function StudioNavDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-72 p-4">
        <div className="flex items-center gap-2.5 px-1 pb-4">
          <LogoMark className="h-8 w-8" />
          <span className="font-display text-base font-semibold text-white">
            Pixelise Studio
          </span>
        </div>
        <nav aria-label="Studio" className="flex flex-col gap-1">
          {STUDIO_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.end
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-px-pink/15 text-white"
                    : "text-px-mist hover:bg-px-plum-700/60 hover:text-white",
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5",
                    active ? "text-px-pink" : "text-px-mist",
                  )}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
