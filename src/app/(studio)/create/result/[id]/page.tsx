"use client";

/**
 * Result page for a generation job (`/create/result/[id]`).
 *
 * Fetches the real job and, when complete, the real video. Shows the video
 * player (muted by default), the job's actual status, and retry only when the
 * backend marks the job retryable. Never invents success or a video that
 * doesn't exist.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { studioClient, StudioError } from "@/lib/studio/client";
import { useStudioContext } from "@/components/studio/studio-context";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import { StudioVideoPlayer } from "@/components/studio/studio-video-player";
import {
  StudioLoading,
  StudioErrorState,
  JobStatusBadge,
} from "@/components/studio/studio-states";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import type { Job, Video } from "@/lib/studio/models";

export default function ResultPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const context = useStudioContext();

  const [job, setJob] = useState<Job | null>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      const jobData = await studioClient.job(id);
      setJob(jobData);
      if (jobData.status === "completed" && jobData.videoId) {
        try {
          const videoData = await studioClient.video(jobData.videoId);
          setVideo(videoData);
        } catch {
          // The video may not be ready yet; keep the job status as truth.
        }
      }
      setError(null);
    } catch (cause) {
      if (cause instanceof StudioError) {
        setError(cause.userMessage);
      } else {
        setError("Couldn't load this generation.");
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchAll();
    // Poll while the job is still running, with a gentle backoff.
    const poll = async () => {
      await fetchAll();
      const current = await studioClient.job(id).catch(() => null);
      if (current && (current.status === "queued" || current.status === "running")) {
        pollRef.current = setTimeout(poll, 5000);
      }
    };
    pollRef.current = setTimeout(poll, 5000);
    return () => {
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, [fetchAll, id]);

  async function handleRetry() {
    setRetrying(true);
    try {
      await studioClient.retryJob(id);
      setRetrying(false);
      void fetchAll();
      void context?.refreshCredits();
    } catch (cause) {
      setRetrying(false);
      setError(
        cause instanceof StudioError ? cause.userMessage : "Couldn't retry this generation.",
      );
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-2xl">
        <StudioLoading label="Loading your generation…" lines={3} />
      </div>
    );
  }

  if (error && !job) {
    return (
      <div className="mx-auto w-full max-w-2xl">
        <StudioErrorState
          title="Can't load this result"
          message={error}
          onRetry={fetchAll}
          action={
            <StudioButtonLink href="/videos" variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to videos
            </StudioButtonLink>
          }
        />
      </div>
    );
  }

  const status = job?.status ?? "queued";
  const isRunning = status === "queued" || status === "running";

  return (
    <div className="mx-auto w-full max-w-2xl">
      <StudioButtonLink href="/videos" variant="ghost" className="mb-4">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to videos
      </StudioButtonLink>

      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold text-white">
            {isRunning ? "Generating your video" : "Generation result"}
          </h1>
          <p className="text-xs text-px-mist">Job {id.slice(0, 8)}</p>
        </div>
        <JobStatusBadge status={status} />
      </div>

      {isRunning ? (
        <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-px-pink/15 text-px-pink">
            <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
          </div>
          <p className="text-sm text-white/90">
            Your video is still being generated. This page will update when it&apos;s
            ready — you can leave and come back.
          </p>
        </div>
      ) : status === "completed" && video ? (
        <div className="space-y-5">
          <StudioVideoPlayer video={video} />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <StudioButtonLink href="/videos">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Back to videos
            </StudioButtonLink>
            <StudioButtonLink href={`/videos/${video.id}`} variant="secondary">
              Open in video library
            </StudioButtonLink>
          </div>
        </div>
      ) : status === "completed" ? (
        <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-6 text-center">
          <p className="text-sm text-px-mist">
            This generation completed, but the video isn&apos;t available to play
            right now. Try again shortly.
          </p>
          <Button className="mt-4" onClick={fetchAll}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/20 text-destructive">
              <AlertTriangle className="h-7 w-7" aria-hidden="true" />
            </div>
            <p className="text-sm text-white/90">
              This generation {status === "needs_review" ? "needs review" : "failed"}.
              {job?.error ? ` ${job.error}` : " You can try again."}
            </p>
          </div>
          {job?.retryable ? (
            <div className="flex justify-center">
              <Button onClick={handleRetry} disabled={retrying}>
                {retrying ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                )}
                Retry generation
              </Button>
            </div>
          ) : null}
          <div className="flex justify-center">
            <StudioButtonLink href="/create/preview" variant="secondary">
              Start a new ad
            </StudioButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}
