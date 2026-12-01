"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthAlert, CooldownButton, type CooldownHandle, Field, SubmitButton, authField } from "@/components/auth/auth-controls";
import { PasswordField } from "@/components/auth/password-field";
import { resendVerification, signUp } from "@/lib/auth/service";
import { businessTypes, fieldErrorsFrom, signupSchema } from "@/lib/auth/schemas";
import { normaliseEmail } from "@/lib/auth/redirects";
import { cn } from "@/lib/utils";

/** Mutable form state: `termsAccepted` starts false and is validated on submit. */
type FormValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  businessName: string;
  businessType: string;
  termsAccepted: boolean;
};

type FieldErrors = Partial<Record<string, string>>;

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; maskedEmail: string }
  | { kind: "error"; message: string; action?: string }
  | { kind: "email-exists" };

const FIELDS: (keyof FormValues)[] = [
  "fullName",
  "email",
  "password",
  "confirmPassword",
  "businessName",
  "businessType",
  "termsAccepted",
];

export function SignupForm({ pack }: { pack?: string | null }) {
  const uid = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);
  const cooldownRef = React.useRef<CooldownHandle>(null);

  const [values, setValues] = React.useState<FormValues>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    businessName: "",
    businessType: "",
    termsAccepted: false,
  });
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [status, setStatus] = React.useState<Status>({ kind: "idle" });
  const [cooldown, setCooldown] = React.useState(60);
  const [cooldownMessage, setCooldownMessage] = React.useState<string | null>(null);
  const [cooldownKey, setCooldownKey] = React.useState(0);

  const id = (n: string) => `${uid}-${n}`;
  const set = (key: keyof FormValues, value: string | boolean) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  /** Validate one field; used on blur and before submit. */
  const validateField = (key: keyof FormValues) => {
    const result = signupSchema.safeParse(values);
    if (!result.success) {
      const fe = fieldErrorsFrom(result.error);
      setErrors((e) => ({ ...e, [key]: fe[key as string] }));
      return fe[key as string];
    }
    setErrors((e) => {
      const next = { ...e };
      delete next[key];
      return next;
    });
    return undefined;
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
    setTouched(FIELDS.reduce((acc, k) => ({ ...acc, [k]: true }), {} as Record<string, boolean>));

    const parsed = signupSchema.safeParse(values);
    if (!parsed.success) {
      const fe = fieldErrorsFrom(parsed.error);
      setErrors(fe);
      setStatus({ kind: "idle" });
      focusFirstError(fe);
      return;
    }

    setErrors({});
    setStatus({ kind: "submitting" });

    const result = await signUp(parsed.data);
    if (result.ok) {
      setStatus({ kind: "success", maskedEmail: result.data.maskedEmail });
      formRef.current?.reset();
      return;
    }

    const error = result.error;
    if (error.kind === "email-exists") {
      setStatus({ kind: "email-exists" });
      setErrors({ email: error.message });
      focusFirstError({ email: error.message });
      return;
    }
    if ((error.kind === "weak-password" || error.kind === "validation") && result.fieldErrors) {
      setErrors(result.fieldErrors);
      focusFirstError(result.fieldErrors);
    }
    if (error.retryAfterSeconds) {
      setCooldown(error.retryAfterSeconds);
      setCooldownKey((k) => k + 1);
    }
    setStatus({ kind: "error", message: error.message, action: error.action });
  }

  async function resend() {
    const email = normaliseEmail(values.email);
    if (!email) {
      setCooldownMessage("Enter your email address first, then request a new link.");
      return;
    }
    setCooldownMessage(null);
    const result = await resendVerification({ email });
    if (result.ok) {
      setCooldown(60);
      setCooldownKey((k) => k + 1);
      setCooldownMessage("A new verification link is on its way. Check the inbox and spam folder.");
    } else {
      setCooldown(result.error.retryAfterSeconds ?? 60);
      setCooldownKey((k) => k + 1);
      setCooldownMessage(result.error.message);
    }
  }

  if (status.kind === "success") {
    return (
      <AuthShell>
        <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
          <span className="flex size-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold">Check your inbox</h1>
          <p className="mt-2 text-sm leading-relaxed text-px-ink/70">
            We sent a verification link to <strong>{status.maskedEmail}</strong>. Open it to finish
            creating your Pixelise account. The link expires, so use it soon.
          </p>
          <div className="mt-5 rounded-lg border border-px-blush-200 bg-px-blush/60 p-3 text-sm text-px-ink/80">
            <p className="font-medium">Didn&apos;t get it?</p>
            <p className="mt-1 text-px-ink/70">
              You can ask for a new link below. For your security we send the same message whether or
              not the address is registered.
            </p>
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
          <div className="mt-6 flex flex-col gap-3 border-t border-px-blush-200 pt-5">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-px-blush-200 bg-white px-4 text-sm font-medium text-px-ink transition-colors hover:border-px-magenta hover:text-px-magenta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta motion-reduce:transition-none"
            >
              Back to login
            </Link>
            {pack ? (
              <Link
                href={`/dashboard?pack=${encodeURIComponent(pack)}`}
                className="text-center text-sm font-medium text-px-ink/60 underline underline-offset-4"
              >
                Continue to the dashboard
              </Link>
            ) : null}
          </div>
        </div>
      </AuthShell>
    );
  }

  const invalid = (k: keyof FormValues) => Boolean(errors[k]);

  return (
    <AuthShell>
      <div className="rounded-2xl border border-px-blush-200 bg-white p-7 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] sm:p-8">
        <h1 className="font-display text-2xl font-semibold">Create your account</h1>
        <p className="mt-1.5 text-sm text-px-ink/65">
          One credit buys one finished ad. No subscription, no expiry on your credits.
        </p>

        {status.kind === "email-exists" ? (
          <div className="mt-5">
            <AuthAlert tone="error" title="An account may already exist for that email">
              If you&apos;ve signed up before, use the link below to sign in instead — no new account is
              created.
            </AuthAlert>
          </div>
        ) : null}

        {status.kind === "error" ? (
          <div className="mt-5">
            <AuthAlert tone="error" title="Could not create the account">
              {status.message}
              {status.action ? (
                <>
                  {" "}
                  <Link href={status.action} className="font-medium underline underline-offset-4">
                    Verify your email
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
            Sign up for Pixelise
          </span>

          <Field
            label="Full name"
            htmlFor={id("fullName")}
            required
            error={touched.fullName ? errors.fullName : undefined}
            hint="Use your real name so we can attribute your account and receipts."
          >
            {(a11y) => (
              <input
                id={id("fullName")}
                name="fullName"
                type="text"
                autoComplete="name"
                maxLength={80}
                value={values.fullName}
                onChange={(e) => set("fullName", e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, fullName: true }))}
                className={cn(authField, "w-full")}
                {...a11y}
              />
            )}
          </Field>

          <Field
            label="Email address"
            htmlFor={id("email")}
            required
            error={touched.email ? errors.email : undefined}
            hint="We use this for your account, receipts and sign-in. We never share it."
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
                onBlur={() => {
                  setTouched((t) => ({ ...t, email: true }));
                  validateField("email");
                }}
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
            autoComplete="new-password"
            enterKeyHint="go"
          />

          <Field
            label="Confirm password"
            htmlFor={id("confirmPassword")}
            required
            error={touched.confirmPassword ? errors.confirmPassword : undefined}
            hint="Type it again so a typo doesn&apos;t lock you out later."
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

          <fieldset className="space-y-4 border-0 p-0">
            <legend className="sr-only">About your business (optional)</legend>
            <Field
              label="Business name"
              htmlFor={id("businessName")}
              optional
              error={touched.businessType ? errors.businessType : undefined}
            >
              {(a11y) => (
                <input
                  id={id("businessName")}
                  name="businessName"
                  type="text"
                  autoComplete="organization"
                  maxLength={100}
                  value={values.businessName}
                  onChange={(e) => set("businessName", e.target.value)}
                  className={cn(authField, "w-full")}
                  {...a11y}
                />
              )}
            </Field>
            <Field label="Business type" htmlFor={id("businessType")} optional>
              {(a11y) => (
                <select
                  id={id("businessType")}
                  name="businessType"
                  value={values.businessType}
                  onChange={(e) => set("businessType", e.target.value)}
                  className={cn(authField, "w-full appearance-none pr-10")}
                  {...a11y}
                >
                  <option value="">Choose a type</option>
                  {businessTypes.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </fieldset>

          <div>
            <div className="flex items-start gap-3">
              <input
                id={id("terms")}
                name="termsAccepted"
                type="checkbox"
                checked={values.termsAccepted}
                onChange={(e) => set("termsAccepted", e.target.checked)}
                onBlur={() => setTouched((t) => ({ ...t, termsAccepted: true }))}
                aria-invalid={invalid("termsAccepted") ? true : undefined}
                aria-describedby={id("terms-error")}
                className="mt-0.5 size-4.5 shrink-0 accent-px-magenta"
              />
              <label htmlFor={id("terms")} className="text-sm leading-relaxed text-px-ink/80">
                I agree to the{" "}
                <Link href="/terms" className="font-medium text-px-magenta underline underline-offset-4">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-medium text-px-magenta underline underline-offset-4">
                  Privacy Policy
                </Link>
                , and I understand that the creators on Pixelise are{" "}
                <strong className="font-medium text-px-ink">AI-generated and fictional</strong>, and the
                media shown is synthetic. *
              </label>
            </div>
            {touched.termsAccepted && errors.termsAccepted ? (
              <p id={id("terms-error")} className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] font-medium text-red-700">
                <AlertCircle className="mt-0.25 size-3.5 shrink-0" aria-hidden="true" />
                {errors.termsAccepted}
              </p>
            ) : null}
          </div>

          <SubmitButton
            submitting={status.kind === "submitting"}
            submittingLabel="Creating your account…"
          >
            Create account
          </SubmitButton>

          <p className="text-center text-sm text-px-ink/65">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-px-magenta underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
