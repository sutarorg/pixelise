"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert, Field, SubmitButton, authField } from "@/components/auth/auth-controls";
import { PasswordField } from "@/components/auth/password-field";
import { resetPassword } from "@/lib/auth/service";
import { passwordLimits } from "@/lib/auth/password";
import {
  fieldErrorsFrom,
  resetPasswordSchema,
  type ResetPasswordPayload,
} from "@/lib/auth/schemas";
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
  const [values, setValues] = React.useState<ResetPasswordPayload>({
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [status, setStatus] = React.useState<Status>(
    expired ? { kind: "expired" } : { kind: "idle" },
  );
  const [confirmVisible, setConfirmVisible] = React.useState(false);

  const id = (n: string) => `${uid}-${n}`;
  const set = (key: "password" | "confirmPassword", value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const copy = { ...e };
      delete copy[key];
      return copy;
    });
  };

  const confirmErrorFor = (vals: ResetPasswordPayload): string | undefined => {
    if (!vals.confirmPassword) return "Please confirm your new password.";
    if (vals.confirmPassword !== vals.password) return "The passwords do not match.";
    return undefined;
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
    const fe: FieldErrors = parsed.success ? {} : (fieldErrorsFrom(parsed.error) as FieldErrors);
    const confirmErr = confirmErrorFor(values);
    if (confirmErr) fe.confirmPassword = confirmErr;

    if (!parsed.success || confirmErr) {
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
    if (
      (result.error.kind === "validation" || result.error.kind === "weak-password") &&
      result.fieldErrors
    ) {
      setErrors(result.fieldErrors);
      focusFirstError(result.fieldErrors);
    }
    setStatus({ kind: "error", message: result.error.message });
  }

  if (status.kind === "expired") {
    return (
      <AuthShell mode="recovery">
        <div>
          <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28] sm:text-[1.875rem]">
            This link is no longer valid
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B4263]">
            Recovery links expire after a short time, and each one can only be used once. Request a
            fresh link to set a new password.
          </p>
          <div className="mt-6 flex flex-col gap-3 border-t border-[#F1DBE7] pt-5">
            <Link
              href="/forgot-password"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#E8108F] to-[#B02A78] px-6 text-sm font-semibold text-white shadow-[0_10px_28px_-10px_rgba(232,16,143,0.65)] transition-[filter] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none"
            >
              Request a new reset link
            </Link>
            <Link
              href="/login"
              className="text-center text-sm font-semibold text-[#5B4263] underline underline-offset-4 hover:text-[#9A2168]"
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  if (status.kind === "done") {
    return (
      <AuthShell mode="recovery">
        <div>
          <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28] sm:text-[1.875rem]">
            Your password is updated
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B4263]">
            Sign in with your email and new password. If this change was unexpected, contact us
            through the{" "}
            <Link
              href="/contact"
              className="font-semibold text-[#9A2168] underline underline-offset-4"
            >
              contact page
            </Link>
            .
          </p>
          <div className="mt-6 flex flex-col gap-3 border-t border-[#F1DBE7] pt-5">
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#E8108F] to-[#B02A78] px-6 text-sm font-semibold text-white shadow-[0_10px_28px_-10px_rgba(232,16,143,0.65)] transition-[filter] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none"
            >
              Continue to sign in
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  const passwordsMatch =
    Boolean(values.confirmPassword) && values.confirmPassword === values.password;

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
            <ShieldCheck className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28] sm:text-[1.875rem]">
            Set a new password
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B4263]">
            Choose a password you don&apos;t use elsewhere. Length protects the account — no
            symbols or capital letters are required.
          </p>
        </div>

        <div className="mt-5 space-y-3">
          {!token ? (
            <AuthAlert tone="error" title="No recovery session found">
              This page needs the link from your reset email. Open that link to continue — or{" "}
              <Link href="/forgot-password" className="font-semibold underline underline-offset-4">
                request a new reset link
              </Link>
              .
            </AuthAlert>
          ) : null}

          {status.kind === "error" ? (
            <AuthAlert tone="error" title="Could not update the password">
              {status.message}
            </AuthAlert>
          ) : null}
        </div>

        <form
          ref={formRef}
          onSubmit={onSubmit}
          noValidate
          aria-labelledby={id("title")}
          className="mt-5 space-y-4"
        >
          <span id={id("title")} className="sr-only">
            Set a new password
          </span>

          <PasswordField
            id={id("password")}
            name="password"
            label="New password"
            value={values.password}
            onChange={(v) => set("password", v)}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            error={touched.password ? errors.password : undefined}
            autoComplete="new-password"
            enterKeyHint="go"
            placeholder="Minimum 15 characters"
            showChecklist
          />

          <div>
            <Field
              label="Confirm new password"
              htmlFor={id("confirmPassword")}
              required
              leftIcon={<Lock className="size-4" />}
              error={touched.confirmPassword ? errors.confirmPassword : undefined}
              hint={
                !touched.confirmPassword || !errors.confirmPassword
                  ? passwordsMatch
                    ? undefined
                    : "Type your new password again to confirm."
                  : undefined
              }
            >
              {(a11y) => (
                <>
                  <input
                    id={id("confirmPassword")}
                    name="confirmPassword"
                    type={confirmVisible ? "text" : "password"}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    placeholder="Re-enter your new password"
                    maxLength={passwordLimits.max}
                    value={values.confirmPassword ?? ""}
                    onChange={(e) => set("confirmPassword", e.target.value)}
                    onBlur={() => {
                      setTouched((t) => ({ ...t, confirmPassword: true }));
                      const err = confirmErrorFor(values);
                      setErrors((prev) => {
                        const copy = { ...prev };
                        if (err) copy.confirmPassword = err;
                        else delete copy.confirmPassword;
                        return copy;
                      });
                    }}
                    className={cn(authField, "pr-11 pl-10")}
                    {...a11y}
                  />
                  <button
                    type="button"
                    onClick={() => setConfirmVisible((v) => !v)}
                    aria-expanded={confirmVisible}
                    aria-controls={id("confirmPassword")}
                    className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#695070] transition-colors hover:bg-[#FDF7FA] hover:text-[#9A2168] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none"
                  >
                    {confirmVisible ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                    <span className="sr-only">
                      {confirmVisible ? "Hide confirm password" : "Show confirm password"}
                    </span>
                  </button>
                </>
              )}
            </Field>
            {passwordsMatch && !errors.confirmPassword ? (
              <p className="mt-1.5 flex items-center gap-1.5 text-[0.8125rem] font-medium text-emerald-700">
                <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                Passwords match
              </p>
            ) : null}
          </div>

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
