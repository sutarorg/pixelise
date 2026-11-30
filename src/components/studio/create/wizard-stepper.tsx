"use client";

/**
 * Accessible wizard stepper: numbered steps, current step marked with
 * `aria-current="step"`, the total always visible. Each step is a link so the
 * stepper is keyboard-operable. Clicking a completed earlier step goes back.
 */

import Link from "next/link";
import { cn } from "@/lib/utils";
import { WIZARD_STEPS, type WizardStepId } from "@/lib/studio/wizard";

export function WizardStepper({
  current,
  reached,
}: {
  current: WizardStepId;
  /** The highest step index the user has reached (for enabling earlier steps). */
  reached: number;
}) {
  const currentIndex = WIZARD_STEPS.findIndex((step) => step.id === current);

  return (
    <nav aria-label="Create ad steps" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5">
        {WIZARD_STEPS.map((step, index) => {
          const isCurrent = step.id === current;
          const isReached = index <= reached;
          return (
            <li key={step.id} className="flex items-center">
              <Link
                href={`/create/${step.id}`}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  isCurrent
                    ? "border-px-pink/60 bg-px-pink/15 text-white"
                    : isReached
                      ? "border-px-plum-700/80 bg-px-plum-700/50 text-white/90 hover:bg-px-plum-700/80"
                      : "border-px-plum-700/50 bg-px-plum-700/30 text-px-mist/70",
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] tabular-nums",
                    isCurrent
                      ? "bg-px-pink text-white"
                      : isReached
                        ? "bg-px-plum-800 text-white/90"
                        : "bg-px-plum-800/60 text-px-mist/70",
                  )}
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="hidden sm:inline">{step.label}</span>
              </Link>
              {index < WIZARD_STEPS.length - 1 ? (
                <span className="mx-0.5 text-px-mist/40" aria-hidden="true">
                  ›
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-xs text-px-mist" aria-live="polite">
        Step {currentIndex + 1} of {WIZARD_STEPS.length}:{" "}
        {WIZARD_STEPS[currentIndex].label}
      </p>
    </nav>
  );
}
