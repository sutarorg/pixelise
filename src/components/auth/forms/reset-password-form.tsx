"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert, Field, SubmitButton, authField } from "@/components/auth/auth-controls";
import { PasswordField } from "@/components/auth/password-field";
import { resetPassword } from "@/lib/auth/service";
import { fieldErrorsFrom, resetPasswordSchema, type ResetPasswordPayload } from "@/lib/auth/schemas";
import { cn } from "@/lib/utils";

type FieldErrors = Partial<Record<keyof ResetPasswordPayload, string>>;

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "done" }
  | { kind: "error"; message: string }
  | { kind: "expired" };

export function ResetPasswordForm({
  token,
  expired,
}: {
  /** Recovery token from the email link (`token_hash`). */
  token?: string | null;
  /** Set when the link was already used or has expired. */
  expired?: boolean;
}) {
  const uid = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [values, setValues] = React.useState<ResetPasswordPayload>({ password: "", confirmPassword: "" });
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [status, setStatus] = React.useState<Status>(
    expired ? { kind: "expired" } : { kind: "idle" },
  );

  const id = (n: string) => `${uid}-${n}`;
  const set = (key: "password" | "confirmPassword", value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  const focusFirstError = (fe: FieldErrors) => {
    const first = (["password", "confirmPassword"] as const).find((k) => fe[k]);
    if (first) {
      requestAnimationFrame(() => {
        formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      });
    }
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched({ password: true, confirmPassword: true });

    const parsed = resetPasswordSchema.safeParse(values);
    if (!parsed.success) {
      const fe = fieldErrorsFrom(parsed.error);
      setErrors(fe);
      setStatus({ kind: "idle" });
      focusFirstError(fe);
      return;
    }

    setErrors({});
    setStatus({ kind: "submitting" });
    const result = await resetPassword({ ...parsed.data, ...(token ? { token } : {}) });
    if (result.ok) {
      setStatus({ kind: "done" });
      formRef.current?.reset();
      return;
    }
    if (result.error.kind === "link-expired" || result.error.code === "invalid_or_expired") {
      setStatus({ kind: "expired" });
      return;
    }
    if ((result.error.kind === "validation" || result.error.kind === "weak-password") && result.fieldErrors) {
      setErrors(result.fieldErrors);
      focusFirstError(result.fieldErrors);
    }
    setStatus({ kind: "error", message: result.error.message });
  }

  const expiredView = (
    <AuthShell variant="ads">
      <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertTriangle className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold">This link is no longer valid</h1>
        <p className="mt-2 text-sm leading-relaxed text-px-ink/70">
          Recovery links expire after a short time, and each one can only be used once. Request a fresh
          link to set a new password.
        </p>
        <div className="mt-6 flex flex-col gap-3 border-t border-px-blush-200 pt-5">
          <Link
            href="/forgot-password"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-px-pink px-6 text-sm font-semibold text-white shadow-[0_6px_24px_-8px_rgb(255_37_164/0.7)] transition-colors hover:bg-px-pink-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta motion-reduce:transition-none"
          >
            Request a new reset link
          </Link>
          <Link
            href="/login"
            className="text-center text-sm font-medium text-px-ink/60 underline underline-offset-4"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  );

  if (status.kind === "expired") return expiredView;

  if (status.kind === "done") {
    return (
      <AuthShell variant="ads">
        <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
          <h1 className="font-display text-2xl font-semibold">Your password is updated</h1>
          <p className="mt-2 text-sm leading-relaxed text-px-ink/70">
            Sign in with your email and the new password. If the change was unexpected, contact us
            through the contact page.
          </p>
          <div className="mt-6 flex flex-col gap-3 border-t border-px-blush-200 pt-5">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-px-pink px-6 text-sm font-semibold text-white shadow-[0_6px_24px_-8px_rgb(255_37_164/0.7)] transition-colors hover:bg-px-pink-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta motion-reduce:transition-none"
            >
              Continue to sign in
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell variant="ads">
      <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
        <h1 className="font-display text-2xl font-semibold">Set a new password</h1>
        <p className="mt-1.5 text-sm text-px-ink/65">
          Choose a password you don&apos;t use elsewhere. Length is what protects the account — no
          symbols or capital letters are required.
        </p>

        {!token ? (
          <div className="mt-5">
            <AuthAlert tone="error" title="No recovery session found">
              This page needs the link from your reset email. Open that link to continue — you can
              request a new one below.
            </AuthAlert>
          </div>
        ) : null}

        {status.kind === "error" ? (
          <div className="mt-5">
            <AuthAlert tone="error" title="Could not update the password">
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
            Set a new password
          </span>

          <PasswordField
            id={id("password")}
            label="New password"
            value={values.password}
            onChange={(v) => set("password", v)}
            error={touched.password ? errors.password : undefined}
            autoComplete="new-password"
            enterKeyHint="go"
          />

          <Field
            label="Confirm new password"
            htmlFor={id("confirmPassword")}
            required
            error={touched.confirmPassword ? errors.confirmPassword : undefined}
            hint="Type it again to confirm."
          >
            {(a11y) => (
              <input
                id={id("confirmPassword")}
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                enterKeyHint="done"
                maxLength={128}
                value={values.confirmPassword}
                onChange={(e) => set("confirmPassword", e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, confirmPassword: true }))}
                className={cn(authField, "w-full")}
                {...a11y}
              />
            )}
          </Field>

          <SubmitButton
            submitting={status.kind === "submitting"}
            submittingLabel="Updating password…"
          >
            Update password
          </SubmitButton>
        </form>
      </div>
    </AuthShell>
  );
}
