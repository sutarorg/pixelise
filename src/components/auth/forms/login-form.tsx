"use client";

import * as React from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import {
  AuthAlert,
  AuthModeTabs,
  Field,
  SubmitButton,
  authField,
} from "@/components/auth/auth-controls";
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

const ROUTE_ERROR_MESSAGES: Record<string, { title: string; message: string }> = {
  not_connected: {
    title: "Authentication is not connected yet",
    message:
      "The sign-in hand-off could not be completed on this deployment. Nothing was signed in.",
  },
  missing_code: {
    title: "Incomplete sign-in link",
    message:
      "That sign-in link was missing a verification code. Sign in with your email and password below.",
  },
  exchange_failed: {
    title: "Sign-in link expired or already used",
    message:
      "That sign-in link could not be exchanged for a session. Sign in below or request a fresh email link.",
  },
  missing_token: {
    title: "Incomplete confirmation link",
    message:
      "That email confirmation link was missing its verification token. Request a fresh link if needed.",
  },
  invalid_token: {
    title: "This verification link is no longer valid",
    message:
      "Confirmation links expire quickly and can only be used once. Sign in below or request a fresh verification link.",
  },
};

export function LoginForm({
  next,
  authError,
  loggedOut,
  passwordReset,
}: {
  next?: string | null;
  authError?: string | null;
  loggedOut?: boolean;
  passwordReset?: boolean;
}) {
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
      const copy = { ...e };
      delete copy[key];
      return copy;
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
      const destination = resolveRedirect(next ?? result.data.redirectTo);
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

  const routeError = authError ? ROUTE_ERROR_MESSAGES[authError] ?? null : null;

  return (
    <AuthShell mode="login">
      <div>
        <AuthModeTabs active="login" next={next} />

        <div className="mt-6">
          <h1 className="font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28] sm:text-[1.875rem]">
            Sign in to Pixelise
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B4263]">
            Pixelise keeps your session in a secure, httpOnly cookie, so you stay signed in on this
            device until you sign out.
          </p>
        </div>

        <div className="mt-5 space-y-3">
          {loggedOut ? (
            <AuthAlert tone="success" title="Signed out">
              You have been signed out on this device.
            </AuthAlert>
          ) : null}

          {passwordReset ? (
            <AuthAlert tone="success" title="Password updated">
              Your password has been changed. Sign in with your new password below.
            </AuthAlert>
          ) : null}

          {routeError ? (
            <AuthAlert tone="error" title={routeError.title}>
              {routeError.message}{" "}
              {authError === "missing_token" || authError === "invalid_token" ? (
                <Link
                  href="/verify-email"
                  className="font-semibold text-red-950 underline underline-offset-4"
                >
                  Request a new verification link
                </Link>
              ) : null}
            </AuthAlert>
          ) : null}

          {next && next !== "/login" ? (
            <AuthAlert tone="info">
              You asked to continue to <strong>{next}</strong> after signing in.
            </AuthAlert>
          ) : null}

          {status.kind === "email-not-confirmed" ? (
            <AuthAlert tone="error" title="Verify your email to continue">
              This account has not verified its email yet. Open the link we sent, or ask for a new
              one.{" "}
              <Link
                href={status.action ?? "/verify-email"}
                className="font-semibold underline underline-offset-4"
              >
                Verify your email
              </Link>
            </AuthAlert>
          ) : null}

          {status.kind === "error" ? (
            <AuthAlert tone="error" title="Could not sign you in">
              {status.message}
              {status.action ? (
                <>
                  {" "}
                  <Link href={status.action} className="font-semibold underline underline-offset-4">
                    Continue
                  </Link>
                </>
              ) : null}
            </AuthAlert>
          ) : null}
        </div>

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
            leftIcon={<Mail className="size-4" />}
            error={touched.email ? errors.email : undefined}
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
                value={values.email}
                onChange={(e) => set("email", e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                className={cn(authField, "pl-10")}
                {...a11y}
              />
            )}
          </Field>

          <PasswordField
            id={id("password")}
            name="password"
            label="Password"
            value={values.password}
            onChange={(v) => set("password", v)}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            error={touched.password ? errors.password : undefined}
            autoComplete="current-password"
            enterKeyHint="done"
            placeholder="Enter your password"
            compact
            labelRight={
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#9A2168] underline-offset-4 transition-colors hover:text-[#7F1A56] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none"
              >
                Forgot password?
              </Link>
            }
          />

          <SubmitButton submitting={status.kind === "submitting"} submittingLabel="Signing in…">
            Sign in
          </SubmitButton>

          <p className="pt-1 text-center text-sm text-[#5B4263]">
            New to Pixelise?{" "}
            <Link
              href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"}
              className="font-semibold text-[#9A2168] underline underline-offset-4 hover:text-[#7F1A56]"
            >
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
