import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  FolderOpen,
  FolderPlus,
  Sparkles,
  Coins,
  Receipt,
  Mail,
  Settings,
  ShieldCheck,
  UserCircle,
  Palette,
  CheckCircle2,
  Library,
  Gauge,
} from "lucide-react";

export type AdminNavIcon = LucideIcon;

export type AdminNavItem = {
  label: string;
  href: string;
  icon: AdminNavIcon;
  /** Matches exactly (for the active state on leaf pages). */
  end?: boolean;
};

export type AdminNavSection = {
  label: string;
  items: AdminNavItem[];
};

/**
 * Primary admin navigation, grouped into the sections from the admin route
 * map. Every item maps to a real route in the admin console. The frontend
 * renders these for navigation only — authorization is enforced server-side
 * (Prompt 5); hiding links is never the security control.
 */
export const ADMIN_NAV: AdminNavSection[] = [
  {
    label: "Overview",
    items: [{ label: "Overview", href: "/admin", icon: LayoutDashboard, end: true }],
  },
  {
    label: "Users",
    items: [{ label: "Users", href: "/admin/users", icon: Users, end: true }],
  },
  {
    label: "Content & Creators",
    items: [
      { label: "Creators", href: "/admin/creators", icon: UserCircle, end: true },
      { label: "Categories", href: "/admin/categories", icon: Library, end: true },
      { label: "Products", href: "/admin/products", icon: FolderPlus, end: true },
      { label: "Examples", href: "/admin/examples", icon: Palette, end: true },
    ],
  },
  {
    label: "Generations",
    items: [
      { label: "Generations", href: "/admin/generations", icon: Gauge, end: true },
    ],
  },
  {
    label: "Billing",
    items: [
      { label: "Payments", href: "/admin/payments", icon: Receipt, end: true },
      { label: "Credits", href: "/admin/credits", icon: Coins, end: true },
      { label: "Packages", href: "/admin/packages", icon: Sparkles, end: true },
    ],
  },
  {
    label: "Marketing Content",
    items: [
      { label: "Testimonials", href: "/admin/testimonials", icon: CheckCircle2, end: true },
    ],
  },
  {
    label: "Emails",
    items: [{ label: "Email outbox", href: "/admin/emails", icon: Mail, end: true }],
  },
  {
    label: "Settings",
    items: [{ label: "Settings", href: "/admin/settings", icon: Settings, end: true }],
  },
];

/** Flat list of every admin nav item (used by the mobile drawer/bottom nav). */
export const ADMIN_NAV_FLAT: AdminNavItem[] = ADMIN_NAV.flatMap((s) => s.items);

/** Items shown in the mobile navigation (the most-used routes). */
export const ADMIN_BOTTOM_NAV: AdminNavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, end: true },
  { label: "Users", href: "/admin/users", icon: Users, end: true },
  { label: "Creators", href: "/admin/creators", icon: UserCircle, end: true },
  { label: "Generations", href: "/admin/generations", icon: Gauge, end: true },
  { label: "Payments", href: "/admin/payments", icon: Receipt, end: true },
];

/** Returns the best nav item that is active for the given pathname. */
export function activeAdminNavItem(pathname: string): AdminNavItem | null {
  const exact = ADMIN_NAV_FLAT.find((item) => item.end && item.href === pathname);
  if (exact) return exact;
  const prefix = ADMIN_NAV_FLAT.find(
    (item) =>
      !item.end &&
      (pathname === item.href || pathname.startsWith(`${item.href}/`)),
  );
  return prefix ?? null;
}

/** Icon used to represent an admin nav item in compact contexts. */
export function adminNavIcon(href: string): AdminNavIcon {
  return ADMIN_NAV_FLAT.find((i) => i.href === href)?.icon ?? ShieldCheck;
}

/** Re-exported for convenience. */
export { FolderOpen };
