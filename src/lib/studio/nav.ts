import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  FolderPlus,
  Folder,
  Film,
  Sparkles,
  User,
  Coins,
  Receipt,
  Settings,
  HelpCircle,
} from "lucide-react";

export type StudioNavIcon = LucideIcon;

export type StudioNavItem = {
  label: string;
  href: string;
  icon: StudioNavIcon;
  /** Matches exactly (for the active state on leaf pages). */
  end?: boolean;
};

/** Primary Studio navigation. Every item maps to a real route in the Studio. */
export const STUDIO_NAV: StudioNavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Create ad", href: "/create", icon: Sparkles, end: true },
  { label: "Products", href: "/products", icon: FolderPlus, end: true },
  { label: "Projects", href: "/projects", icon: Folder, end: true },
  { label: "Videos", href: "/videos", icon: Film, end: true },
  { label: "Creators", href: "/studio/creators", icon: User, end: true },
  { label: "Credits", href: "/credits", icon: Coins, end: true },
  { label: "Purchases", href: "/purchases", icon: Receipt, end: true },
  { label: "Settings", href: "/settings", icon: Settings, end: true },
  { label: "Help", href: "/help", icon: HelpCircle, end: true },
];

/** Items shown in the mobile bottom nav (the most-used routes). */
export const STUDIO_BOTTOM_NAV: StudioNavItem[] = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Create", href: "/create", icon: Sparkles, end: true },
  { label: "Products", href: "/products", icon: FolderPlus, end: true },
  { label: "Videos", href: "/videos", icon: Film, end: true },
  { label: "Credits", href: "/credits", icon: Coins, end: true },
];

/** Returns the best nav item that is active for the given pathname. */
export function activeNavItem(pathname: string): StudioNavItem | null {
  // Normalise and prefer exact matches on nested paths first.
  const exact = STUDIO_NAV.find((item) => item.end && item.href === pathname);
  if (exact) return exact;
  const prefix = STUDIO_NAV.find(
    (item) =>
      !item.end &&
      (pathname === item.href || pathname.startsWith(`${item.href}/`)),
  );
  return prefix ?? null;
}
