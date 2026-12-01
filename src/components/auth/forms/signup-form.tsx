"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import {
  AuthAlert,
  AuthModeTabs,
  CooldownButton,
  type CooldownHandle,
  Field,
  SubmitButton,
  authField,
} from "@/components/auth/auth-controls";
import { PasswordField } from "@/components/auth/password-field";
import { formatPrice, getPackage, type CreditPackage } from "@/config/packages";
import { resendVerification, signUp } from "@/lib/auth/service";
import { passwordLimits } from "@/lib/auth/password";
import { businessTypes, fieldErrorsFrom, signupSchema } from "@/lib/auth/schemas";
import { normaliseEmail } from "@/lib/auth/redirects";
import { cn } from "@/lib/utils";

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

const VALUE_BADGES = [
  "One-time credits",
  "No subscription",
  "15s 9:16 video",
] as const;

export function SignupForm({
  pack,
  next,
}: {
  pack?: string | null;
  next?: string | null;
}) {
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
  const [confirmVisible, setConfirmVisible] = React.useState(false);

  const selectedPack = pack ? getPackage(pack as CreditPackage["id"]) : undefined;

  const id = (n: string) => `${uid}-${n}`;
  const set = (key: keyof FormValues, value: string | boolean) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const copy = { ...e };
      delete copy[key];
      return copy;
    });
  };

  const confirmErrorFor = (vals: FormValues): string | undefined => {
    if (!vals.confirmPassword) return "Please confirm your password.";
    if (vals.confirmPassword !== vals.password) return "The passwords do not match.";
    return undefined;
  };

  const validateField = (key: keyof FormValues) => {
    if (key === "confirmPassword") {
      const err = confirmErrorFor(values);
      setErrors((e) => {
        const copy = { ...e };
        if (err) copy.confirmPassword = err;
        else delete copy.confirmPassword;
        return copy;
      });
      return err;
    }

    const result = signupSchema.safeParse(values);
    if (!result.success) {
      const fe = fieldErrorsFrom(result.error);
      setErrors((e) => ({ ...e, [key]: fe[key as string] }));
      return fe[key as string];
    }
    setErrors((e) => {
      const copy = { ...e };
      delete copy[key];
      return copy;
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
    setTouched(
      FIELDS.reduce((acc, k) => ({ ...acc, [k]: true }), {} as Record<string, boolean>),
    );

    const parsed = signupSchema.safeParse(values);
    const fe: FieldErrors = parsed.success ? {} : fieldErrorsFrom(parsed.error);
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
      <AuthShell mode="verify">
        <div>
          <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28]">
            Check your inbox
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B4263]">
            We sent a verification link to <strong className="text-[#220D28]">{status.maskedEmail}</strong>.
            Open it to finish creating your Pixelise account. The link expires quickly, so use it
            soon.
          </p>

          <div className="mt-5 rounded-xl border border-[#F1DBE7] bg-[#FDF7FA] p-4 text-sm text-[#3A1840]">
            <p className="font-semibold text-[#220D28]">Didn&apos;t receive the email?</p>
            <p className="mt-1 text-[#5B4263]">
              Check your spam or promotions folder, or request a fresh verification link below. For
              security, we show the same message regardless of whether an email is registered.
            </p>
          </div>

          <div className="mt-5">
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

          <div className="mt-6 flex flex-col gap-3 border-t border-[#F1DBE7] pt-5">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-[#E5CFE0] bg-white px-4 text-sm font-semibold text-[#220D28] transition-colors hover:border-[#B02A78] hover:text-[#9A2168] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none"
            >
              Back to sign in
            </Link>
            {pack ? (
              <Link
                href={`/dashboard?pack=${encodeURIComponent(pack)}`}
                className="text-center text-sm font-semibold text-[#9A2168] underline underline-offset-4 hover:text-[#7F1A56]"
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
  const passwordsMatch =
    values.confirmPassword.length > 0 && values.confirmPassword === values.password;

  return (
    <AuthShell mode="signup" wide>
      <div>
        <AuthModeTabs active="signup" next={next} />

        <div className="mt-6">
          <h1 className="font-display text-[1.75rem] leading-tight font-bold tracking-[-0.025em] text-[#220D28] sm:text-[1.875rem]">
            Create your account
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5B4263]">
            One credit buys one finished 15-second ad. One-time INR packs — no subscription.
          </p>

          <ul className="mt-3.5 flex flex-wrap gap-2" aria-label="Account highlights">
            {VALUE_BADGES.map((item) => (
              <li
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F1DBE7] bg-[#FDF7FA] px-2.5 py-1 text-xs font-medium text-[#5B4263]"
              >
                <span className="size-1.5 rounded-full bg-[#FF25A4]" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {selectedPack ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#E7C6D9] bg-[#FDF7FA] px-3.5 py-2.5 text-sm">
            <div className="flex items-center gap-2 text-[#220D28]">
              <Sparkles className="size-4 shrink-0 text-[#B02A78]" aria-hidden="true" />
              <span>
                Selected pack: <strong>{selectedPack.name}</strong> ({selectedPack.credits} credits)
              </span>
            </div>
            <span className="font-display font-bold text-[#9A2168] tabular-nums">
              {formatPrice(selectedPack.pricePaise)}
            </span>
          </div>
        ) : null}

        <div className="mt-4 space-y-3">
          {status.kind === "email-exists" ? (
            <AuthAlert tone="error" title="An account may already exist for that email">
              If you&apos;ve signed up before, use sign in instead — no duplicate account was created.
            </AuthAlert>
          ) : null}

          {status.kind === "error" ? (
            <AuthAlert tone="error" title="Could not create the account">
              {status.message}
              {status.action ? (
                <>
                  {" "}
                  <Link href={status.action} className="font-semibold underline underline-offset-4">
                    Verify your email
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
          className="mt-5 space-y-4"
        >
          <span id={id("title")} className="sr-only">
            Sign up for Pixelise
          </span>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Full name"
              htmlFor={id("fullName")}
              required
              leftIcon={<User className="size-4" />}
              error={touched.fullName ? errors.fullName : undefined}
            >
              {(a11y) => (
                <input
                  id={id("fullName")}
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Aarav Mehta"
                  maxLength={80}
                  value={values.fullName}
                  onChange={(e) => set("fullName", e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, fullName: true }))}
                  className={cn(authField, "pl-10")}
                  {...a11y}
                />
              )}
            </Field>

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
                  onBlur={() => {
                    setTouched((t) => ({ ...t, email: true }));
                    validateField("email");
                  }}
                  className={cn(authField, "pl-10")}
                  {...a11y}
                />
              )}
            </Field>
          </div>

          <PasswordField
            id={id("password")}
            name="password"
            label="Password"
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
              label="Confirm password"
              htmlFor={id("confirmPassword")}
              required
              leftIcon={<Lock className="size-4" />}
              error={touched.confirmPassword ? errors.confirmPassword : undefined}
              hint={
                !touched.confirmPassword || !errors.confirmPassword
                  ? passwordsMatch
                    ? undefined
                    : "Re-enter your password to catch typos."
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
                    placeholder="Re-enter your password"
                    maxLength={passwordLimits.max}
                    value={values.confirmPassword}
                    onChange={(e) => set("confirmPassword", e.target.value)}
                    onBlur={() => {
                      setTouched((t) => ({ ...t, confirmPassword: true }));
                      validateField("confirmPassword");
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

          <fieldset className="rounded-xl border border-[#F1DBE7] bg-[#FDF7FA]/60 p-3.5">
            <legend className="px-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#5B4263]">
              Business details (optional)
            </legend>
            <div className="mt-2 grid gap-3.5 sm:grid-cols-2">
              <Field
                label="Business name"
                htmlFor={id("businessName")}
                leftIcon={<Building2 className="size-4" />}
                error={touched.businessName ? errors.businessName : undefined}
              >
                {(a11y) => (
                  <input
                    id={id("businessName")}
                    name="businessName"
                    type="text"
                    autoComplete="organization"
                    placeholder="Your brand or studio"
                    maxLength={100}
                    value={values.businessName}
                    onChange={(e) => set("businessName", e.target.value)}
                    className={cn(authField, "pl-10")}
                    {...a11y}
                  />
                )}
              </Field>
              <Field label="Business type" htmlFor={id("businessType")}>
                {(a11y) => (
                  <div className="relative">
                    <select
                      id={id("businessType")}
                      name="businessType"
                      value={values.businessType}
                      onChange={(e) => set("businessType", e.target.value)}
                      className={cn(authField, "appearance-none pr-10")}
                      {...a11y}
                    >
                      <option value="">Choose a type</option>
                      {businessTypes.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[#695070]"
                      aria-hidden="true"
                    />
                  </div>
                )}
              </Field>
            </div>
          </fieldset>

          <div>
            <div className="flex items-start gap-3 rounded-xl border border-[#F1DBE7] bg-white p-3.5">
              <input
                id={id("terms")}
                name="termsAccepted"
                type="checkbox"
                checked={values.termsAccepted}
                onChange={(e) => set("termsAccepted", e.target.checked)}
                onBlur={() => setTouched((t) => ({ ...t, termsAccepted: true }))}
                aria-invalid={invalid("termsAccepted") ? true : undefined}
                aria-describedby={touched.termsAccepted && errors.termsAccepted ? id("terms-error") : undefined}
                className="mt-0.5 size-4.5 shrink-0 cursor-pointer rounded accent-[#B02A78]"
              />
              <label
                htmlFor={id("terms")}
                className="cursor-pointer text-[0.8125rem] leading-relaxed text-[#3A1840]"
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-[#9A2168] underline underline-offset-4 hover:text-[#7F1A56]"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-[#9A2168] underline underline-offset-4 hover:text-[#7F1A56]"
                >
                  Privacy Policy
                </Link>
                , and understand that Pixelise creators are{" "}
                <strong className="font-semibold text-[#220D28]">AI-generated and fictional</strong>,
                and the media shown is synthetic.{" "}
                <span className="text-[#D81286]" aria-hidden="true">
                  *
                </span>
              </label>
            </div>
            {touched.termsAccepted && errors.termsAccepted ? (
              <p
                id={id("terms-error")}
                className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] font-medium text-red-700"
              >
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.termsAccepted}</span>
              </p>
            ) : null}
          </div>

          <SubmitButton
            submitting={status.kind === "submitting"}
            submittingLabel="Creating your account…"
          >
            Create account
          </SubmitButton>

          <p className="pt-1 text-center text-sm text-[#5B4263]">
            Already have an account?{" "}
            <Link
              href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
              className="font-semibold text-[#9A2168] underline underline-offset-4 hover:text-[#7F1A56]"
            >
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
