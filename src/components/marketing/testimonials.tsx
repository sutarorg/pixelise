"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { Testimonial } from "@/content/testimonials";

/**
 * Renders only owner-verified testimonials (filtered by the caller).
 * Slow auto-scroll; pauses on hover/focus/off-screen/reduced motion; native
 * horizontal scrolling keeps touch behaviour intact.
 */
export function TestimonialsRail({ items }: { items: Testimonial[] }) {
  const railRef = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let visible = false;
    const obs = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    obs.observe(rail);
    const t = window.setInterval(() => {
      if (paused || !visible || document.hidden) return;
      const max = rail.scrollWidth - rail.clientWidth;
      if (max <= 0) return;
      rail.scrollLeft = rail.scrollLeft >= max - 2 ? 0 : rail.scrollLeft + 1;
    }, 40);
    return () => {
      obs.disconnect();
      window.clearInterval(t);
    };
  }, [paused]);

  const scrollBy = (dir: 1 | -1) => railRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <ul ref={railRef} className="no-scrollbar flex snap-x gap-4 overflow-x-auto pb-2" aria-label="Customer testimonials">
        {items.map((t) => (
          <li key={t.id} className="w-[min(20rem,82vw)] shrink-0 snap-start">
            <figure className="flex h-full flex-col rounded-2xl bg-px-blush p-5 text-px-ink">
              {t.rating ? (
                <p className="flex gap-0.5 text-px-pink" aria-label={`Rated ${t.rating} out of 5`}>
                  {Array.from({ length: t.rating }, (_, i) => (
                    <Star key={i} className="size-4 fill-current" aria-hidden="true" />
                  ))}
                </p>
              ) : null}
              <blockquote className="mt-3 text-[0.9375rem] leading-relaxed">“{t.quote}”</blockquote>
              <figcaption className="mt-auto pt-4 font-display text-sm font-semibold">{t.name}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-center gap-2">
        <button type="button" onClick={() => scrollBy(-1)} className="inline-flex size-10 items-center justify-center rounded-full border border-white/40 text-white hover:bg-white hover:text-px-magenta" aria-label="Scroll testimonials left">
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => scrollBy(1)} className="inline-flex size-10 items-center justify-center rounded-full border border-white/40 text-white hover:bg-white hover:text-px-magenta" aria-label="Scroll testimonials right">
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
