"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Info, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared accessible controls for all Pixelise auth surfaces.
 *
 * Every validation & server message is rendered as real inline text in the
 * DOM, bound via `aria-describedby` / `aria-invalid`, and announced through
 * `role="alert"` or `role="status"`.
 */

export const authField =
  "h-11 w-full rounded-xl border border-[#E5CFE0] bg-white px-3.5 text-[0.9375rem] text-[#220D28] placeholder:text-[#7A6182] outline-none transition-[border-color,box-shadow] focus:border-[#B02A78] focus:ring-4 focus:ring-[#FF25A4]/15 aria-invalid:border-red-600 aria-invalid:ring-4 aria-invalid:ring-red-600/15";

export type FieldA11y = {
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

/** Labelled form field with optional leading icon, label action link, hint and error wiring. */
export function Field({
  label,
  htmlFor,
  error,
  hint,
  hintId,
  required,
  optional,
  leftIcon,
  labelRight,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  hintId?: string;
  required?: boolean;
  optional?: boolean;
  leftIcon?: React.ReactNode;
  labelRight?: React.ReactNode;
  children: (a11y: FieldA11y) => React.ReactNode;
  className?: string;
}) {
  const describedBy = [
    error ? `${htmlFor}-error` : null,
    hint ? hintId ?? `${htmlFor}-hint` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="block text-sm font-medium text-[#220D28]"
        >
          {label}
          {required ? (
            <span className="ml-1 text-[#D81286]" aria-hidden="true">
              *
            </span>
          ) : optional ? (
            <span className="ml-1.5 text-xs font-normal text-[#695070]">
              (optional)
            </span>
          ) : null}
        </label>
        {labelRight}
      </div>

      <div className="relative mt-1.5">
        {leftIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 flex -translate-y-1/2 items-center text-[#7A6182]"
          >
            {leftIcon}
          </span>
        ) : null}
        {children({
          "aria-invalid": error ? true : undefined,
          "aria-describedby": describedBy || undefined,
        })}
      </div>

      {error ? (
        <p
          id={`${htmlFor}-error`}
          className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] font-medium text-red-700"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p
          id={hintId ?? `${htmlFor}-hint`}
          className="mt-1.5 text-[0.8125rem] leading-snug text-[#695070]"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Segmented navigation switch between Sign in and Create account. */
export function AuthModeTabs({
  active,
  next,
}: {
  active: "login" | "signup";
  next?: string | null;
}) {
  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
  const signupHref = next ? `/signup?next=${encodeURIComponent(next)}` : "/signup";

  return (
    <nav
      aria-label="Authentication mode"
      className="grid grid-cols-2 gap-1 rounded-xl border border-[#F1DBE7] bg-[#FDF7FA] p-1"
    >
      <Link
        href={loginHref}
        aria-current={active === "login" ? "page" : undefined}
        className={cn(
          "inline-flex h-9 items-center justify-center rounded-lg text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none",
          active === "login"
            ? "bg-white text-[#220D28] shadow-[0_2px_8px_-2px_rgba(34,13,40,0.12)] ring-1 ring-[#F1DBE7]"
            : "text-[#5B4263] hover:text-[#220D28]",
        )}
      >
        Sign in
      </Link>
      <Link
        href={signupHref}
        aria-current={active === "signup" ? "page" : undefined}
        className={cn(
          "inline-flex h-9 items-center justify-center rounded-lg text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none",
          active === "signup"
            ? "bg-white text-[#220D28] shadow-[0_2px_8px_-2px_rgba(34,13,40,0.12)] ring-1 ring-[#F1DBE7]"
            : "text-[#5B4263] hover:text-[#220D28]",
        )}
      >
        Create account
      </Link>
    </nav>
  );
}

/** Standalone inline alert block (`role="alert"` for errors, `role="status"` otherwise). */
export function AuthAlert({
  tone = "error",
  title,
  children,
  id,
}: {
  tone?: "error" | "success" | "info";
  title?: string;
  children: React.ReactNode;
  id?: string;
}) {
  const styles =
    tone === "error"
      ? "border-red-200 bg-red-50/90 text-red-900"
      : tone === "success"
        ? "border-emerald-200 bg-emerald-50/90 text-emerald-900"
        : "border-[#E7C6D9] bg-[#FDF7FA] text-[#220D28]";

  const iconColor =
    tone === "error"
      ? "text-red-600"
      : tone === "success"
        ? "text-emerald-600"
        : "text-[#B02A78]";

  const icon =
    tone === "error" ? (
      <AlertCircle className={cn("mt-0.5 size-4 shrink-0", iconColor)} />
    ) : tone === "success" ? (
      <CheckCircle2 className={cn("mt-0.5 size-4 shrink-0", iconColor)} />
    ) : (
      <Info className={cn("mt-0.5 size-4 shrink-0", iconColor)} />
    );

  return (
    <div
      id={id}
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border p-3.5 text-sm leading-relaxed",
        styles,
      )}
    >
      <span aria-hidden="true">{icon}</span>
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {title ? (
          <div className="mt-0.5 text-[0.875rem]">{children}</div>
        ) : (
          <span>{children}</span>
        )}
      </div>
    </div>
  );
}

/** Primary submit button with accessible loading state; inputs remain editable during requests. */
export function SubmitButton({
  children,
  submitting,
  submittingLabel,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  submitting: boolean;
  submittingLabel: string;
}) {
  return (
    <button
      type="submit"
      disabled={submitting}
      aria-busy={submitting || undefined}
      className={cn(
        "mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E8108F] to-[#B02A78] px-6 text-[0.9375rem] font-semibold text-white shadow-[0_10px_28px_-10px_rgba(232,16,143,0.65)] transition-[filter,transform,box-shadow] hover:brightness-105 active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] disabled:cursor-progress disabled:opacity-75 motion-reduce:transition-none motion-reduce:active:scale-100",
        className,
      )}
      {...props}
    >
      {submitting ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {submittingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export type CooldownHandle = {
  reset: () => void;
};

/** Secondary action button enforcing a countdown guard before retrying. */
export const CooldownButton = React.forwardRef<
  CooldownHandle,
  {
    onClick: () => void;
    cooldownSeconds: number;
    label: string;
    busyLabel: string;
    cooldownLabel: (seconds: number) => string;
    disabled?: boolean;
    message?: string | null;
    className?: string;
  }
>(function CooldownButton(
  {
    onClick,
    cooldownSeconds,
    label,
    busyLabel,
    cooldownLabel,
    disabled,
    message,
    className,
  },
  ref,
) {
  const [remaining, setRemaining] = React.useState(cooldownSeconds);
  const [busy, setBusy] = React.useState(false);

  React.useImperativeHandle(ref, () => ({ reset: () => setBusy(false) }), []);

  React.useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const ready = remaining <= 0 && !busy && !disabled;
  const text = busy ? busyLabel : remaining > 0 ? cooldownLabel(remaining) : label;

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => {
          if (!ready) return;
          setBusy(true);
          onClick();
        }}
        disabled={!ready}
        aria-busy={busy || undefined}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#E5CFE0] bg-white px-4 text-sm font-semibold text-[#220D28] transition-colors hover:border-[#B02A78] hover:text-[#9A2168] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
        {text}
      </button>
      <p aria-live="polite" className="mt-1.5 min-h-5 text-[0.8125rem] text-[#5B4263]">
        {message ?? ""}
      </p>
    </div>
  );
});

/** Supplemental live toast (never the sole carrier of critical feedback). */
export function Toast({
  message,
  tone = "info",
  onDismiss,
}: {
  message: string;
  tone?: "info" | "success" | "error";
  onDismiss?: () => void;
}) {
  const styles =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-900"
      : tone === "success"
        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
        : "border-[#E7C6D9] bg-[#FDF7FA] text-[#220D28]";
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border p-3 text-sm",
        styles,
      )}
    >
      <span>{message}</span>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-medium underline underline-offset-2"
        >
          Dismiss
        </button>
      ) : null}
    </div>
  );
}
