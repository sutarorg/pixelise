"use client";

/**
 * Create-ad wizard container.
 *
 * Holds the draft (persisted to sessionStorage for save/resume), renders the
 * stepper and the current step, and handles navigation. Focus is moved to the
 * step heading after each step change (not the first input). The draft is a
 * reversible, non-financial object — generation and credits always wait for
 * the server.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { WizardStepper } from "./wizard-stepper";
import { ProductStep } from "./steps/product-step";
import { ObjectiveStep } from "./steps/objective-step";
import { FormatStep } from "./steps/format-step";
import { CreatorStep } from "./steps/creator-step";
import { LanguageStep } from "./steps/language-step";
import { ScriptStep } from "./steps/script-step";
import { PreviewStep } from "./steps/preview-step";
import { GeneratingStep } from "./steps/generating-step";
import {
  WIZARD_STEPS,
  createEmptyDraft,
  stepIndex,
  type WizardDraft,
  type WizardStepId,
} from "@/lib/studio/wizard";
import { loadDraft, loadReached, saveDraft, saveReached } from "@/lib/studio/wizard-storage";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export function CreateWizard({ step }: { step: WizardStepId }) {
  const router = useRouter();
  const [draft, setDraft] = useState<WizardDraft>(() =>
    typeof window === "undefined" ? createEmptyDraft() : loadDraft(),
  );
  const [reached, setReached] = useState<number>(() =>
    typeof window === "undefined" ? 0 : loadReached(),
  );
  const headingRef = useRef<HTMLHeadingElement>(null);

  const currentIndex = stepIndex(step);

  const updateDraftPartial = useCallback(
    (patch: Partial<WizardDraft>) => {
      setDraft((prev) => {
        const next = { ...prev, ...patch };
        saveDraft(next);
        return next;
      });
    },
    [],
  );

  // Move focus to the step heading when the step changes (after it renders).
  useEffect(() => {
    const target = headingRef.current;
    if (target) {
      target.focus({ preventScroll: true });
    }
  }, [step]);

  // Track the furthest step reached so earlier steps remain clickable.
  useEffect(() => {
    if (currentIndex > reached) {
      setReached(currentIndex);
      saveReached(currentIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  function navigate(target: WizardStepId) {
    router.push(`/create/${target}`);
  }

  const isFirst = currentIndex === 0;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <WizardStepper current={step} reached={reached} />

      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mb-1 outline-none font-display text-xl font-semibold tracking-tight text-white sm:text-2xl"
      >
        {WIZARD_STEPS[currentIndex].label}
      </h1>
      <p className="mb-6 text-sm text-px-mist">
        {WIZARD_STEPS[currentIndex].hint}
      </p>

      <div className="mb-6">
        {step === "product" ? (
          <ProductStep
            draft={draft}
            updateDraft={updateDraftPartial}
            onNext={() => navigate("objective")}
          />
        ) : null}
        {step === "objective" ? (
          <ObjectiveStep
            draft={draft}
            updateDraft={updateDraftPartial}
            onNext={() => navigate("format")}
          />
        ) : null}
        {step === "format" ? (
          <FormatStep
            draft={draft}
            updateDraft={updateDraftPartial}
            onNext={() => navigate("creator")}
          />
        ) : null}
        {step === "creator" ? (
          <CreatorStep
            draft={draft}
            updateDraft={updateDraftPartial}
            onNext={() => navigate("language")}
          />
        ) : null}
        {step === "language" ? (
          <LanguageStep
            draft={draft}
            updateDraft={updateDraftPartial}
            onNext={() => navigate("script")}
          />
        ) : null}
        {step === "script" ? (
          <ScriptStep
            draft={draft}
            updateDraft={updateDraftPartial}
            onNext={() => navigate("preview")}
          />
        ) : null}
        {step === "preview" ? (
          <PreviewStep
            draft={draft}
            onBack={() => navigate("script")}
          />
        ) : null}
        {step === "generating" ? (
          <GeneratingStep draft={draft} />
        ) : null}
      </div>

      {step !== "generating" && step !== "preview" ? (
        <div className="flex items-center justify-between gap-2 border-t border-px-plum-700/60 pt-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate(WIZARD_STEPS[currentIndex - 1]?.id ?? "product")}
            disabled={isFirst}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Button>
          <span className="text-xs text-px-mist">
            Step {currentIndex + 1} of {WIZARD_STEPS.length}
          </span>
        </div>
      ) : null}
    </div>
  );
}
