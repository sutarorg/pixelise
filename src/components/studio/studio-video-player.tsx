"use client";

/**
 * Accessible native video player.
 *
 * - Native HTML5 `<video controls>` (free keyboard + screen-reader semantics).
 * - Muted by default with a visible unmute control; never autoplay with sound.
 * - `playsinline` for iOS, `preload="metadata"` for lazy loading.
 * - Validates real duration/resolution before displaying it; falls back to a
 *   download link if the asset can't be played in this browser.
 */

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { Video } from "@/lib/studio/models";

export function StudioVideoPlayer({ video }: { video: Video }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [canPlay, setCanPlay] = useState<boolean | null>(null);
  const [metadata, setMetadata] = useState<{ duration: number; width: number; height: number } | null>(null);

  // Keep the element muted until the user chooses to unmute.
  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  // Validate the real asset metadata before we trust the displayed specs.
  useEffect(() => {
    const element = videoRef.current;
    if (!element || !video.url) return;
    const onLoaded = () => {
      setCanPlay(true);
      if (Number.isFinite(element.duration) && element.videoWidth > 0) {
        setMetadata({
          duration: element.duration,
          width: element.videoWidth,
          height: element.videoHeight,
        });
      }
    };
    const onError = () => setCanPlay(false);
    element.addEventListener("loadedmetadata", onLoaded);
    element.addEventListener("error", onError);
    return () => {
      element.removeEventListener("loadedmetadata", onLoaded);
      element.removeEventListener("error", onError);
    };
  }, [video.url]);

  if (!video.url) {
    return (
      <div className="flex aspect-[9/16] max-w-sm items-center justify-center rounded-2xl border border-px-plum-700/60 bg-px-plum-800 text-center">
        <p className="px-6 text-sm text-px-mist">
          This video isn&apos;t ready to play yet. It may still be generating or
          needs review.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm">
      <div className="relative overflow-hidden rounded-2xl border border-px-plum-700/60 bg-px-plum-800">
        <video
          ref={videoRef}
          src={video.url}
          poster={video.posterUrl ?? undefined}
          controls
          playsInline
          preload="metadata"
          muted
          aria-label={`Video, ${video.durationSeconds} seconds, ${video.resolution}`}
          className="aspect-[9/16] w-full bg-px-plum-800"
        >
          Your browser doesn&apos;t support embedded video. Use the download link
          below to view this video.
        </video>

        {/* Unmute control — visible because the video starts muted */}
        <button
          type="button"
          onClick={() => setMuted((prev) => !prev)}
          className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-px-plum-800/90 text-white ring-1 ring-white/30 transition-colors hover:bg-px-plum-800"
          aria-pressed={!muted}
          aria-label={muted ? "Unmute video" : "Mute video"}
        >
          {muted ? (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <dl className="text-xs text-px-mist">
          <Spec label="Duration" value={metadata ? `${metadata.duration.toFixed(1)}s` : `${video.durationSeconds}s`} />
          <Spec label="Resolution" value={metadata ? `${metadata.width}×${metadata.height}` : video.resolution} />
          <Spec label="Aspect" value={video.aspectRatio} />
          <Spec label="Format" value={video.format} />
        </dl>
        <a
          href={video.url}
          download
          className={buttonVariants({ variant: "secondary" })}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download
        </a>
      </div>

      {canPlay === false ? (
        <p className="mt-2 text-xs text-destructive">
          This browser can&apos;t play this video. Use the download link to view it.
        </p>
      ) : null}
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <dt className="text-px-mist/70">{label}:</dt>
      <dd className="font-medium text-white/90">{value}</dd>
    </div>
  );
}
