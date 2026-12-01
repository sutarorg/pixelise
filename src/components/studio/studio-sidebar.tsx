"use client";

/**
 * Desktop Studio sidebar: brand mark, the primary Studio nav and a collapsible
 * width. The collapse toggle is a real button with visible label changes; when
 * collapsed only icons are shown with accessible names.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { STUDIO_NAV, activeNavItem, type StudioNavItem } from "@/lib/studio/nav";
import { LogoMark } from "@/components/layout/logo";

function NavButton({
  item,
  active,
  collapsed,
}: {
  item: StudioNavItem;
  active: boolean;
  collapsed: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-px-pink/15 text-white"
          : "text-px-mist hover:bg-px-plum-700/60 hover:text-white",
      )}
    >
      <Icon
        className={cn(
          "h-5 w-5 shrink-0",
          active ? "text-px-pink" : "text-px-mist group-hover:text-white",
        )}
        aria-hidden="true"
      />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

export function StudioSidebar({
  collapsed,
  onToggleCollapse,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const pathname = usePathname();
  const active = activeNavItem(pathname);

  return (
    <aside
      className={cn(
        "hidden h-svh shrink-0 flex-col border-r border-px-plum-700/60 bg-px-plum-800/60 transition-[width] duration-200 lg:flex",
        collapsed ? "w-[72px]" : "w-64",
      )}
      data-collapsed={collapsed}
    >
      <div className="flex h-16 items-center gap-3 px-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none"
          aria-label={collapsed ? "Pixelise Studio home" : undefined}
        >
          <LogoMark className="h-8 w-8" />
          {!collapsed && (
            <span className="font-display text-base font-semibold tracking-tight text-white">
              Pixelise Studio
            </span>
          )}
        </Link>
      </div>

      <nav
        aria-label="Studio"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-2"
      >
        {STUDIO_NAV.map((item) => (
          <NavButton
            key={item.href}
            item={item}
            active={active?.href === item.href}
            collapsed={collapsed}
          />
        ))}
      </nav>

      <div className="border-t border-px-plum-700/60 p-3">
        <NavButton
          item={{
            label: "Create ad",
            href: "/create",
            icon: Sparkles,
            end: true,
          }}
          active={active?.href === "/create"}
          collapsed={collapsed}
        />
        <button
          type="button"
          onClick={onToggleCollapse}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-px-mist transition-colors hover:bg-px-plum-700/60 hover:text-white focus-visible:outline-none"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
          ) : (
            <>
              <PanelLeftClose className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Collapse</span>
            </>
          )}
          {collapsed && (
            <span className="sr-only">Expand sidebar</span>
          )}
        </button>
      </div>
    </aside>
  );
}
