"use client";

import * as React from "react";
import { AlertCircle, Check, Circle, Eye, EyeOff, Lock } from "lucide-react";
import { authField } from "@/components/auth/auth-controls";
import {
  assessPassword,
  passwordGuidance,
  passwordLength,
  passwordLimits,
  passwordMeter,
  passwordStatusText,
} from "@/lib/auth/password";
import { cn } from "@/lib/utils";

/**
 * Accessible password input with:
 * - Inside-positioned show/hide button (`aria-expanded`, `aria-controls`, dynamic `sr-only` label)
 * - Optional leading lock icon and top-right label action (e.g. Forgot password?)
 * - Always-visible NIST SP 800-63B-4 length-based guidance & meter (never claims "strong")
 * - Paste is never blocked
 */
export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  autoComplete = "new-password",
  enterKeyHint,
  placeholder,
  required = true,
  /** Skip guidance + meter + checklist (used on sign-in, where only presence is checked). */
  compact = false,
  /** Show the length-based guidance helper text below the input. */
  showGuidance = true,
  /** Show the live NIST SP 800-63B-4 length & common-password requirement checklist. */
  showChecklist = false,
  /** Optional element rendered opposite the label (e.g. Forgot password? link). */
  labelRight,
}: {
  id: string;
  name?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  autoComplete?: string;
  enterKeyHint?: "done" | "go";
  placeholder?: string;
  required?: boolean;
  compact?: boolean;
  showGuidance?: boolean;
  showChecklist?: boolean;
  labelRight?: React.ReactNode;
}) {
  const [visible, setVisible] = React.useState(false);
  const guidance = passwordGuidance(value);
  const meter = passwordMeter(value);
  const statusText = passwordStatusText(value);
  const state = assessPassword(value);
  const length = passwordLength(value);

  const renderGuidance = !compact && showGuidance;
  const renderMeter = !compact && (showGuidance || length > 0);

  const describedBy = [
    error ? `${id}-error` : null,
    renderGuidance ? `${id}-guidance` : null,
    renderMeter ? `${id}-meter` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const meterTone =
    state.kind === "empty"
      ? "bg-[#E7C6D9]"
      : state.kind === "too-short" || state.kind === "too-common"
        ? "bg-red-500"
        : state.kind === "meets-minimum"
          ? "bg-[#B02A78]"
          : "bg-emerald-600";

  const meetsLength = length >= passwordLimits.min;
  const notCommon = meetsLength && state.kind !== "too-common";

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-[#220D28]">
          {label}
          {required ? (
            <span className="ml-1 text-[#D81286]" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {labelRight}
      </div>

      <div className="relative mt-1.5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 flex -translate-y-1/2 items-center text-[#7A6182]"
        >
          <Lock className="size-4" />
        </span>
        <input
          id={id}
          name={name ?? id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          autoComplete={autoComplete}
          enterKeyHint={enterKeyHint}
          placeholder={placeholder}
          maxLength={passwordLimits.max}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cn(authField, "pr-11 pl-10")}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-expanded={visible}
          aria-controls={id}
          className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#695070] transition-colors hover:bg-[#FDF7FA] hover:text-[#9A2168] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B02A78] motion-reduce:transition-none"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
          <span className="sr-only">{visible ? "Hide password" : "Show password"}</span>
        </button>
      </div>

      {renderGuidance ? (
        <p
          id={`${id}-guidance`}
          className="mt-1.5 text-[0.8125rem] leading-snug text-[#695070]"
        >
          {guidance}
        </p>
      ) : null}

      {renderMeter ? (
        <div
          id={`${id}-meter`}
          role="status"
          aria-live="polite"
          className="mt-2 flex items-center gap-2.5"
        >
          <div className="flex w-20 shrink-0 gap-1" aria-hidden="true">
            {Array.from({ length: meter.total }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  i < meter.filled ? meterTone : "bg-[#F1DBE7]",
                )}
              />
            ))}
          </div>
          <span className="text-[0.8125rem] text-[#5B4263]">{statusText}</span>
        </div>
      ) : null}

      {showChecklist ? (
        <div className="mt-2.5 rounded-xl border border-[#F1DBE7] bg-[#FDF7FA] px-3.5 py-2.5 text-xs text-[#5B4263]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#220D28]">Password requirements</span>
            <span className="tabular-nums text-[#695070]">
              {length}/{passwordLimits.max}
            </span>
          </div>
          <ul className="mt-1.5 space-y-1">
            <li
              className={cn(
                "flex items-center gap-2",
                meetsLength ? "font-medium text-emerald-700" : "text-[#5B4263]",
              )}
            >
              {meetsLength ? (
                <Check className="size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <Circle className="size-3 shrink-0 text-[#B496B9]" aria-hidden="true" />
              )}
              <span>
                At least {passwordLimits.min} characters ({Math.min(length, passwordLimits.min)}/
                {passwordLimits.min})
              </span>
            </li>
            <li
              className={cn(
                "flex items-center gap-2",
                state.kind === "too-common"
                  ? "font-medium text-red-700"
                  : notCommon
                    ? "font-medium text-emerald-700"
                    : "text-[#5B4263]",
              )}
            >
              {state.kind === "too-common" ? (
                <AlertCircle className="size-3.5 shrink-0 text-red-600" aria-hidden="true" />
              ) : notCommon ? (
                <Check className="size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <Circle className="size-3 shrink-0 text-[#B496B9]" aria-hidden="true" />
              )}
              <span>
                {state.kind === "too-common"
                  ? "Avoid commonly leaked passwords"
                  : "Not a commonly leaked password"}
              </span>
            </li>
            <li className="flex items-center gap-2 text-[#695070]">
              <Check className="size-3.5 shrink-0 text-[#B02A78]" aria-hidden="true" />
              <span>No symbols or uppercase required — spaces welcome</span>
            </li>
          </ul>
        </div>
      ) : null}

      {error ? (
        <p
          id={`${id}-error`}
          className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] font-medium text-red-700"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
