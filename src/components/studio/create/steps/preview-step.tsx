"use client";

/**
 * Step 7 — Preview: review the full summary and confirm generation. The
 * "Generate" button starts a real job (1 credit, charged server-side only on
 * success). On insufficient credits the user is sent to /credits with the draft
 * preserved. Generation is never marked successful before the server confirms.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { studioClient, StudioError } from "@/lib/studio/client";
import { useStudioContext } from "@/components/studio/studio-context";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import { Coins, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import type { WizardDraft } from "@/lib/studio/wizard";

export function PreviewStep({
  draft,
  onBack,
}: {
  draft: WizardDraft;
  onBack: () => void;
}) {
  const router = useRouter();
  const context = useStudioContext();
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const credits = context?.credits ?? 0;

  async function handleGenerate() {
    if (!draft.productId || !draft.objective || !draft.creatorId || !draft.language || !draft.style || !draft.approvedScriptVersionId) {
      return;
    }
    setGenerating(true);
    setError(null);
    try {
      const job = await studioClient.createJob({
        productId: draft.productId,
        objective: draft.objective,
        format: draft.format,
        creatorId: draft.creatorId,
        language: draft.language,
        style: draft.style,
        scriptVersionId: draft.approvedScriptVersionId,
      });
      // Store the job id and go to the generating step.
      window.sessionStorage.setItem(
        "pixelise-studio:create-draft",
        JSON.stringify({ ...draft, jobId: job.jobId }),
      );
      router.push("/create/generating");
    } catch (cause) {
      setGenerating(false);
      if (cause instanceof StudioError && cause.code === "insufficient_credits") {
        // Preserve the draft (sessionStorage is untouched) and send to credits.
        setError("Your balance is too low. Add credits to continue — your draft is saved.");
        setTimeout(() => router.push("/credits"), 1200);
      } else {
        setError(
          cause instanceof StudioError ? cause.userMessage : "Couldn't start generation.",
        );
      }
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
        <h2 className="font-display text-sm font-semibold text-white">
          Summary
        </h2>
        <dl className="mt-3 space-y-2.5 text-sm">
          <SummaryRow label="Product" value={draft.productId ?? "—"} />
          <SummaryRow label="Objective" value={draft.objective ?? "—"} />
          <SummaryRow label="Format" value={draft.format} />
          <SummaryRow label="Creator" value={draft.creatorId ?? "—"} />
          <SummaryRow label="Language" value={draft.language ?? "—"} />
          <SummaryRow label="Style" value={draft.style ?? "—"} />
          <SummaryRow
            label="Script"
            value={
              draft.approvedScriptVersionId
                ? "Approved & locked"
                : "Not approved"
            }
          />
        </dl>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-px-pink/30 bg-px-pink/10 p-4">
        <div className="flex items-center gap-2">
          <Coins className="h-5 w-5 text-px-pink" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-white">1 credit</p>
            <p className="text-xs text-px-mist">
              You have {credits} credits. One 15-second video per credit.
            </p>
          </div>
        </div>
      </div>

      {error ? (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="ghost" onClick={onBack}>
          Back to script
        </Button>
        <div className="flex items-center gap-2">
          {credits < 1 ? (
            <StudioButtonLink href="/credits" variant="secondary">
              <Coins className="h-4 w-4" aria-hidden="true" />
              Add credits
            </StudioButtonLink>
          ) : null}
          <Button onClick={handleGenerate} disabled={generating || credits < 1 || !draft.approvedScriptVersionId}>
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Starting…
              </>
            ) : (
              <>
                Generate video
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </div>
      </div>

      <p className="text-center text-xs text-px-mist">
        Generation starts a real job. You won&apos;t be charged unless it succeeds,
        and you can leave this page — the job continues in the background.{" "}
        <Link href="/help" className="text-px-pink underline-offset-4 hover:underline">
          Learn more
        </Link>
      </p>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-xs font-medium uppercase tracking-wide text-px-mist">
        {label}
      </dt>
      <dd className="text-right capitalize text-white/90">{value}</dd>
    </div>
  );
}
