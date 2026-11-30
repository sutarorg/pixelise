"use client";

/**
 * Video detail: the real MP4 player (muted by default), the signed-URL
 * download, and a variation action that starts a new generation (a real job,
 * charged only on confirmation and only when credits allow).
 */

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useResource } from "@/lib/studio/use-resource";
import { studioClient, StudioError } from "@/lib/studio/client";
import { useStudioContext } from "@/components/studio/studio-context";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import { StudioVideoPlayer } from "@/components/studio/studio-video-player";
import {
  StudioLoading,
  StudioErrorState,
  VideoStatusBadge,
} from "@/components/studio/studio-states";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { ArrowLeft, RefreshCw, Loader2 } from "lucide-react";
import type { Video } from "@/lib/studio/models";

export default function VideoDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const context = useStudioContext();

  const video = useResource(() => studioClient.video(id), [id]);
  const [variationOpen, setVariationOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleVariation() {
    if (video.status !== "success") return;
    const currentVideo = video.data;
    setCreating(true);
    setActionError(null);
    try {
      const scriptVersionId = currentVideo.scriptVersionId;
      if (!scriptVersionId) {
        setActionError("This video has no script version to base a variation on.");
        setCreating(false);
        return;
      }
      const result = await studioClient.variation(id, scriptVersionId);
      setVariationOpen(false);
      setCreating(false);
      // Navigate to the new job's result page once it exists.
      router.push(`/create/result/${result.jobId}`);
      void context?.refreshCredits();
    } catch (cause) {
      setCreating(false);
      setActionError(
        cause instanceof StudioError ? cause.userMessage : "Couldn't create a variation.",
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <StudioPageHeader
        title="Video"
        actions={
          <StudioButtonLink href="/videos" variant="ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </StudioButtonLink>
        }
      />

      {video.status === "loading" ? (
        <StudioLoading label="Loading video…" lines={3} />
      ) : video.status === "error" ? (
        <StudioErrorState
          title={
            video.error.code === "not_found" || video.error.code === "forbidden"
              ? "Video not available"
              : "Can't load this video"
          }
          message={video.error.userMessage}
          onRetry={video.reload}
          action={
            <StudioButtonLink href="/videos" variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to videos
            </StudioButtonLink>
          }
        />
      ) : (
        <VideoContent
          video={video.data}
          onVariation={() => setVariationOpen(true)}
          credits={context?.credits ?? 0}
        />
      )}

      <Dialog open={variationOpen} onOpenChange={setVariationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a variation?</DialogTitle>
            <DialogDescription>
              This generates a new video from this video&apos;s script. It uses 1
              credit and is charged only when the generation starts.
            </DialogDescription>
          </DialogHeader>
          {actionError ? (
            <p role="alert" className="text-sm text-destructive">
              {actionError}
            </p>
          ) : null}
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>
              Cancel
            </DialogClose>
            <Button onClick={handleVariation} disabled={creating}>
              {creating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Creating…
                </>
              ) : (
                "Create variation"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VideoContent({
  video,
  onVariation,
  credits,
}: {
  video: Video;
  onVariation: () => void;
  credits: number;
}) {
  return (
    <div className="space-y-6">
      <StudioVideoPlayer video={video} />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-4">
        <div>
          <VideoStatusBadge status={video.status} />
          <p className="mt-2 text-xs text-px-mist">
            Created {new Date(video.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {video.status === "failed" ? (
            <p className="text-xs text-destructive">
              This generation failed. You can create a variation to try again.
            </p>
          ) : null}
          {credits < 1 ? (
            <StudioButtonLink href="/credits" variant="secondary">
              Add credits
            </StudioButtonLink>
          ) : null}
          <Button onClick={onVariation} disabled={credits < 1}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            New variation
          </Button>
        </div>
      </div>
    </div>
  );
}
