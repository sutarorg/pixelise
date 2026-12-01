"use client";

/**
 * Mobile navigation drawer: a left Sheet holding the full sectioned admin
 * nav. Opened from the header's menu button on small screens. Keyboard and
 * focus are handled by the Sheet primitive.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { ADMIN_NAV, activeAdminNavItem } from "@/lib/admin/nav";
import { LogoMark } from "@/components/layout/logo";

export function AdminNavDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const active = activeAdminNavItem(pathname);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-72 p-4">
        <div className="flex items-center gap-2.5 px-1 pb-4">
          <LogoMark className="h-8 w-8" />
          <span className="font-display text-base font-semibold text-white">
            Pixelise Admin
          </span>
        </div>
        <nav aria-label="Admin" className="flex flex-col gap-4">
          {ADMIN_NAV.map((section) => (
            <div key={section.label}>
              <p className="px-1 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-px-mist/70">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const itemActive = active?.href === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={itemActive ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        itemActive
                          ? "bg-px-pink/15 text-white"
                          : "text-px-mist hover:bg-px-plum-700/60 hover:text-white",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-5 w-5",
                          itemActive ? "text-px-pink" : "text-px-mist",
                        )}
                        aria-hidden="true"
                      />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
