"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Mail, MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import {
  AuthAlert,
  CooldownButton,
  type CooldownHandle,
  Field,
  authField,
} from "@/components/auth/auth-controls";
import { resendVerification } from "@/lib/auth/service";
import { maskEmail, normaliseEmail } from "@/lib/auth/redirects";
import { cn } from "@/lib/utils";

type Status =
  | { kind: "idle" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

/**
 * "Check your inbox" screen shown after sign-up or when requesting a fresh
 * verification link. Email addresses are masked before display.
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
    <AuthShell mode="verify">
      <div>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A2168] underline-offset-4 hover:text-[#7F1A56] hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to sign in
        </Link>

        <div className="mt-5">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FDF7FA] text-[#B02A78] ring-1 ring-[#E7C6D9]">
            <MailCheck className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28] sm:text-[1.875rem]">
            Check your inbox
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B4263]">
            {shown ? (
              <>
                We sent a verification link to <strong className="text-[#220D28]">{shown}</strong>.
                Open it to finish setting up your Pixelise account. The link expires quickly, so use
                it soon.
              </>
            ) : (
              <>
                Open the verification link in the email we sent from Pixelise to finish setting up
                your account. Links expire quickly, so use it soon.
              </>
            )}
          </p>
        </div>

        {notice ? (
          <div className="mt-5">
            <AuthAlert tone="info" title="This link couldn’t be opened">
              {notice}
            </AuthAlert>
          </div>
        ) : null}

        <div className="mt-5 rounded-xl border border-[#F1DBE7] bg-[#FDF7FA] p-4 text-sm text-[#3A1840]">
          <p className="font-semibold text-[#220D28]">Didn&apos;t get the email?</p>
          <p className="mt-1 text-[#5B4263]">
            For your security, we send the same message whether or not an address is registered, so
            we can&apos;t confirm which inbox we sent to. Enter your email below to request a new
            link.
          </p>
        </div>

        <div className="mt-5 space-y-4">
          <Field
            label="Email address"
            htmlFor={`${uid}-email`}
            optional
            leftIcon={<Mail className="size-4" />}
            error={
              touched && !address.trim()
                ? "Enter an email address to request a new link."
                : undefined
            }
            hint="We only use this to send a fresh verification link."
          >
            {(a11y) => (
              <input
                id={`${uid}-email`}
                name="verifyEmail"
                type="email"
                autoComplete="username"
                inputMode="email"
                placeholder="you@brand.in"
                maxLength={254}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={cn(authField, "pl-10")}
                {...a11y}
              />
            )}
          </Field>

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

        <div className="mt-6 flex flex-col gap-3 border-t border-[#F1DBE7] pt-5">
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[#E5CFE0] bg-white px-4 text-sm font-semibold text-[#220D28] transition-colors hover:border-[#B02A78] hover:text-[#9A2168] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none"
          >
            Back to sign in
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
