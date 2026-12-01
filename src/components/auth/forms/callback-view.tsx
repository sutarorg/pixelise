"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Loader2, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert } from "@/components/auth/auth-controls";

type Status =
  | { kind: "working" }
  | { kind: "failed"; message: string }
  | { kind: "no-code" };

/**
 * Fallback hand-off view for PKCE callback states.
 * The production `/auth/callback` route handler exchanges the code server-side.
 */
export function CallbackView({
  hasCode,
  error,
  next,
}: {
  hasCode: boolean;
  error?: string | null;
  next?: string | null;
}) {
  const [status, setStatus] = React.useState<Status>(
    hasCode ? { kind: "working" } : { kind: "no-code" },
  );

  React.useEffect(() => {
    if (!hasCode) return;
    const timer = setTimeout(() => {
      setStatus({
        kind: "failed",
        message:
          "The sign-in hand-off could not be completed because the authentication service is not connected on this deployment. Nothing was signed in — please sign in again.",
      });
    }, 1200);
    return () => clearTimeout(timer);
  }, [hasCode]);

  if (status.kind === "working") {
    return (
      <AuthShell mode="login">
        <div className="flex flex-col items-center py-6 text-center" role="status" aria-live="polite">
          <Loader2 className="size-8 animate-spin text-[#B02A78]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-xl font-bold text-[#220D28]">
            Completing your sign-in…
          </h1>
          <p className="mt-1.5 text-sm text-[#5B4263]">
            Verifying the link and opening your Pixelise session. This takes a moment.
          </p>
        </div>
      </AuthShell>
    );
  }

  if (status.kind === "no-code") {
    return (
      <AuthShell mode="login">
        <div>
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FDF7FA] text-[#B02A78] ring-1 ring-[#E7C6D9]">
            <ShieldCheck className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28]">
            This link needs a browser
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B4263]">
            Sign-in links can only be opened in the same browser that started the sign-in. If you
            copied this address into another device or app, it can&apos;t finish the hand-off here.
          </p>
          <div className="mt-6 flex flex-col gap-3 border-t border-[#F1DBE7] pt-5">
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#E8108F] to-[#B02A78] px-6 text-sm font-semibold text-white shadow-[0_10px_28px_-10px_rgba(232,16,143,0.65)] transition-[filter] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none"
            >
              Go to sign in
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell mode="login">
      <div>
        <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
          <AlertTriangle className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28]">
          Sign-in couldn&apos;t be completed
        </h1>
        <div className="mt-5">
          <AuthAlert tone="error" title="Nothing was signed in">
            {status.message}
          </AuthAlert>
        </div>
        {error ? (
          <p className="mt-4 text-sm text-[#5B4263]">
            The link reported:{" "}
            <code className="rounded bg-[#FDF7FA] px-1.5 py-0.5 text-xs text-[#220D28]">
              {error}
            </code>
          </p>
        ) : null}
        <div className="mt-6 flex flex-col gap-3 border-t border-[#F1DBE7] pt-5">
          <Link
            href={next && next.startsWith("/") && !next.startsWith("//") ? next : "/login"}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#E8108F] to-[#B02A78] px-6 text-sm font-semibold text-white shadow-[0_10px_28px_-10px_rgba(232,16,143,0.65)] transition-[filter] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none"
          >
            Go to sign in
          </Link>
          <Link
            href="/"
            className="text-center text-sm font-medium text-[#5B4263] underline underline-offset-4 hover:text-[#9A2168]"
          >
            Back to home
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
