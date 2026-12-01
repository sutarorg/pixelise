"use client";

/**
 * Admin generation detail — full generation trace and troubleshooting.
 * Internal job timeline, provider request ID, sanitized prompt / approved
 * script, retry status and next poll time, storage status, credit
 * reservation/capture/release history, error code and safe diagnostic detail.
 *
 * Admin actions: retry **only when the backend reports it is safe** (never a
 * blind resubmit of an uncertain provider request); release/adjust credits
 * only via an audited database function with a reason + confirmation.
 */

import { useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  RotateCw,
  Coins,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import { adminClient, AdminError } from "@/lib/admin/client";
import { useResource } from "@/lib/admin/use-resource";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminButtonLink } from "@/components/admin/admin-button-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AdminLoading,
  AdminErrorState,
  StatusPill,
} from "@/components/admin/admin-states";
import {
  formatDateTime,
  formatDuration,
} from "@/components/admin/admin-format";

export default function AdminGenerationDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const state = useResource(() => adminClient.generation(id), [id]);

  const [retrying, setRetrying] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [creditOpen, setCreditOpen] = useState(false);
  const [creditAction, setCreditAction] = useState<"release" | "adjust">("release");
  const [creditAmount, setCreditAmount] = useState("");
  const [creditReason, setCreditReason] = useState("");
  const [creditConfirm, setCreditConfirm] = useState(false);
  const [creditSubmitting, setCreditSubmitting] = useState(false);

  async function retry() {
    setRetrying(true);
    setActionError(null);
    try {
      await adminClient.retryGeneration(id);
      state.reload();
    } catch (cause) {
      setActionError(
        cause instanceof AdminError ? cause.userMessage : "Couldn’t retry.",
      );
    } finally {
      setRetrying(false);
    }
  }

  async function submitCredit() {
    if (state.status !== "success") return;
    setCreditSubmitting(true);
    setActionError(null);
    try {
      await adminClient.adjustGenerationCredits(id, {
        action: creditAction,
        amount: creditAction === "adjust" ? Number(creditAmount) || 0 : undefined,
        reason: creditReason,
      });
      setCreditOpen(false);
      setCreditReason("");
      setCreditAmount("");
      setCreditConfirm(false);
      state.reload();
    } catch (cause) {
      setActionError(
        cause instanceof AdminError ? cause.userMessage : "Couldn’t adjust credits.",
      );
    } finally {
      setCreditSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      <AdminButtonLink
        href="/admin/generations"
        variant="ghost"
        size="sm"
        className="mb-4 -ml-2 text-px-mist"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to generations
      </AdminButtonLink>

      <AdminPageHeader
        title="Generation trace"
        description="Full job timeline, provider details and troubleshooting actions."
      />

      {state.status === "loading" ? (
        <AdminLoading label="Loading generation…" lines={6} />
      ) : state.status === "error" ? (
        <AdminErrorState
          title="Can’t load this generation"
          message={state.error.userMessage}
          onRetry={state.reload}
        />
      ) : (
        <GenerationTrace
          gen={state.data}
          onRetry={retry}
          retrying={retrying}
          onCredit={() => setCreditOpen(true)}
          actionError={actionError}
        />
      )}

      <Dialog open={creditOpen} onOpenChange={setCreditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust generation credits</DialogTitle>
            <DialogDescription>
              Credit changes go through an audited database function and require
              a reason and confirmation. This is never a direct balance edit.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Action</Label>
              <div className="mt-1 flex gap-2">
                <Button
                  variant={creditAction === "release" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCreditAction("release")}
                >
                  Release hold
                </Button>
                <Button
                  variant={creditAction === "adjust" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCreditAction("adjust")}
                >
                  Adjust
                </Button>
              </div>
            </div>
            {creditAction === "adjust" ? (
              <div>
                <Label>Amount (credits)</Label>
                <Input
                  type="number"
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  placeholder="e.g. 1"
                />
              </div>
            ) : null}
            <div>
              <Label>Reason (required)</Label>
              <Input
                value={creditReason}
                onChange={(e) => setCreditReason(e.target.value)}
                placeholder="Explain why this credit change is needed…"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-px-ink">
              <input
                type="checkbox"
                checked={creditConfirm}
                onChange={(e) => setCreditConfirm(e.target.checked)}
                className="size-4 accent-px-magenta"
              />
              I confirm this audited credit change.
            </label>
          </div>
          {actionError ? (
            <p role="alert" className="text-sm text-destructive">{actionError}</p>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreditOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={creditSubmitting || !creditReason.trim() || !creditConfirm}
              onClick={submitCredit}
            >
              {creditSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Coins className="h-4 w-4" aria-hidden="true" />
              )}
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function GenerationTrace({
  gen,
  onRetry,
  retrying,
  onCredit,
  actionError,
}: {
  gen: Awaited<ReturnType<typeof adminClient.generation>>;
  onRetry: () => void;
  retrying: boolean;
  onCredit: () => void;
  actionError: string | null;
}) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-px-ink">
              {gen.id}
            </h2>
            <p className="mt-1 text-xs text-px-mist">
              User {gen.userName ?? gen.userId} · created{" "}
              {formatDateTime(gen.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill status={gen.status} />
            <Button
              variant="outline"
              size="sm"
              onClick={onCredit}
            >
              <Coins className="h-4 w-4" aria-hidden="true" />
              Adjust credits
            </Button>
            <Button
              onClick={onRetry}
              disabled={!gen.retryable || retrying}
              title={
                gen.retryable
                  ? "Retry is safe per the backend's reconciliation rules"
                  : "Retry is not safe for this job"
              }
            >
              {retrying ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RotateCw className="h-4 w-4" aria-hidden="true" />
              )}
              Retry
            </Button>
          </div>
        </div>
        {!gen.retryable ? (
          <p className="mt-3 flex items-start gap-1.5 text-[11px] text-px-mist">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Retry is blocked — the backend reports it is not safe to resubmit
            (idempotency / reconciliation rules). Never blindly resubmit an
            uncertain provider request.
          </p>
        ) : null}
        {actionError ? (
          <p role="alert" className="mt-3 text-sm text-destructive">{actionError}</p>
        ) : null}
      </section>

      {/* Provider + retry */}
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">
          Provider &amp; retry
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <TraceRow label="Provider request ID" value={gen.providerRequestId ?? "—"} mono />
          <TraceRow label="Model" value={`${gen.resolution} · ${gen.model}`} />
          <TraceRow label="Attempt count" value={String(gen.attemptCount)} />
          <TraceRow label="Retry state" value={<StatusPill status={gen.retryState === "idle" ? "draft" : gen.retryState === "retrying" ? "submitted" : "pending"} />} />
          <TraceRow label="Next poll at" value={gen.nextPollAt ? formatDateTime(gen.nextPollAt) : "—"} />
          <TraceRow label="Duration" value={gen.durationSeconds ? formatDuration(gen.durationSeconds) : "—"} />
        </div>
      </section>

      {/* Storage */}
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">
          Storage
        </h2>
        <div className="flex items-center gap-3">
          <StatusPill status={gen.storage.status === "stored" ? "completed" : gen.storage.status === "failed" ? "failed" : "pending"} />
          <span className="text-sm text-px-mist">
            {gen.storage.status === "stored"
              ? gen.storage.url
                ? "Stored"
                : "Stored (signed URL on request)"
              : gen.storage.status === "failed"
                ? "Storage failed"
                : "Pending storage"}
          </span>
        </div>
      </section>

      {/* Credit history */}
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">
          Credit hold history
        </h2>
        {gen.creditHistory.length === 0 ? (
          <p className="text-sm text-px-mist">No credit movements recorded.</p>
        ) : (
          <ul className="space-y-2">
            {gen.creditHistory.map((entry, i) => (
              <li
                key={i}
                className="flex items-center justify-between rounded-lg bg-px-plum-700/5 px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <StatusPill status={entry.action} />
                  <span className="text-xs text-px-mist">{formatDateTime(entry.at)}</span>
                </div>
                <span className="text-sm font-medium tabular-nums text-px-ink">
                  {entry.amount > 0 ? "+" : ""}
                  {entry.amount}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Error */}
      {gen.errorCode || gen.errorDetail ? (
        <section className="rounded-xl border border-destructive/30 bg-destructive/5 p-5">
          <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-destructive">
            <XCircle className="h-4 w-4" aria-hidden="true" />
            Error
          </h2>
          <div className="space-y-1.5 text-sm">
            <div className="flex gap-3">
              <span className="w-28 shrink-0 text-xs text-px-mist">Code</span>
              <code className="font-mono text-px-ink">{gen.errorCode ?? "—"}</code>
            </div>
            <div className="flex gap-3">
              <span className="w-28 shrink-0 text-xs text-px-mist">Detail</span>
              <span className="text-px-ink">{gen.errorDetail ?? "—"}</span>
            </div>
          </div>
        </section>
      ) : null}

      {/* Sanitized prompt / script */}
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">
          Prompt &amp; approved script
        </h2>
        <div className="space-y-3">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-px-mist">
              Prompt (sanitized)
            </p>
            <pre className="whitespace-pre-wrap rounded-lg bg-px-plum-700/5 p-3 font-mono text-xs text-px-ink">
              {gen.prompt ?? "No prompt recorded."}
            </pre>
          </div>
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-px-mist">
              Approved script version
            </p>
            <p className="text-sm text-px-ink">
              {gen.scriptVersionLabel ?? "—"}
            </p>
            {gen.scriptSpoken ? (
              <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-px-plum-700/5 p-3 font-mono text-xs text-px-ink">
                {gen.scriptSpoken}
              </pre>
            ) : null}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">
          Job timeline
        </h2>
        {gen.timeline.length === 0 ? (
          <p className="text-sm text-px-mist">No timeline events recorded.</p>
        ) : (
          <ol className="relative space-y-3 border-l border-px-plum-700/15 pl-5">
            {gen.timeline.map((event) => (
              <li key={event.id} className="relative">
                <span
                  className={
                    "absolute -left-[5px] mt-1.5 size-2.5 rounded-full " +
                    (event.status === "completed"
                      ? "bg-emerald-500"
                      : event.status === "failed"
                        ? "bg-destructive"
                        : "bg-px-magenta")
                  }
                  aria-hidden="true"
                />
                <div className="flex items-center gap-2">
                  <StatusPill status={event.status} />
                  <span className="text-xs text-px-mist">{formatDateTime(event.at)}</span>
                </div>
                <p className="mt-1 text-sm text-px-ink">
                  <span className="font-medium">{event.stage}</span> — {event.detail}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <p className="flex items-center justify-center gap-1.5 text-xs text-px-mist">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        All timestamps are server-provided.
      </p>
    </div>
  );
}

function TraceRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="w-32 shrink-0 text-xs text-px-mist">{label}</span>
      <span className={mono ? "min-w-0 break-all font-mono text-xs text-px-ink" : "min-w-0 break-words text-sm text-px-ink"}>
        {value}
      </span>
    </div>
  );
}
