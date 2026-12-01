"use client";

/**
 * Step 2 — Objective: choose the ad's goal. Next is enabled once a goal is
 * selected.
 */

import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { OBJECTIVES } from "@/lib/studio/wizard";
import type { WizardDraft } from "@/lib/studio/wizard";

export function ObjectiveStep({
  draft,
  updateDraft,
  onNext,
}: {
  draft: WizardDraft;
  updateDraft: (patch: Partial<WizardDraft>) => void;
  onNext: () => void;
}) {
  const selected = draft.objective;

  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Ad objective" className="grid gap-3 sm:grid-cols-2">
        {OBJECTIVES.map((objective) => {
          const isSelected = selected === objective.id;
          return (
            <button
              key={objective.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => updateDraft({ objective: objective.id })}
              className={cn(
                "flex flex-col items-start gap-1 rounded-2xl border p-4 text-left transition-colors",
                isSelected
                  ? "border-px-pink/60 bg-px-pink/10"
                  : "border-px-plum-700/60 bg-px-plum-700/40 hover:bg-px-plum-700/70",
              )}
            >
              <span className="flex w-full items-center justify-between">
                <span className="font-medium text-white">{objective.label}</span>
                {isSelected ? (
                  <Check className="h-5 w-5 text-px-pink" aria-hidden="true" />
                ) : null}
              </span>
              <span className="text-xs text-px-mist">{objective.description}</span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Button onClick={onNext} disabled={!selected}>
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
