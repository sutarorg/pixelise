"use client";

/**
 * Admin route guard.
 *
 * Loads the real session from `/api/admin/session` and decides what to render:
 * - authenticated admin → the admin shell
 * - authenticated but not an admin → a **403 forbidden** state (authorization
 *   is enforced server-side; the frontend never shows admin data to a
 *   non-admin)
 * - not authenticated → a sign-in prompt with a `next` back to this page
 * - session cannot be confirmed → an honest "not connected"/error state with
 *   retry and a sign-in fallback — never a fabricated session.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminShell } from "./admin-shell";
import {
  AdminLoading,
  AdminErrorState,
  AdminForbiddenState,
} from "./admin-states";
import { adminClient, AdminError } from "@/lib/admin/client";
import type { AdminSession } from "@/lib/admin/models";

type GuardState =
  | { status: "loading" }
  | { status: "authenticated"; admin: AdminSession }
  | { status: "forbidden"; message?: string }
  | { status: "sign-in" }
  | { status: "error"; message: string };

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GuardState>({ status: "loading" });

  const load = useCallback(async () => {
    try {
      const data = await adminClient.session();
      if (data.authenticated && data.admin) {
        setState({ status: "authenticated", admin: data.admin });
      } else if (data.authenticated && !data.admin) {
        // Authenticated but not an admin — the server did not grant access.
        setState({ status: "forbidden" });
      } else {
        setState({ status: "sign-in" });
      }
    } catch (cause) {
      const message =
        cause instanceof AdminError ? cause.userMessage : "Couldn’t confirm your session.";
      if (cause instanceof AdminError && cause.code === "forbidden") {
        setState({ status: "forbidden", message });
        return;
      }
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
      <div className="flex min-h-svh items-center justify-center bg-px-blush/50 p-6">
        <div className="w-full max-w-sm">
          <AdminLoading label="Checking your admin session…" lines={3} />
        </div>
      </div>
    );
  }

  if (state.status === "forbidden") {
    return (
      <div className="min-h-svh bg-px-blush/50">
        <AdminForbiddenState message={state.message} onRetry={() => void load()} />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="flex min-h-svh items-center justify-center bg-px-blush/50 p-6">
        <div className="w-full max-w-md">
          <AdminErrorState
            title="Can’t open the admin console"
            message={state.message}
            onRetry={() => void load()}
            action={
              <Button
                variant="secondary"
                render={
                  <Link
                    href={`/login?next=${encodeURIComponent(
                      typeof window !== "undefined" ? window.location.pathname : "/admin",
                    )}`}
                  />
                }
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  if (state.status === "sign-in") {
    return <SignInPrompt />;
  }

  return <AdminShell admin={state.admin}>{children}</AdminShell>;
}

function SignInPrompt() {
  const next = typeof window !== "undefined" ? window.location.pathname : "/admin";
  const query =
    typeof window !== "undefined" && window.location.search
      ? window.location.search
      : "";
  const href = `/login?next=${encodeURIComponent(`${next}${query}`)}`;

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-px-blush/50 p-6 text-center">
      <div>
        <h1 className="font-display text-2xl font-semibold text-px-ink">
          Sign in to Pixelise Admin
        </h1>
        <p className="mt-2 max-w-sm text-sm text-px-mist">
          Use an admin account to access the operations console. Authorization is
          enforced by the server.
        </p>
      </div>
      <Button
        size="lg"
        render={<Link href={href} />}
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        Sign in
      </Button>
    </div>
  );
}
