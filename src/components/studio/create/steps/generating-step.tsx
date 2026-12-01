"use client";

/**
 * Step 8 — Generating: polls the real job status with a backoff, shows the
 * actual stage (Queued → Preparing → … → Completed/Failed/Needs review), and
 * never invents a progress percentage. Survives a reload by reading the job id
 * from the persisted draft. On completion it routes to the result page; on
 * failure it offers retry only when the backend says it's safe.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { studioClient, StudioError } from "@/lib/studio/client";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import { Button } from "@/components/ui/button";
import { JobStatusBadge } from "@/components/studio/studio-states";
import { Loader2, RefreshCw, ArrowRight, CheckCircle2, AlertTriangle } from "lucide-react";
import type { Job, JobStage } from "@/lib/studio/models";

const STAGE_LABELS: Record<JobStage, string> = {
  queued: "Queued — waiting for a generation slot.",
  preparing: "Preparing your product and creator.",
  submitted: "Submitted to the video model.",
  generating: "Generating your 15-second video.",
  retrieving: "Retrieving the finished video.",
  saving: "Saving and preparing your video.",
  completed: "Completed.",
  failed: "Failed.",
  needs_review: "Needs review.",
};

export function GeneratingStep({ draft }: { draft: import("@/lib/studio/wizard").WizardDraft }) {
  const router = useRouter();
  const jobId = draft.jobId;
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchJob = useCallback(async () => {
    if (!jobId) return;
    try {
      const data = await studioClient.job(jobId);
      setJob(data);
      setError(null);
      if (data.status === "completed" && data.videoId) {
        // Done — go to the result page.
        router.replace(`/create/result/${jobId}`);
      } else if (data.status === "failed") {
        setError("This generation failed. You can retry if it's marked retryable.");
      }
    } catch (cause) {
      // Keep polling on transient errors; surface a real error only if it
      // isn't a recoverable one.
      if (cause instanceof StudioError && cause.code !== "network") {
        setError(cause.userMessage);
      }
    }
  }, [jobId, router]);

  // Initial fetch + polling with backoff. Realtime would replace this in
  // Prompt 5; the polling fallback keeps it working regardless.
  useEffect(() => {
    if (!jobId) return;
    void fetchJob();
    let delay = 3000;
    const poll = async () => {
      await fetchJob();
      pollRef.current = setTimeout(poll, delay);
      delay = Math.min(delay * 1.5, 30000);
    };
    pollRef.current = setTimeout(poll, 4000);
    return () => {
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, [jobId, fetchJob]);

  // Re-check when the tab becomes visible again (after a backgrounded period).
  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") void fetchJob();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [fetchJob]);

  async function handleRetry() {
    if (!jobId) return;
    setRetrying(true);
    try {
      const data = await studioClient.retryJob(jobId);
      setError(null);
      setRetrying(false);
      // Re-fetch the full job state after a retry.
      void studioClient.job(jobId).then(setJob);
      void data;
    } catch (cause) {
      setRetrying(false);
      setError(
        cause instanceof StudioError ? cause.userMessage : "Couldn't retry this generation.",
      );
    }
  }

  if (!jobId) {
    return (
      <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-6 text-center">
        <p className="text-sm text-px-mist">
          No generation is in progress. Start one from the preview step.
        </p>
        <StudioButtonLink href="/create/preview" className="mt-4">
          Go to preview
        </StudioButtonLink>
      </div>
    );
  }

  const stage = job?.stage ?? "queued";
  const status = job?.status ?? "queued";
  const isRunning = status === "queued" || status === "running";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-6 text-center">
        {isRunning ? (
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-px-pink/15 text-px-pink">
            <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
          </div>
        ) : status === "completed" ? (
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
        ) : (
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
            <AlertTriangle className="h-7 w-7" aria-hidden="true" />
          </div>
        )}

        <div className="mb-2 flex justify-center">
          <JobStatusBadge status={status} />
        </div>
        <p className="mx-auto max-w-sm text-sm text-white/90">
          {STAGE_LABELS[stage]}
        </p>
        <p className="mt-1 text-xs text-px-mist">
          Job {jobId.slice(0, 8)}. This can take a few minutes. You can leave
          this page — the job continues, and you can return any time.
        </p>
        {job?.progress !== null && job?.progress !== undefined ? (
          <p className="mt-3 text-xs text-px-mist">
            Progress reported by the model: {job.progress}%
          </p>
        ) : null}
      </div>

      {error ? (
        <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {status === "failed" ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {job?.retryable ? (
            <Button onClick={handleRetry} disabled={retrying}>
              {retrying ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              )}
              Retry generation
            </Button>
          ) : null}
          <StudioButtonLink href="/videos" variant="secondary">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            Back to videos
          </StudioButtonLink>
        </div>
      ) : null}

      {status === "needs_review" ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <StudioButtonLink href={`/create/result/${jobId}`}>
            View result
          </StudioButtonLink>
        </div>
      ) : null}
    </div>
  );
}
