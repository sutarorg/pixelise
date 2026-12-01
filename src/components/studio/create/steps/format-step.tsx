"use client";

/**
 * Step 3 — Format: the fixed output spec. The video model produces a 15-second,
 * 720p, 9:16 MP4 with generated audio. This step confirms the spec honestly —
 * no resolution or feature choices that the model doesn't support.
 */

import { Button } from "@/components/ui/button";
import { ArrowRight, Film, Ratio, Clock, AudioLines } from "lucide-react";
import { DEFAULT_FORMAT } from "@/lib/studio/wizard";
import type { WizardDraft } from "@/lib/studio/wizard";

const SPECS = [
  { icon: Clock, label: "Duration", value: "15 seconds" },
  { icon: Ratio, label: "Resolution", value: "720p" },
  { icon: Ratio, label: "Aspect", value: "9:16 vertical" },
  { icon: Film, label: "Format", value: "MP4" },
  { icon: AudioLines, label: "Audio", value: "Generated (ambience, effects, voice)" },
];

export function FormatStep({
  onNext,
}: {
  draft: WizardDraft;
  updateDraft: (patch: Partial<WizardDraft>) => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
        <h2 className="font-display text-sm font-semibold text-white">
          Your output format
        </h2>
        <p className="mt-1 text-xs text-px-mist">
          Every Pixelise video is produced to this fixed spec. There are no
          resolution or feature options beyond it.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {SPECS.map((spec) => {
            const Icon = spec.icon;
            return (
              <li
                key={spec.label}
                className="flex items-center gap-3 rounded-xl border border-px-plum-700/60 bg-px-plum-800/40 p-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-px-plum-800 text-px-pink">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-px-mist">
                    {spec.label}
                  </p>
                  <p className="text-sm text-white">{spec.value}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-xs text-px-mist">
          This generation uses {DEFAULT_FORMAT} and costs 1 credit.
        </p>
      </div>

      <div className="flex justify-end">
        <Button onClick={onNext}>
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
