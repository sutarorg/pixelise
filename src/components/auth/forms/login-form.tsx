"use client";

import * as React from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert, Field, SubmitButton, authField } from "@/components/auth/auth-controls";
import { PasswordField } from "@/components/auth/password-field";
import { signIn } from "@/lib/auth/service";
import { fieldErrorsFrom, loginSchema, type LoginPayload } from "@/lib/auth/schemas";
import { resolveRedirect } from "@/lib/auth/redirects";
import { cn } from "@/lib/utils";

type FieldErrors = Partial<Record<keyof LoginPayload, string>>;

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "error"; message: string; action?: string }
  | { kind: "email-not-confirmed"; message: string; action?: string };

const FIELDS: (keyof LoginPayload)[] = ["email", "password"];

export function LoginForm({ next }: { next?: string | null }) {
  const uid = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [values, setValues] = React.useState<LoginPayload>({ email: "", password: "" });
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [status, setStatus] = React.useState<Status>({ kind: "idle" });

  const id = (n: string) => `${uid}-${n}`;
  const set = (key: keyof LoginPayload, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  const focusFirstError = (fe: FieldErrors) => {
    const first = FIELDS.find((k) => fe[k]);
    if (first) {
      requestAnimationFrame(() => {
        formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      });
    }
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched({ email: true, password: true });

    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      const fe = fieldErrorsFrom(parsed.error);
      setErrors(fe);
      setStatus({ kind: "idle" });
      focusFirstError(fe);
      return;
    }

    setErrors({});
    setStatus({ kind: "submitting" });

    const result = await signIn(parsed.data);
    if (result.ok) {
      // The service returns a validated internal path; the client does not
      // compute the destination from anything the user typed.
      const destination = resolveRedirect(result.data.redirectTo);
      window.location.assign(destination);
      return;
    }

    const error = result.error;
    if ((error.kind === "validation" || error.kind === "invalid-credentials") && result.fieldErrors) {
      setErrors(result.fieldErrors);
      focusFirstError(result.fieldErrors);
    }
    if (error.kind === "email-not-confirmed") {
      setStatus({ kind: "email-not-confirmed", message: error.message, action: error.action });
      return;
    }
    setStatus({ kind: "error", message: error.message, action: error.action });
  }

  const notice = next && next !== "/login" ? (
    <div className="mt-5">
      <AuthAlert tone="info">
        You asked to continue to <strong>{next}</strong> after signing in.
      </AuthAlert>
    </div>
  ) : null;

  return (
    <AuthShell>
      <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
        <h1 className="font-display text-2xl font-semibold">Sign in to Pixelise</h1>
        <p className="mt-1.5 text-sm text-px-ink/65">
          Pixelise keeps your session in a secure, httpOnly cookie, so you stay signed in on this
          device until you sign out.
        </p>

        {notice}

        {status.kind === "email-not-confirmed" ? (
          <div className="mt-5">
            <AuthAlert tone="error" title="Verify your email to continue">
              This account has not verified its email yet. Open the link we sent, or ask for a new one.{" "}
              <Link href={status.action ?? "/verify-email"} className="font-medium underline underline-offset-4">
                Verify your email
              </Link>
            </AuthAlert>
          </div>
        ) : null}

        {status.kind === "error" ? (
          <div className="mt-5">
            <AuthAlert tone="error" title="Could not sign you in">
              {status.message}
              {status.action ? (
                <>
                  {" "}
                  <Link href={status.action} className="font-medium underline underline-offset-4">
                    Continue
                  </Link>
                </>
              ) : null}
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
            Sign in to Pixelise
          </span>

          <Field
            label="Email address"
            htmlFor={id("email")}
            required
            error={touched.email ? errors.email : undefined}
          >
            {(a11y) => (
              <input
                id={id("email")}
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                maxLength={254}
                value={values.email}
                onChange={(e) => set("email", e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                className={cn(authField, "w-full")}
                {...a11y}
              />
            )}
          </Field>

          <PasswordField
            id={id("password")}
            label="Password"
            value={values.password}
            onChange={(v) => set("password", v)}
            error={touched.password ? errors.password : undefined}
            autoComplete="current-password"
            enterKeyHint="done"
            compact
          />

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-px-ink/65 underline underline-offset-4 transition-colors hover:text-px-magenta motion-reduce:transition-none"
            >
              Forgot your password?
            </Link>
          </div>

          <SubmitButton
            submitting={status.kind === "submitting"}
            submittingLabel="Signing in…"
          >
            Sign in
          </SubmitButton>

          <p className="text-center text-sm text-px-ink/65">
            New to Pixelise?{" "}
            <Link href="/signup" className="font-medium text-px-magenta underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
