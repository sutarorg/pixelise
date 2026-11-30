"use client";

/**
 * Desktop admin sidebar: brand mark, the sectioned admin nav and a collapsible
 * width. Deep plum/charcoal, restrained — the magenta accent is reserved for
 * the selected item. The collapse toggle is a real button with visible label
 * changes; when collapsed only icons are shown with accessible names.
 *
 * This is a navigation surface only. Authorization is enforced server-side
 * (Prompt 5); hiding links here is never the security control.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { ADMIN_NAV, activeAdminNavItem, type AdminNavItem } from "@/lib/admin/nav";
import { LogoMark } from "@/components/layout/logo";

function NavButton({
  item,
  active,
  collapsed,
}: {
  item: AdminNavItem;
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
        "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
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

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const pathname = usePathname();
  const active = activeAdminNavItem(pathname);

  return (
    <aside
      className={cn(
        "hidden h-svh shrink-0 flex-col border-r border-px-plum-700/60 bg-px-plum-800 transition-[width] duration-200 lg:flex",
        collapsed ? "w-[72px]" : "w-64",
      )}
      data-collapsed={collapsed}
    >
      <div className="flex h-16 items-center gap-3 px-4">
        <Link
          href="/admin"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none"
          aria-label={collapsed ? "Pixelise Admin home" : undefined}
        >
          <LogoMark className="h-8 w-8" />
          {!collapsed && (
            <span className="flex flex-col leading-tight">
              <span className="font-display text-sm font-semibold tracking-tight text-white">
                Pixelise Admin
              </span>
              <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-px-mist">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Operations
              </span>
            </span>
          )}
        </Link>
      </div>

      <nav
        aria-label="Admin"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
      >
        {ADMIN_NAV.map((section) => (
          <div key={section.label}>
            {!collapsed ? (
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-px-mist/70">
                {section.label}
              </p>
            ) : null}
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavButton
                  key={item.href}
                  item={item}
                  active={active?.href === item.href}
                  collapsed={collapsed}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-px-plum-700/60 p-3">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-px-mist transition-colors hover:bg-px-plum-700/60 hover:text-white focus-visible:outline-none"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
          ) : (
            <>
              <PanelLeftClose className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Collapse</span>
            </>
          )}
          {collapsed && <span className="sr-only">Expand sidebar</span>}
        </button>
      </div>
    </aside>
  );
}
