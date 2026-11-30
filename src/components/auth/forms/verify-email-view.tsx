"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert, CooldownButton, type CooldownHandle, Field, authField } from "@/components/auth/auth-controls";
import { resendVerification } from "@/lib/auth/service";
import { normaliseEmail, maskEmail } from "@/lib/auth/redirects";
import { cn } from "@/lib/utils";

type Status =
  | { kind: "idle" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

/**
 * "Check your inbox" screen shown after a successful sign-up, and reachable
 * directly for someone who needs a new link.
 *
 * The email is masked for display. If the address arrived in the URL it is
 * masked there too — the raw address is never written to the page body, the
 * URL or any log.
 */
export function VerifyEmailView({
  email,
  notice,
}: {
  email?: string | null;
  notice?: string | null;
}) {
  const uid = React.useId();
  const cooldownRef = React.useRef<CooldownHandle>(null);
  const [address, setAddress] = React.useState(email ?? "");
  const [status, setStatus] = React.useState<Status>({ kind: "idle" });
  const [cooldown, setCooldown] = React.useState(60);
  const [cooldownKey, setCooldownKey] = React.useState(0);
  const [cooldownMessage, setCooldownMessage] = React.useState<string | null>(null);
  const [touched, setTouched] = React.useState(false);

  const shown = address.trim() ? maskEmail(address) : null;

  async function resend() {
    const normalised = normaliseEmail(address);
    if (!normalised) {
      setTouched(true);
      setCooldownMessage("Enter the email address you signed up with, then request a new link.");
      return;
    }
    setCooldownMessage(null);
    const result = await resendVerification({ email: normalised });
    if (result.ok) {
      setCooldown(60);
      setCooldownKey((k) => k + 1);
      setStatus({ kind: "sent" });
      setCooldownMessage("A new verification link is on its way. Check the inbox and spam folder.");
    } else {
      setCooldown(result.error.retryAfterSeconds ?? 60);
      setCooldownKey((k) => k + 1);
      setCooldownMessage(result.error.message);
    }
  }

  return (
    <AuthShell variant="ads">
      <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold">Check your inbox</h1>
        <p className="mt-2 text-sm leading-relaxed text-px-ink/70">
          {shown ? (
            <>
              We sent a verification link to <strong>{shown}</strong>. Open it to finish setting up
              your Pixelise account. The link expires, so use it soon.
            </>
          ) : (
            <>
              We send account and verification emails from Pixelise. Open the link in the email to
              finish setting up your account. The link expires, so use it soon.
            </>
          )}
        </p>

        {notice ? (
          <div className="mt-5">
            <AuthAlert tone="info" title="This link couldn&apos;t be opened">
              {notice}
            </AuthAlert>
          </div>
        ) : null}

        <div className="mt-5 rounded-lg border border-px-blush-200 bg-px-blush/60 p-3 text-sm text-px-ink/80">
          <p className="font-medium">Didn&apos;t get the email?</p>
          <p className="mt-1 text-px-ink/70">
            For your security we send the same message whether or not the address is registered, so we
            can&apos;t confirm which email we used. Enter it below to request a fresh link.
          </p>
        </div>

        <div className="mt-5">
          <Field
            label="Email address"
            htmlFor={`${uid}-email`}
            optional
            error={touched && !address.trim() ? "Enter an email address to request a new link." : undefined}
            hint="We only use this to send a new verification link."
          >
            {(a11y) => (
              <input
                id={`${uid}-email`}
                name="verifyEmail"
                type="email"
                autoComplete="username"
                inputMode="email"
                maxLength={254}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={cn(authField, "w-full")}
                {...a11y}
              />
            )}
          </Field>
        </div>

        <div className="mt-4">
          <CooldownButton
            key={cooldownKey}
            ref={cooldownRef}
            onClick={async () => {
              await resend();
              cooldownRef.current?.reset();
            }}
            cooldownSeconds={cooldown}
            label="Send a new verification link"
            busyLabel="Sending…"
            cooldownLabel={(s) => `Resend available in ${s}s`}
            message={cooldownMessage}
            className="w-full"
          />
        </div>

        {status.kind === "sent" ? (
          <div className="mt-4">
            <AuthAlert tone="success" title="Verification link sent">
              Check the inbox for the address you entered, including the spam or promotions folder.
            </AuthAlert>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 border-t border-px-blush-200 pt-5">
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-px-blush-200 bg-white px-4 text-sm font-medium text-px-ink transition-colors hover:border-px-magenta hover:text-px-magenta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta motion-reduce:transition-none"
          >
            Back to login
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
