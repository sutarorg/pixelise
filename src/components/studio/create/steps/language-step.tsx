"use client";

/**
 * Step 5 — Language & style: choose the spoken language (Hindi, Hinglish or
 * English — the only languages verified end-to-end so far) and the delivery
 * style. Next is enabled once both are chosen.
 */

import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { SUPPORTED_LANGUAGES, SUPPORTED_STYLES } from "@/lib/studio/wizard";
import type { WizardDraft } from "@/lib/studio/wizard";

export function LanguageStep({
  draft,
  updateDraft,
  onNext,
}: {
  draft: WizardDraft;
  updateDraft: (patch: Partial<WizardDraft>) => void;
  onNext: () => void;
}) {
  const selectedLanguage = draft.language;
  const selectedStyle = draft.style;
  const canContinue = Boolean(selectedLanguage && selectedStyle);

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-white">
          Spoken language
        </legend>
        <p className="mb-3 text-xs text-px-mist">
          Only Hindi, Hinglish and English are available until more languages are
          tested end-to-end.
        </p>
        <div role="radiogroup" aria-label="Spoken language" className="grid gap-2 sm:grid-cols-3">
          {SUPPORTED_LANGUAGES.map((language) => {
            const isSelected = selectedLanguage === language;
            return (
              <button
                key={language}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateDraft({ language })}
                className={cn(
                  "flex items-center justify-between rounded-xl border p-3 text-sm font-medium transition-colors",
                  isSelected
                    ? "border-px-pink/60 bg-px-pink/10 text-white"
                    : "border-px-plum-700/60 bg-px-plum-700/40 text-white/90 hover:bg-px-plum-700/70",
                )}
              >
                {language}
                {isSelected ? (
                  <Check className="h-4 w-4 text-px-pink" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-white">
          Delivery style
        </legend>
        <div role="radiogroup" aria-label="Delivery style" className="grid gap-2 sm:grid-cols-2">
          {SUPPORTED_STYLES.map((style) => {
            const isSelected = selectedStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateDraft({ style: style.id })}
                className={cn(
                  "flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-colors",
                  isSelected
                    ? "border-px-pink/60 bg-px-pink/10"
                    : "border-px-plum-700/60 bg-px-plum-700/40 hover:bg-px-plum-700/70",
                )}
              >
                <div>
                  <p className="text-sm font-medium text-white">{style.label}</p>
                  <p className="text-xs text-px-mist">{style.description}</p>
                </div>
                {isSelected ? (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-px-pink" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex justify-end">
        <Button onClick={onNext} disabled={!canContinue}>
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
