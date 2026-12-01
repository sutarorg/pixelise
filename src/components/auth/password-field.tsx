"use client";

import * as React from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { authField } from "@/components/auth/auth-controls";
import {
  assessPassword,
  passwordGuidance,
  passwordMeter,
  passwordStatusText,
} from "@/lib/auth/password";

/**
 * A password input with an accessible show/hide control, always-visible
 * guidance and a strength indicator.
 *
 * - The reveal control is a real `<button type="button">` with a name that
 *   changes with the state, `aria-expanded` and `aria-controls`.
 * - Guidance is always visible, never behind a tooltip.
 * - The indicator is `role="status"` with a text summary, so its state change
 *   is announced. It never claims "strong" from length alone.
 * - Paste is never blocked.
 */
export function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete = "new-password",
  enterKeyHint,
  required = true,
  /** Skip the guidance block (used where the policy is stated above). */
  compact = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  enterKeyHint?: "done" | "go";
  required?: boolean;
  compact?: boolean;
}) {
  const [visible, setVisible] = React.useState(false);
  const guidance = passwordGuidance(value);
  const meter = passwordMeter(value);
  const statusText = passwordStatusText(value);
  const state = assessPassword(value);

  const describedBy = [
    error ? `${id}-error` : null,
    compact ? null : `${id}-guidance`,
    `${id}-meter`,
  ]
    .filter(Boolean)
    .join(" ");

  const meterTone =
    state.kind === "empty"
      ? "bg-px-blush-200"
      : state.kind === "too-short" || state.kind === "too-common"
        ? "bg-red-400"
        : state.kind === "meets-minimum"
          ? "bg-px-magenta"
          : "bg-emerald-500";

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-px-ink">
        {label}
        {required ? <span className="ml-1 text-px-pink" aria-hidden="true">*</span> : null}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={visible ? "text" : "password"}
          name={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          enterKeyHint={enterKeyHint}
          maxLength={128}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={`${authField} pr-11`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-expanded={visible}
          aria-controls={id}
          className="absolute top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-px-ink/55 transition-colors hover:text-px-magenta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta motion-reduce:transition-none"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
          <span className="sr-only">{visible ? "Hide password" : "Show password"}</span>
        </button>
      </div>

      {!compact ? (
        <p id={`${id}-guidance`} className="mt-1.5 text-[0.8125rem] text-px-ink/55">
          {guidance}
        </p>
      ) : null}

      <div
        id={`${id}-meter`}
        role="status"
        aria-live="polite"
        className="mt-1.5 flex items-center gap-2"
      >
        <div className="flex size-16 gap-1" aria-hidden="true">
          {Array.from({ length: meter.total }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full ${i < meter.filled ? meterTone : "bg-px-blush-200"}`}
            />
          ))}
        </div>
        <span className="text-[0.8125rem] text-px-ink/55">{statusText}</span>
      </div>

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] font-medium text-red-700">
          <AlertCircle className="mt-0.25 size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
