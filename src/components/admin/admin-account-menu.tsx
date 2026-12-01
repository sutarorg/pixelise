"use client";

/**
 * Account menu for the admin header. A non-modal base-ui Menu so the page
 * stays interactive. Shows the current admin identity and role, with a logout
 * action that hits the real auth route (no mock sign-out).
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu } from "@base-ui/react/menu";
import { LogOut, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth/service";
import type { AuthError } from "@/lib/auth/errors";
import type { AdminSession } from "@/lib/admin/models";

const ROLE_LABEL: Record<AdminSession["role"], string> = {
  owner: "Owner",
  operator: "Operator",
  support: "Support",
};

export function AdminAccountMenu({
  admin,
}: {
  admin: AdminSession;
}) {
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSignOut() {
    setSigningOut(true);
    setError(null);
    const result = await signOut();
    if (result.ok) {
      router.push("/login?next=%2Fadmin");
      return;
    }
    setSigningOut(false);
    const authError = result.error as AuthError;
    setError(authError.message ?? "Couldn’t sign out. Please try again.");
  }

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label="Admin account menu"
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-lg border border-px-plum-700/15 bg-px-plum-700/5 px-3 text-sm font-medium text-px-ink transition-colors hover:bg-px-plum-700/10 focus-visible:outline-none",
        )}
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-px-pink/15 text-xs font-semibold text-px-magenta"
          aria-hidden="true"
        >
          <ShieldCheck className="h-4 w-4" />
        </span>
        <span className="hidden max-w-[140px] truncate sm:inline">
          {admin.fullName ?? admin.email}
        </span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" className="z-50">
          <Menu.Popup
            className="w-64 overflow-hidden rounded-xl border border-px-plum-700/15 bg-white p-1.5 text-sm shadow-2xl outline-none"
            data-slot="admin-account-menu"
          >
            <div className="px-2.5 py-2">
              <p className="truncate font-semibold text-px-ink">
                {admin.fullName ?? "Admin account"}
              </p>
              <p className="truncate text-xs text-px-mist">{admin.email}</p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-px-plum-700/8 px-2.5 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-px-magenta" aria-hidden="true" />
                <span className="text-xs font-medium text-px-ink">
                  {ROLE_LABEL[admin.role]} · {admin.environment}
                </span>
              </div>
            </div>
            <Menu.Separator className="my-1 border-px-plum-700/10" />
            <Menu.Item
              disabled={signingOut}
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-destructive transition-colors data-highlighted:bg-px-plum-700/8"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {signingOut ? "Signing out…" : "Log out"}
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
