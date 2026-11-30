"use client";

import * as React from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert, Field, SubmitButton, authField } from "@/components/auth/auth-controls";
import { forgotPassword } from "@/lib/auth/service";
import { fieldErrorsFrom, forgotPasswordSchema, type ForgotPasswordPayload } from "@/lib/auth/schemas";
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
      // The service never reveals whether the account exists.
      setStatus({ kind: "sent" });
      formRef.current?.reset();
      return;
    }
    if (result.fieldErrors) setErrors(result.fieldErrors);
    setStatus({ kind: "error", message: result.error.message });
  }

  if (status.kind === "sent") {
    return (
      <AuthShell variant="ads">
        <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
          <h1 className="font-display text-2xl font-semibold">Check your inbox</h1>
          <p className="mt-2 text-sm leading-relaxed text-px-ink/70">
            If an account exists for that email address, we have sent a link to reset its password. The
            link expires, so use it soon.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-px-ink/65">
            We send the same message whether or not the address is registered, so we can&apos;t confirm
            which email we used. If nothing arrives within a few minutes, check the spam or promotions
            folder.
          </p>
          <div className="mt-6 flex flex-col gap-3 border-t border-px-blush-200 pt-5">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-px-blush-200 bg-white px-4 text-sm font-medium text-px-ink transition-colors hover:border-px-magenta hover:text-px-magenta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta motion-reduce:transition-none"
            >
              Back to login
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell variant="ads">
      <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
        <h1 className="font-display text-2xl font-semibold">Reset your password</h1>
        <p className="mt-1.5 text-sm text-px-ink/65">
          Enter the email address you signed up with. If the account exists, we&apos;ll send a link to
          set a new password.
        </p>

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
                maxLength={254}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => {
                    if (!prev.email) return prev;
                    const next = { ...prev };
                    delete next.email;
                    return next;
                  });
                }}
                onBlur={() => setTouched(true)}
                className={cn(authField, "w-full")}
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

          <p className="text-center text-sm text-px-ink/65">
            Remembered it?{" "}
            <Link href="/login" className="font-medium text-px-magenta underline underline-offset-4">
              Back to sign in
            </Link>
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
