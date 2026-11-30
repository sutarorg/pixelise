"use client";

/**
 * Account menu for the Studio header. A non-modal base-ui Menu so the page
 * stays interactive. Contains the user's email, a link to settings and a
 * working sign-out (the real auth route — no mock sign-out).
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Menu } from "@base-ui/react/menu";
import { LogOut, User as UserIcon, Settings, Coins } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth/service";
import type { AuthError } from "@/lib/auth/errors";
import type { User } from "@/lib/studio/models";

export function StudioAccountMenu({
  user,
  credits,
}: {
  user: User;
  credits: number;
}) {
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSignOut() {
    setSigningOut(true);
    setError(null);
    const result = await signOut();
    if (result.ok) {
      router.push(`/login?next=${encodeURIComponent("/dashboard")}`);
      return;
    }
    setSigningOut(false);
    const authError = result.error as AuthError;
    setError(authError.message ?? "Couldn’t sign out. Please try again.");
  }

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label="Account menu"
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-xl border border-px-plum-700/80 bg-px-plum-700/60 px-3 text-sm font-medium text-white transition-colors hover:bg-px-plum-700/90 focus-visible:outline-none",
        )}
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-px-pink/20 text-xs font-semibold text-px-pink"
          aria-hidden="true"
        >
          {(user.fullName ?? user.email).slice(0, 1).toUpperCase()}
        </span>
        <span className="max-w-[120px] truncate">{user.email}</span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          side="bottom"
          align="end"
          className="z-50"
        >
          <Menu.Popup
            className="w-64 overflow-hidden rounded-xl border border-px-plum-700/80 bg-px-plum-800 p-1.5 text-sm shadow-2xl outline-none"
            data-slot="studio-account-menu"
          >
            <div className="px-2.5 py-2">
              <p className="truncate font-medium text-white">
                {user.fullName ?? "Your account"}
              </p>
              <p className="truncate text-xs text-px-mist">{user.email}</p>
              <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-px-plum-700/70 px-2.5 py-1.5">
                <Coins className="h-4 w-4 text-px-pink" aria-hidden="true" />
                <span className="text-xs text-px-mist">{credits} credits</span>
              </div>
            </div>
            <Menu.Separator className="my-1 border-px-plum-700/60" />
            <Menu.Item
              render={
                <Link
                  href="/settings"
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-white/90 transition-colors data-highlighted:bg-px-plum-700/80"
                />
              }
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              Settings
            </Menu.Item>
            <Menu.Item
              render={
                <Link
                  href="/credits"
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-white/90 transition-colors data-highlighted:bg-px-plum-700/80"
                />
              }
            >
              <Coins className="h-4 w-4" aria-hidden="true" />
              Credits
            </Menu.Item>
            <Menu.Separator className="my-1 border-px-plum-700/60" />
            <Menu.Item
              disabled={signingOut}
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-destructive transition-colors data-highlighted:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {signingOut ? "Signing out…" : "Sign out"}
            </Menu.Item>
            {error ? (
              <p className="px-2.5 pb-1 pt-0.5 text-xs text-destructive">
                {error}
              </p>
            ) : null}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

export function StudioAccountIcon({ user }: { user: User }) {
  return (
    <span
      className="flex h-9 w-9 items-center justify-center rounded-full bg-px-pink/20 text-sm font-semibold text-px-pink"
      aria-hidden="true"
    >
      <UserIcon className="h-4 w-4" />
      {(user.fullName ?? user.email).slice(0, 1).toUpperCase()}
    </span>
  );
}
