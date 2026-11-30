"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { formatDuration, type ShowcaseVideo } from "@/content/showcase";

/** Accessible player dialog. Starts muted (never auto-plays audio); native controls let users unmute. */
export function VideoModal({
  video,
  open,
  onOpenChange,
}: {
  video: ShowcaseVideo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-1.5rem)] w-[min(24rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-px-plum-800 text-white shadow-2xl ring-1 ring-white/10 outline-none transition-[opacity,transform] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          {video ? (
            <>
              <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3">
                <div className="min-w-0">
                  <Dialog.Title className="truncate font-display text-base font-semibold">{video.title}</Dialog.Title>
                  <Dialog.Description className="text-xs text-white/65">
                    {video.category} · {formatDuration(video.durationSeconds)} · AI-generated example ad
                  </Dialog.Description>
                </div>
                <Dialog.Close className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white" aria-label="Close video">
                  <X className="size-5" aria-hidden="true" />
                </Dialog.Close>
              </div>
              <div className="relative min-h-0 flex-1 bg-black">
                <video
                  key={video.id}
                  className="mx-auto block max-h-[calc(100dvh-8.5rem)] w-full object-contain"
                  style={{ aspectRatio: `${video.width} / ${video.height}` }}
                  src={video.src}
                  poster={video.poster}
                  controls
                  autoPlay
                  muted
                  playsInline
                  preload="metadata"
                  aria-label={`${video.title} — ${video.description}`}
                />
              </div>
              <p className="px-4 py-2.5 text-[0.6875rem] leading-snug text-white/60">
                Starts muted — use the player controls for sound. Captions are not available for this example.
              </p>
            </>
          ) : null}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
