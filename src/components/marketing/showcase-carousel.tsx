"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, Volume2, VolumeX } from "lucide-react";
import { formatDuration, showcaseVideos } from "@/content/showcase";
import { cn } from "@/lib/utils";

const AUTOPLAY_MS = 3400;

function useMediaQuery(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return match;
}

export function ShowcaseCarousel() {
  const videos = showcaseVideos;
  const n = videos.length;
  // Duplicate the list visually so both sides of the coverflow are populated.
  const virtual = n < 8 ? n * 2 : n;
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [previewing, setPreviewing] = useState<number | null>(null);
  const [userMuted, setUserMuted] = useState(false);
  const [fallbackMuted, setFallbackMuted] = useState(false);
  const [userPinnedUnmuted, setUserPinnedUnmuted] = useState(false);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const rootRef = useRef<HTMLDivElement>(null);
  const activeVideoRef = useRef<HTMLVideoElement | null>(null);
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);

  const isMuted = userMuted || fallbackMuted;

  const go = useCallback(
    (delta: number) => {
      setActive((a) => (a + delta + virtual) % virtual);
    },
    [virtual],
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    obs.observe(el);
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      obs.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    const el = activeVideoRef.current;
    if (!el) return;
    if (!inView || !pageVisible) {
      el.pause();
      return;
    }

    let cancelled = false;
    el.volume = 1;

    if (userMuted) {
      el.muted = true;
      el.play().catch(() => {});
      return () => {
        cancelled = true;
      };
    }

    el.muted = false;
    const playPromise = el.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (!cancelled) setFallbackMuted(false);
        })
        .catch(() => {
          if (cancelled) return;
          el.muted = true;
          setFallbackMuted(true);
          el.play().catch(() => {});
        });
    }

    return () => {
      cancelled = true;
    };
  }, [active, inView, pageVisible, userMuted]);

  const autoplaying =
    !reduceMotion && inView && pageVisible && !hovering && !focusWithin && !userPinnedUnmuted;

  useEffect(() => {
    if (!autoplaying) return;
    const t = window.setInterval(() => {
      setActive((a) => (a + 1 + virtual) % virtual);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [autoplaying, virtual]);

  const realIndex = active % n;
  const maxOffset = isDesktop ? 3 : 1;

  function offsetFor(i: number) {
    let d = i - active;
    if (d > virtual / 2) d -= virtual;
    if (d < -virtual / 2) d += virtual;
    return d;
  }

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Example AI UGC ads"
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
      onFocus={() => setFocusWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
      }}
    >
      <div
        className="relative mx-auto h-[min(118vw,470px)] w-full overflow-hidden [perspective:1400px] [--card-w:min(62vw,250px)] [--step:calc(var(--card-w)*0.66)] md:h-[480px] md:[--card-w:232px] md:[--step:198px] lg:[--step:212px]"
        style={{ touchAction: "pan-y" }}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => {
          setHovering(false);
          setPreviewing(null);
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) {
            dragStart.current = null;
            return;
          }
          dragStart.current = e.clientX;
          dragged.current = false;
        }}
        onPointerMove={(e) => {
          if (dragStart.current !== null && Math.abs(e.clientX - dragStart.current) > 8) dragged.current = true;
        }}
        onPointerUp={(e) => {
          if (dragStart.current === null) return;
          const dx = e.clientX - dragStart.current;
          dragStart.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          dragStart.current = null;
        }}
      >
        {Array.from({ length: virtual }, (_, i) => {
          const video = videos[i % n];
          const d = offsetFor(i);
          const abs = Math.abs(d);
          const visible = abs <= maxOffset;
          const isDuplicate = i >= n;
          const isActive = d === 0;

          return (
            <div
              key={`${video.id}-${i}`}
              aria-hidden={!isActive && (isDuplicate || !visible) ? true : undefined}
              className={cn(
                "group absolute top-1/2 left-1/2 aspect-[9/16] w-[var(--card-w)] overflow-hidden rounded-xl bg-px-plum-800 text-left outline-none transition-[transform,opacity,box-shadow] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                isActive
                  ? "shadow-[0_0_0_1px_rgb(255_255_255/0.35),0_20px_60px_-10px_rgb(255_37_164/0.65)]"
                  : "shadow-[0_18px_40px_-18px_rgb(0_0_0/0.7)]",
              )}
              style={{
                transform: `translate(-50%, -50%) translateX(calc(${d} * var(--step))) rotateY(${d * -12}deg) scale(${1 - Math.min(abs, 3) * 0.085})`,
                zIndex: 20 - abs,
                opacity: visible ? (abs === 3 ? 0.55 : 1) : 0,
                pointerEvents: visible ? "auto" : "none",
              }}
            >
              {isActive ? (
                <div className="relative size-full">
                  <Image
                    src={video.poster}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 232px, 62vw"
                    className="object-cover"
                  />
                  <video
                    key={`active-${video.id}-${i}`}
                    ref={activeVideoRef}
                    className="absolute inset-0 size-full object-cover"
                    src={video.src}
                    poster={video.poster}
                    loop
                    playsInline
                    preload="auto"
                    aria-label={`${video.title} — ${video.description}`}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                  />
                  <button
                    type="button"
                    data-mute-toggle="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      const nextMuted = !isMuted;
                      setUserMuted(nextMuted);
                      setFallbackMuted(false);
                      setUserPinnedUnmuted(!nextMuted);
                      const el = activeVideoRef.current;
                      if (el) {
                        el.muted = nextMuted;
                        if (!nextMuted) {
                          el.volume = 1;
                          if (el.paused) el.play().catch(() => {});
                        }
                      }
                    }}
                    aria-label={isMuted ? `Unmute ${video.title}` : `Mute ${video.title}`}
                    aria-pressed={isMuted}
                    title={isMuted ? "Unmute" : "Mute"}
                    className="absolute top-3 left-3 z-10 inline-flex size-8 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-sm transition-transform hover:scale-105 hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                  >
                    {isMuted ? (
                      <VolumeX className="size-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="size-4" aria-hidden="true" />
                    )}
                  </button>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5">
                    <p className="font-display text-[0.95rem] font-semibold text-white">
                      {video.title}
                    </p>
                    <p className="text-[0.75rem] text-white/75">
                      {video.category} · {formatDuration(video.durationSeconds)}
                    </p>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`Select ${video.title} example, ${formatDuration(video.durationSeconds)}`}
                  onClick={() => {
                    if (dragged.current) return;
                    setPreviewing(null);
                    setActive(i);
                  }}
                  onMouseEnter={() => canHover && setPreviewing(i)}
                  onMouseLeave={() => setPreviewing((p) => (p === i ? null : p))}
                  className="relative block size-full text-left outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Image
                    src={video.poster}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 232px, 62vw"
                    className="object-cover"
                  />
                  {previewing === i && !reduceMotion ? (
                    <video
                      className="absolute inset-0 size-full object-cover"
                      src={video.src}
                      poster={video.poster}
                      muted
                      loop
                      autoPlay
                      playsInline
                      preload="auto"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-px-plum/35 transition-colors duration-500"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-3 left-3 inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-px-magenta shadow transition-transform group-hover:scale-110"
                  >
                    <Play className="size-3.5 translate-x-px fill-current" />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-3.5">
                    <span className="block font-display text-[0.95rem] font-semibold text-white">
                      {video.title}
                    </span>
                    <span className="block text-[0.75rem] text-white/75">
                      {video.category} · {formatDuration(video.durationSeconds)}
                    </span>
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => go(-1)}
          className="inline-flex size-10 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-px-magenta"
          aria-label="Previous example"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <ol className="flex items-center gap-1.5" aria-label="Choose example">
          {videos.map((v, i) => (
            <li key={v.id}>
              <button
                type="button"
                onClick={() => {
                  setActive(i);
                }}
                aria-label={`Show ${v.title} (${i + 1} of ${n})`}
                aria-current={realIndex === i ? "true" : undefined}
                className={cn(
                  "block h-1.5 rounded-full transition-all",
                  realIndex === i ? "w-6 bg-white" : "w-1.5 bg-white/45 hover:bg-white/75",
                )}
              />
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => go(1)}
          className="inline-flex size-10 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-px-magenta"
          aria-label="Next example"
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
      <p className="sr-only" aria-live={autoplaying ? "off" : "polite"}>
        Showing {videos[realIndex].title}, {realIndex + 1} of {n}
      </p>
    </div>
  );
}
