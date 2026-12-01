"use client";

/**
 * Admin top bar: mobile navigation button, the **environment indicator**
 * (Development / Staging / Production — server-provided, never inferred), the
 * admin identity and a logout action. The environment is shown prominently so
 * nobody mistakes staging/test data for production.
 *
 * The canvas here is the pale admin content surface (white/pale) with dark
 * plum-ink text; the magenta accent is reserved for the selected action.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, LogOut, ShieldCheck, ShieldAlert, CircleDot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminAccountMenu } from "./admin-account-menu";
import { cn } from "@/lib/utils";
import type { AdminSession, Environment } from "@/lib/admin/models";

const ENVIRONMENT_META: Record<
  Environment,
  { label: string; className: string; icon: "dev" | "staging" | "production" }
> = {
  development: {
    label: "Development",
    className: "border-px-magenta/30 bg-px-magenta/10 text-px-magenta",
    icon: "dev",
  },
  staging: {
    label: "Staging",
    className: "border-amber-500/30 bg-amber-500/10 text-amber-700",
    icon: "staging",
  },
  production: {
    label: "Production",
    className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
    icon: "production",
  },
};

export function AdminHeader({
  admin,
  environment,
  onOpenNav,
}: {
  admin: AdminSession;
  environment: Environment;
  onOpenNav: () => void;
}) {
  const meta = ENVIRONMENT_META[environment];
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-px-plum-700/10 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenNav}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-px-plum-700/15 bg-px-plum-700/5 text-px-ink transition-colors hover:bg-px-plum-700/10 lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <Link
        href="/admin"
        className="lg:hidden"
        aria-label="Pixelise Admin home"
      >
        <span className="font-display text-lg font-semibold tracking-tight text-px-ink">
          Pixelise
        </span>
      </Link>

      {/* Environment indicator — prominent and always visible. */}
      <div
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
          meta.className,
        )}
        role="status"
        aria-label={`Environment: ${meta.label}`}
      >
        {meta.icon === "production" ? (
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <CircleDot className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{meta.label}</span>
        <span className="sm:hidden">{meta.label.slice(0, 4)}</span>
      </div>

      <div className="ml-auto flex items-center gap-2.5">
        <AdminAccountMenu admin={admin} />
        <Button
          variant="ghost"
          size="sm"
          className="text-px-mist hover:text-px-ink"
          onClick={() => {
            // The real auth sign-out route (Prompt 5). No mock sign-out.
            router.push("/login?next=%2Fadmin");
          }}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Log out</span>
        </Button>
      </div>
    </header>
  );
}

export function AdminEnvironmentBadge({ environment }: { environment: Environment }) {
  const meta = ENVIRONMENT_META[environment];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        meta.className,
      )}
    >
      {meta.icon === "production" ? (
        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
      ) : (
        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
      )}
      {meta.label}
    </span>
  );
}
