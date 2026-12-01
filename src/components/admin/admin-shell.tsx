"use client";

/**
 * Admin shell: the chrome around every authenticated admin route.
 *
 * - Desktop: collapsible deep-plum/charcoal sidebar + pale header with the
 *   server-provided environment indicator and admin identity.
 * - Mobile: compact pale top bar + bottom nav, with a nav drawer for the full
 *   sectioned list.
 *
 * This is the operations console surface. Authorization is enforced
 * server-side (Prompt 5); the shell only renders navigation and identity.
 */

import { useState } from "react";
import { AdminContext } from "./admin-context";
import { AdminSidebar } from "./admin-sidebar";
import { AdminHeader } from "./admin-header";
import { AdminBottomNav } from "./admin-bottom-nav";
import { AdminNavDrawer } from "./admin-nav-drawer";
import type { AdminSession } from "@/lib/admin/models";

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminSession;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  return (
    <AdminContext.Provider value={{ admin, environment: admin.environment }}>
      <div className="flex min-h-svh bg-px-blush/50">
        <AdminSidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader
            admin={admin}
            environment={admin.environment}
            onOpenNav={() => setNavOpen(true)}
          />
          <main
            id="main-content"
            className="flex-1 px-4 pb-24 pt-6 sm:px-6 lg:pb-10"
          >
            {children}
          </main>
        </div>
      </div>
      <AdminNavDrawer open={navOpen} onOpenChange={setNavOpen} />
      <AdminBottomNav />
    </AdminContext.Provider>
  );
}
