"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Mail, MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert, Field, SubmitButton, authField } from "@/components/auth/auth-controls";
import { forgotPassword } from "@/lib/auth/service";
import {
  fieldErrorsFrom,
  forgotPasswordSchema,
  type ForgotPasswordPayload,
} from "@/lib/auth/schemas";
import { cn } from "@/lib/utils";

type FieldErrors = Partial<Record<keyof ForgotPasswordPayload, string>>;

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

export function ForgotPasswordForm() {
  const uid = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [email, setEmail] = React.useState("");
  const [touched, setTouched] = React.useState(false);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [status, setStatus] = React.useState<Status>({ kind: "idle" });

  const id = (n: string) => `${uid}-${n}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      const fe = fieldErrorsFrom(parsed.error);
      setErrors(fe);
      setStatus({ kind: "idle" });
      requestAnimationFrame(() => {
        formRef.current?.querySelector<HTMLElement>('[name="email"]')?.focus();
      });
      return;
    }

    setErrors({});
    setStatus({ kind: "submitting" });
    const result = await forgotPassword(parsed.data);
    if (result.ok) {
      setStatus({ kind: "sent" });
      formRef.current?.reset();
      return;
    }
    if (result.fieldErrors) setErrors(result.fieldErrors);
    setStatus({ kind: "error", message: result.error.message });
  }

  if (status.kind === "sent") {
    return (
      <AuthShell mode="recovery">
        <div>
          <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
            <MailCheck className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28] sm:text-[1.875rem]">
            Check your inbox
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B4263]">
            If an account exists for that email address, we have sent a link to reset its password.
            The link expires quickly, so use it soon.
          </p>
          <div className="mt-5 rounded-xl border border-[#F1DBE7] bg-[#FDF7FA] p-4 text-sm text-[#5B4263]">
            We send the same response whether or not the address is registered, so we can&apos;t
            confirm which inbox we used. If nothing arrives in a few minutes, check spam or
            promotions.
          </div>
          <div className="mt-6 flex flex-col gap-3 border-t border-[#F1DBE7] pt-5">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-[#E5CFE0] bg-white px-4 text-sm font-semibold text-[#220D28] transition-colors hover:border-[#B02A78] hover:text-[#9A2168] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none"
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell mode="recovery">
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
            <KeyRound className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28] sm:text-[1.875rem]">
            Reset your password
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B4263]">
            Enter the email address you signed up with. If an account exists, we&apos;ll send a
            single-use link to set a new password.
          </p>
        </div>

        {status.kind === "error" ? (
          <div className="mt-5">
            <AuthAlert tone="error" title="Could not send the reset link">
              {status.message}
            </AuthAlert>
          </div>
        ) : null}

        <form
          ref={formRef}
          onSubmit={onSubmit}
          noValidate
          aria-labelledby={id("title")}
          className="mt-6 space-y-5"
        >
          <span id={id("title")} className="sr-only">
            Request a password reset link
          </span>

          <Field
            label="Email address"
            htmlFor={id("email")}
            required
            leftIcon={<Mail className="size-4" />}
            error={touched ? errors.email : undefined}
            hint="We only use this to send the reset link for your account."
          >
            {(a11y) => (
              <input
                id={id("email")}
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                placeholder="you@brand.in"
                maxLength={254}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => {
                    if (!prev.email) return prev;
                    const copy = { ...prev };
                    delete copy.email;
                    return copy;
                  });
                }}
                onBlur={() => setTouched(true)}
                className={cn(authField, "pl-10")}
                {...a11y}
              />
            )}
          </Field>

          <SubmitButton
            submitting={status.kind === "submitting"}
            submittingLabel="Sending reset link…"
          >
            Send reset link
          </SubmitButton>

          <p className="pt-1 text-center text-sm text-[#5B4263]">
            Remembered your password?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#9A2168] underline underline-offset-4 hover:text-[#7F1A56]"
            >
              Back to sign in
            </Link>
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
