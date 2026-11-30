"use client";

/**
 * Studio top bar: mobile navigation button, live credit balance, the prominent
 * "Create New Ad" action and the account menu. The credit balance reflects the
 * server value — never an optimistic guess.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coins, Menu, Sparkles } from "lucide-react";
import { StudioAccountMenu } from "./studio-account-menu";
import { StudioButtonLink } from "./studio-button-link";
import type { User } from "@/lib/studio/models";

export function StudioHeader({
  user,
  credits,
  onOpenNav,
}: {
  user: User;
  credits: number;
  onOpenNav: () => void;
}) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-px-plum-700/60 bg-px-plum/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenNav}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-px-plum-700/80 bg-px-plum-700/60 text-white transition-colors hover:bg-px-plum-700/90 lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <Link
        href="/dashboard"
        className="lg:hidden"
        aria-label="Pixelise Studio home"
      >
        <span className="font-display text-lg font-semibold tracking-tight text-white">
          Pixelise
        </span>
      </Link>

      <div className="ml-auto flex items-center gap-2.5">
        <Link
          href="/credits"
          aria-label={`${credits} credits — view credits`}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-px-plum-700/80 bg-px-plum-700/60 px-3 text-sm font-medium text-white transition-colors hover:bg-px-plum-700/90 focus-visible:outline-none"
        >
          <Coins className="h-4 w-4 text-px-pink" aria-hidden="true" />
          <span className="tabular-nums">{credits} credits</span>
        </Link>

        <StudioButtonLink
          href="/create"
          className="gap-1.5"
          variant={pathname === "/create" ? "secondary" : "default"}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Create New Ad</span>
          <span className="sm:hidden">Create</span>
        </StudioButtonLink>

        <StudioAccountMenu user={user} credits={credits} />
      </div>
    </header>
  );
}
