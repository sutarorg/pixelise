"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { formatDuration, showcaseCategories, showcaseVideos } from "@/content/showcase";
import { cn } from "@/lib/utils";

export function ExamplesGrid() {
  const [filter, setFilter] = useState<string>("All");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const list = filter === "All" ? showcaseVideos : showcaseVideos.filter((v) => v.category === filter);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !playingId) return;
    el.defaultMuted = false;
    el.muted = false;
    el.volume = 1;
    el.play().catch(() => {
      el.muted = true;
      el.play().catch(() => {});
    });
  }, [playingId]);

  return (
    <div>
      <div role="group" aria-label="Filter examples by category" className="flex flex-wrap gap-2">
        {["All", ...showcaseCategories].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filter === c}
            onClick={() => {
              setPlayingId(null);
              setFilter(c);
            }}
            className={cn(
              "inline-flex h-9 items-center rounded-full px-4 text-sm font-medium transition-colors",
              filter === c
                ? "bg-white text-px-plum"
                : "border border-white/30 text-white/85 hover:border-white hover:text-white",
            )}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {list.length} examples shown
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
        {list.map((v) => {
          const isPlaying = playingId === v.id;
          return (
            <li key={v.id}>
              <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
                {isPlaying ? (
                  <>
                    <video
                      key={v.id}
                      ref={videoRef}
                      className="size-full object-cover"
                      src={v.src}
                      poster={v.poster}
                      controls
                      autoPlay
                      playsInline
                      preload="auto"
                      aria-label={`${v.title} — ${v.description}`}
                    />
                    <button
                      type="button"
                      onClick={() => setPlayingId(null)}
                      aria-label={`Close ${v.title} player`}
                      className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayingId(v.id)}
                    className="group relative block size-full text-left outline-none focus-visible:ring-2 focus-visible:ring-white"
                    aria-label={`Play ${v.title} example (${formatDuration(v.durationSeconds)})`}
                  >
                    <Image
                      src={v.poster}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 380px, (min-width: 768px) 30vw, 46vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-white/90 text-px-plum shadow-lg transition-transform group-hover:scale-110"
                    >
                      <Play className="ml-0.5 size-4 fill-current" />
                    </span>
                    <span className="absolute inset-x-0 bottom-0 p-4">
                      <span className="block font-display text-base font-semibold text-white">
                        {v.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-white/70">
                        {v.category} · {formatDuration(v.durationSeconds)} · {v.width}×{v.height}
                      </span>
                    </span>
                  </button>
                )}
              </div>
              <p className="mt-2 text-sm text-white/70">{v.description}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
