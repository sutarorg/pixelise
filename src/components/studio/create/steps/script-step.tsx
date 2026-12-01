"use client";

/**
 * Step 6 — Script: generate a script with Grok text (zero credits), review it,
 * save versions, address claim warnings, and approve to lock the version used
 * for generation. Regeneration is free; generation is charged only later, on
 * confirmation, and only when credits allow.
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StudioErrorState } from "@/components/studio/studio-states";
import { studioClient, StudioError } from "@/lib/studio/client";
import { ArrowRight, RefreshCw, Check, Save, AlertTriangle, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WizardDraft } from "@/lib/studio/wizard";
import type { Script } from "@/lib/studio/models";

export function ScriptStep({
  draft,
  updateDraft,
  onNext,
}: {
  draft: WizardDraft;
  updateDraft: (patch: Partial<WizardDraft>) => void;
  onNext: () => void;
}) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savingVersion, setSavingVersion] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [versions, setVersions] = useState<{ id: string; version: number; label: string; createdAt: string }[]>([]);

  const script = draft.script;
  const canGenerate =
    draft.productId &&
    draft.objective &&
    draft.creatorId &&
    draft.language &&
    draft.style;

  async function generate() {
    if (!draft.productId || !draft.objective || !draft.creatorId || !draft.language || !draft.style) {
      return;
    }
    setGenerating(true);
    setError(null);
    try {
      // Fetch the real product so the script is grounded in its details.
      const product = await studioClient.product(draft.productId as string);
      // Zero credits — script generation is free.
      const { script } = await studioClient.generateScript({
        product: {
          name: product.name,
          description: product.description,
          benefits: product.benefits,
          offer: product.offer,
          pricePaise: product.pricePaise,
          url: product.url,
        },
        objective: draft.objective,
        format: draft.format,
        creatorId: draft.creatorId,
        language: draft.language,
        style: draft.style,
      });
      updateDraft({ script, scriptVersionId: null, approvedScriptVersionId: null });
      setAcknowledged(false);
    } catch (cause) {
      setGenerating(false);
      setError(
        cause instanceof StudioError ? cause.userMessage : "Couldn't generate a script.",
      );
    }
  }

  async function saveVersion(label?: string) {
    if (!script) return;
    setSavingVersion(true);
    try {
      const version = await studioClient.saveScriptVersion(script, label);
      setVersions((prev) => [
        {
          id: version.versionId,
          version: version.version,
          label: version.label,
          createdAt: version.createdAt,
        },
        ...prev,
      ]);
      updateDraft({ scriptVersionId: version.versionId });
    } catch (cause) {
      setError(
        cause instanceof StudioError ? cause.userMessage : "Couldn't save this version.",
      );
    } finally {
      setSavingVersion(false);
    }
  }

  function approve() {
    if (draft.scriptVersionId) {
      updateDraft({ approvedScriptVersionId: draft.scriptVersionId });
      setAcknowledged(true);
    }
  }

  const hasWarnings = (script?.warnings.length ?? 0) > 0;
  const canApprove = Boolean(draft.scriptVersionId) && (!hasWarnings || acknowledged);
  const canContinue = Boolean(draft.approvedScriptVersionId);

  return (
    <div className="space-y-5">
      {!script ? (
        <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-6 text-center">
          <p className="text-sm text-px-mist">
            Generate a 15-second script for your product, objective, creator and
            language. Script generation uses no credits.
          </p>
          <Button onClick={generate} disabled={!canGenerate || generating} className="mt-4">
            {generating ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                Generating…
              </>
            ) : (
              "Generate script"
            )}
          </Button>
          {!canGenerate ? (
            <p className="mt-2 text-xs text-px-mist">
              Complete the previous steps first.
            </p>
          ) : null}
        </div>
      ) : (
        <ScriptView
          script={script}
          hasWarnings={hasWarnings}
          acknowledged={acknowledged}
          setAcknowledged={setAcknowledged}
          savingVersion={savingVersion}
          onRegenerate={generate}
          generating={generating}
          onSaveVersion={() => void saveVersion()}
          onApprove={approve}
          canApprove={canApprove}
          approvedScriptVersionId={draft.approvedScriptVersionId}
          versions={versions}
        />
      )}

      {error ? (
        <StudioErrorState
          title="Couldn't complete this"
          message={error}
          onRetry={script ? undefined : generate}
        />
      ) : null}

      {script ? (
        <div className="flex justify-end">
          <Button onClick={onNext} disabled={!canContinue}>
            Continue to preview
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function ScriptView({
  script,
  hasWarnings,
  acknowledged,
  setAcknowledged,
  savingVersion,
  onRegenerate,
  generating,
  onSaveVersion,
  onApprove,
  canApprove,
  approvedScriptVersionId,
  versions,
}: {
  script: Script;
  hasWarnings: boolean;
  acknowledged: boolean;
  setAcknowledged: (value: boolean) => void;
  savingVersion: boolean;
  onRegenerate: () => void;
  generating: boolean;
  onSaveVersion: () => void;
  onApprove: () => void;
  canApprove: boolean;
  approvedScriptVersionId: string | null;
  versions: { id: string; version: number; label: string; createdAt: string }[];
}) {
  return (
    <div className="space-y-4">
      {/* Claim warnings */}
      {hasWarnings ? (
        <div
          role="alert"
          className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-4"
        >
          <p className="flex items-center gap-2 font-medium text-amber-200">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            Claims need your review
          </p>
          <ul className="mt-2 space-y-1 text-sm text-amber-100/90">
            {script.warnings.map((warning, index) => (
              <li key={index}>{warning.detail}</li>
            ))}
          </ul>
          <label className="mt-3 flex items-start gap-2 text-sm text-amber-100">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-px-pink"
            />
            I&apos;ve reviewed these claims and they&apos;re accurate for my product.
          </label>
        </div>
      ) : null}

      {/* Script */}
      <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
        <h2 className="font-display text-sm font-semibold text-white">
          Generated script
        </h2>
        <dl className="mt-3 space-y-3 text-sm">
          <ScriptSection label="Hook" value={script.hook} />
          <ScriptSection label="Spoken (15s)" value={script.spoken} pre />
          <ScriptSection label="Visual direction" value={script.visualDirection} />
          <ScriptSection label="Product action" value={script.productAction} />
          <ScriptSection label="Call to action" value={script.cta} />
        </dl>
      </div>

      {/* Versions */}
      {versions.length > 0 ? (
        <div>
          <h2 className="mb-2 text-sm font-semibold text-white">
            Saved versions
          </h2>
          <ul className="space-y-1">
            {versions.map((version) => (
              <li
                key={version.id}
                className="flex items-center justify-between rounded-lg border border-px-plum-700/60 bg-px-plum-700/40 px-3 py-2 text-xs"
              >
                <span className="text-white/90">
                  Version {version.version}
                  {version.label ? ` · ${version.label}` : ""}
                </span>
                <span className="text-px-mist">
                  {new Date(version.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onRegenerate} disabled={generating}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {generating ? "Generating…" : "Regenerate"}
        </Button>
        <Button
          variant="secondary"
          onClick={onSaveVersion}
          disabled={savingVersion}
        >
          {savingVersion ? (
            "Saving…"
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              Save version
            </>
          )}
        </Button>
        <Button
          onClick={onApprove}
          disabled={!canApprove}
          className={cn(approvedScriptVersionId && "bg-emerald-500/90 hover:bg-emerald-500")}
        >
          {approvedScriptVersionId ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              Approved & locked
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" aria-hidden="true" />
              Approve to lock
            </>
          )}
        </Button>
      </div>
      {approvedScriptVersionId ? (
        <p className="text-xs text-emerald-400">
          This script version is locked and will be used for generation.
        </p>
      ) : null}
    </div>
  );
}

function ScriptSection({ label, value, pre }: { label: string; value: string; pre?: boolean }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-px-mist">
        {label}
      </dt>
      <dd className={cn("mt-1 text-white/90", pre && "whitespace-pre-wrap")}>
        {value}
      </dd>
    </div>
  );
}
