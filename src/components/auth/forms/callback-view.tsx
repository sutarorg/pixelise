"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, AlertTriangle, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert } from "@/components/auth/auth-controls";

type Status =
  | { kind: "working" }
  | { kind: "failed"; message: string }
  | { kind: "no-code" };

/**
 * Hand-off screen for `/auth/callback`.
 *
 * The PKCE code exchange itself is server-side (it must run through
 * `createServerClient` so the httpOnly session cookie is set — see
 * docs/AUTH_CONTRACT.md §1 and §4). Prompt 5 owns that exchange. This view
 * therefore shows the working state and, when no exchange has run, an honest
 * message instead of pretending the sign-in completed.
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
    // The server owns the code exchange. Until the service is connected there
    // is nothing this client can honestly complete, so it reports that.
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
      <AuthShell>
        <div className="rounded-2xl border border-px-blush-200 bg-white p-8 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)]">
          <div className="flex flex-col items-center text-center" role="status" aria-live="polite">
            <Loader2 className="size-8 animate-spin text-px-magenta" aria-hidden="true" />
            <h1 className="mt-4 font-display text-xl font-semibold">Completing your sign-in…</h1>
            <p className="mt-1.5 text-sm text-px-ink/65">
              Verifying the link and opening your Pixelise session. This takes a moment.
            </p>
          </div>
        </div>
      </AuthShell>
    );
  }

  if (status.kind === "no-code") {
    return (
      <AuthShell>
        <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
          <span className="flex size-11 items-center justify-center rounded-full bg-px-blush text-px-magenta">
            <ShieldCheck className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold">This link needs a browser</h1>
          <p className="mt-2 text-sm leading-relaxed text-px-ink/70">
            Sign-in links can only be opened in the same browser that started the sign-in. If you copied
            this address into another device or app, it can&apos;t finish the hand-off here.
          </p>
          <div className="mt-6 flex flex-col gap-3 border-t border-px-blush-200 pt-5">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-px-pink px-6 text-sm font-semibold text-white shadow-[0_6px_24px_-8px_rgb(255_37_164/0.7)] transition-colors hover:bg-px-pink-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta motion-reduce:transition-none"
            >
              Go to sign in
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertTriangle className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold">Sign-in couldn&apos;t be completed</h1>
        <div className="mt-5">
          <AuthAlert tone="error" title="Nothing was signed in">
            {status.message}
          </AuthAlert>
        </div>
        {error ? (
          <p className="mt-4 text-sm text-px-ink/65">
            The link reported: <code className="rounded bg-px-blush px-1.5 py-0.5 text-xs">{error}</code>
          </p>
        ) : null}
        <div className="mt-6 flex flex-col gap-3 border-t border-px-blush-200 pt-5">
          <Link
            href={next && next.startsWith("/") && !next.startsWith("//") ? next : "/login"}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-px-pink px-6 text-sm font-semibold text-white shadow-[0_6px_24px_-8px_rgb(255_37_164/0.7)] transition-colors hover:bg-px-pink-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta motion-reduce:transition-none"
          >
            Go to sign in
          </Link>
          <Link
            href="/"
            className="text-center text-sm font-medium text-px-ink/60 underline underline-offset-4"
          >
            Back to home
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
