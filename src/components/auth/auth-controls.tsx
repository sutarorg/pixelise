"use client";

import * as React from "react";
import { AlertCircle, Loader2, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared controls for the auth forms.
 *
 * Every error is real text in the DOM, wired up with `aria-describedby` and
 * `aria-invalid`, and announced through `role="alert"`. Toasts are supplemental
 * only — this module never renders a message that is not also inline.
 */

/** Input styling: the same field look as the contact form, calmer spacing. */
export const authField =
  "h-11 w-full rounded-lg border border-px-blush-200 bg-white px-3.5 text-[0.9375rem] text-px-ink placeholder:text-px-ink/45 outline-none transition-[border-color,box-shadow] focus:border-px-magenta focus:ring-3 focus:ring-px-pink/20 aria-invalid:border-red-600 aria-invalid:ring-3 aria-invalid:ring-red-600/15";

/** A11y attributes passed to the field's control via the render prop. */
export type FieldA11y = {
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

/** A labelled field with its error text and the aria wiring. */
export function Field({
  label,
  htmlFor,
  error,
  hint,
  hintId,
  required,
  optional,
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
  children: (a11y: FieldA11y) => React.ReactNode;
  className?: string;
}) {
  const describedBy = [error ? `${htmlFor}-error` : null, hint ? hintId ?? `${htmlFor}-hint` : null]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-px-ink"
      >
        {label}
        {required ? (
          <span className="ml-1 text-px-pink" aria-hidden="true">*</span>
        ) : optional ? (
          <span className="ml-1 font-normal text-px-ink/55">(optional)</span>
        ) : null}
      </label>
      <div className="mt-1.5">
        {children({ "aria-invalid": error ? true : undefined, "aria-describedby": describedBy || undefined })}
      </div>
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] font-medium text-red-700">
          <AlertCircle className="mt-0.25 size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={hintId ?? `${htmlFor}-hint`} className="mt-1.5 text-[0.8125rem] text-px-ink/55">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** A standalone alert block. `role="alert"` so assistive tech announces it. */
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
      ? "border-red-200 bg-red-50 text-red-800"
      : tone === "success"
        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
        : "border-px-blush-200 bg-px-blush text-px-ink";
  const icon = tone === "error" ? <AlertCircle className="mt-0.5 size-4 shrink-0" /> : tone === "success" ? (
    <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
  ) : (
    <Info className="mt-0.5 size-4 shrink-0" />
  );
  return (
    <div
      id={id}
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2.5 rounded-lg border p-3 text-sm leading-relaxed", styles)}
    >
      <span aria-hidden="true">{icon}</span>
      <div>
        {title ? <p className="font-semibold">{title}</p> : null}
        {title ? <div className="mt-0.5">{children}</div> : <span>{children}</span>}
      </div>
    </div>
  );
}

/** Primary submit button with a spinner. Inputs stay enabled during the request. */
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
        "mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-px-pink px-6 text-[0.9375rem] font-semibold text-white shadow-[0_6px_24px_-8px_rgb(255_37_164/0.7)] transition-colors hover:bg-px-pink-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta disabled:cursor-progress disabled:opacity-75 motion-reduce:transition-none",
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

/**
 * A secondary action that counts down before it can be pressed again.
 *
 * The cooldown is the UI's own 60-second guard. To re-arm it (for example after
 * a real 429), change the `key` the parent passes so the component remounts
 * with the new `cooldownSeconds` as its starting point. The message is always
 * inline as well as in the button label, so it is not carried by the button
 * alone.
 */
export type CooldownHandle = {
  /** Clear the "sending" state after the parent's async work finishes. */
  reset: () => void;
};

export const CooldownButton = React.forwardRef<
  CooldownHandle,
  {
    onClick: () => void;
    cooldownSeconds: number;
    label: string;
    busyLabel: string;
    cooldownLabel: (seconds: number) => string;
    disabled?: boolean;
    /** Inline status text, shown under the button. */
    message?: string | null;
    className?: string;
  }
>(function CooldownButton(
  { onClick, cooldownSeconds, label, busyLabel, cooldownLabel, disabled, message, className },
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
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-px-blush-200 bg-white px-4 text-sm font-medium text-px-ink transition-colors hover:border-px-magenta hover:text-px-magenta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none"
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
        {text}
      </button>
      <p aria-live="polite" className="mt-1.5 min-h-5 text-[0.8125rem] text-px-ink/60">
        {message ?? ""}
      </p>
    </div>
  );
});

/**
 * A supplemental toast. Critical messages must also be inline — this is a
 * convenience for confirmation only, and it is marked `aria-live="polite"`.
 */
export function Toast({ message, tone = "info", onDismiss }: { message: string; tone?: "info" | "success" | "error"; onDismiss?: () => void }) {
  const styles =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : tone === "success"
        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
        : "border-px-blush-200 bg-px-blush text-px-ink";
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex items-center justify-between gap-3 rounded-lg border p-3 text-sm", styles)}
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
