"use client";

/**
 * Studio route guard.
 *
 * Loads the real session from `/api/studio/session` and decides what to render:
 * - authenticated → the Studio shell
 * - not authenticated → a sign-in prompt with a `next` back to this page
 * - session cannot be confirmed → an honest "not connected"/error state with
 *   retry and a sign-in fallback — never a fabricated session.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { StudioButtonLink } from "./studio-button-link";
import { StudioShell } from "./studio-shell";
import { StudioLoading, StudioErrorState } from "./studio-states";
import { studioClient, StudioError } from "@/lib/studio/client";
import type { User } from "@/lib/studio/models";

type GuardState =
  | { status: "loading" }
  | { status: "authenticated"; user: User }
  | { status: "sign-in"; message?: string }
  | { status: "error"; message: string };

export function StudioGuard({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GuardState>({ status: "loading" });

  const load = useCallback(async () => {
    try {
      const data = await studioClient.session();
      if (data.authenticated && data.user) {
        setState({ status: "authenticated", user: data.user });
      } else {
        setState({ status: "sign-in" });
      }
    } catch (cause) {
      const message =
        cause instanceof StudioError
          ? cause.userMessage
          : "Couldn’t confirm your session.";
      // A missing route is a "not connected" deployment; a signed-out user can
      // still sign in, so we offer both.
      setState({ status: "error", message });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (state.status === "loading") {
    return (
      <div className="flex min-h-svh items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <StudioLoading label="Checking your session…" lines={3} />
        </div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="flex min-h-svh items-center justify-center p-6">
        <div className="w-full max-w-md">
          <StudioErrorState
            title="Can’t open the Studio"
            message={state.message}
            onRetry={() => void load()}
            action={
              <StudioButtonLink href="/login?next=/dashboard" variant="secondary">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in
              </StudioButtonLink>
            }
          />
        </div>
      </div>
    );
  }

  if (state.status === "sign-in") {
    return <SignInPrompt />;
  }

  return <StudioShell user={state.user}>{children}</StudioShell>;
}

function SignInPrompt() {
  // Preserve the intended destination.
  const next = typeof window !== "undefined" ? window.location.pathname : "/dashboard";
  const query =
    typeof window !== "undefined" && window.location.search
      ? window.location.search
      : "";
  const href = `/login?next=${encodeURIComponent(`${next}${query}`)}`;

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
      <div>
        <h1 className="font-display text-2xl font-semibold text-white">
          Sign in to Pixelise Studio
        </h1>
        <p className="mt-2 max-w-sm text-sm text-px-mist">
          Use your Pixelise account to continue to your dashboard, credits and
          your ads.
        </p>
      </div>
      <StudioButtonLink href={href} size="lg">
        <LogIn className="h-4 w-4" aria-hidden="true" />
        Sign in
      </StudioButtonLink>
      <p className="text-xs text-px-mist">
        No account yet?{" "}
        <Link
          href={`/signup?next=${encodeURIComponent("/dashboard")}`}
          className="font-medium text-px-pink underline-offset-4 hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
