"use client";

import { useMemo, useState } from "react";
import { Search, UserRound } from "lucide-react";
import { allCreators, creatorCategories, type Creator } from "@/content/creators";
import { CreatorCard } from "@/components/marketing/creator-card";
import { cn } from "@/lib/utils";

type Look = "all" | "feminine" | "masculine";

function PendingCard({ c }: { c: Creator }) {
  return (
    <article className="flex aspect-[2/3] w-full flex-col justify-between rounded-[10px] bg-px-plum-800 p-3.5 ring-1 ring-white/10" aria-label={`${c.displayName}, ${c.category}. Portrait not yet published.`}>
      <div className="flex items-start justify-between gap-2">
        <span className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white/70">
          <UserRound className="size-4.5" aria-hidden="true" />
        </span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.5625rem] font-medium tracking-wide whitespace-nowrap text-white/70 uppercase">
          Portrait pending
        </span>
      </div>
      <div>
        <p className="text-[0.75rem] leading-snug text-white/60">{c.personality}</p>
        <h3 className="mt-2 font-display text-[0.9375rem] font-semibold text-white">{c.displayName}</h3>
        <p className="text-xs text-white/65">{c.category}</p>
      </div>
    </article>
  );
}

export function CreatorDirectory() {
  const [category, setCategory] = useState<string>("all");
  const [look, setLook] = useState<Look>("all");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allCreators.filter(
      (c) =>
        (category === "all" || c.categorySlug === category) &&
        (look === "all" || c.presentation === look) &&
        (!q || `${c.displayName} ${c.category} ${c.personality} ${c.styling}`.toLowerCase().includes(q)),
    );
  }, [category, look, query]);

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-[0.8125rem] font-medium transition-colors",
      active ? "bg-white text-px-plum" : "border border-white/25 text-white/85 hover:border-white hover:text-white",
    );

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full max-w-sm">
          <span className="sr-only">Search creators</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/50" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, category or style"
            className="h-11 w-full rounded-lg border border-white/20 bg-white/5 pr-3 pl-9 text-sm text-white placeholder:text-white/45 outline-none focus:border-px-pink focus:ring-2 focus:ring-px-pink/40"
          />
        </label>
        <div role="group" aria-label="Filter by look" className="flex gap-2">
          {(["all", "feminine", "masculine"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={look === l} onClick={() => setLook(l)} className={chip(look === l)}>
              {l === "all" ? "All looks" : l === "feminine" ? "Women" : "Men"}
            </button>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <button type="button" aria-pressed={category === "all"} onClick={() => setCategory("all")} className={chip(category === "all")}>
          All categories
        </button>
        {creatorCategories.map((c) => (
          <button key={c.slug} type="button" aria-pressed={category === c.slug} onClick={() => setCategory(c.slug)} className={chip(category === c.slug)}>
            {c.label}
          </button>
        ))}
      </div>
      <p className="mt-6 text-sm text-white/70" aria-live="polite">
        Showing {list.length} of {allCreators.length} creators
      </p>
      {list.length ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {list.map((c) => (
            <li key={c.id}>
              {c.status === "generated" ? (
                <CreatorCard
                  creator={c}
                  mode="link"
                  sizes="(min-width: 1280px) 200px, (min-width: 1024px) 19vw, (min-width: 640px) 30vw, 46vw"
                />
              ) : (
                <PendingCard c={c} />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-white/15 p-8 text-center">
          <p className="text-white/80">No creators match those filters.</p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setLook("all");
              setQuery("");
            }}
            className="mt-3 text-sm font-medium text-px-pink underline underline-offset-4 hover:text-white"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
