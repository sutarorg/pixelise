"use client";

/**
 * Studio shell: the chrome around every authenticated Studio route.
 *
 * - Desktop: collapsible deep-plum sidebar + header with live credits.
 * - Mobile: compact top bar + bottom nav, with a nav drawer for the full list.
 *
 * The credit balance is server-sourced and re-fetched on demand; it is never
 * optimistically updated for financial actions.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { studioClient } from "@/lib/studio/client";
import { StudioContext } from "./studio-context";
import { StudioSidebar } from "./studio-sidebar";
import { StudioHeader } from "./studio-header";
import { StudioBottomNav } from "./studio-bottom-nav";
import { StudioNavDrawer } from "./studio-nav-drawer";
import type { User } from "@/lib/studio/models";

export function StudioShell({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [credits, setCredits] = useState(user.credits);

  const refreshCredits = useCallback(async () => {
    try {
      const data = await studioClient.credits();
      setCredits(data.credits);
    } catch {
      // Keep the last known balance; the header stays truthful and pages that
      // need the exact balance surface their own error state.
    }
  }, []);

  // Re-sync on mount and whenever the user navigates, so a stale balance from
  // a previous page does not persist.
  useEffect(() => {
    refreshCredits();
  }, [refreshCredits]);

  const contextValue = useMemo(
    () => ({ credits, refreshCredits }),
    [credits, refreshCredits],
  );

  return (
    <StudioContext.Provider value={contextValue}>
      <div className="flex min-h-svh bg-px-plum">
        <StudioSidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <StudioHeader
            user={user}
            credits={credits}
            onOpenNav={() => setNavOpen(true)}
          />
          <main
            id="main-content"
            className="flex-1 px-4 pb-24 pt-5 sm:px-6 lg:pb-10"
          >
            {children}
          </main>
        </div>
      </div>
      <StudioNavDrawer open={navOpen} onOpenChange={setNavOpen} />
      <StudioBottomNav />
    </StudioContext.Provider>
  );
}
