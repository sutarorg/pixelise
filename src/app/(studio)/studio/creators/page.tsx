"use client";

/**
 * Creator library: exactly the 50 seeded Prompt 1 creators (10 categories × 5).
 *
 * Honest handling:
 * - Every creator is AI-generated and fictional. This is disclosed on every
 *   card and in the detail dialog.
 * - Portraits are not generated yet (Prompt 4). Where a portrait is missing,
 *   the card shows an initials placeholder and a "portrait pending" note — it
 *   never shows a placeholder photo as if it were a real image.
 * - No identity, voice-reference or likeness claims beyond what the model
 *   supports. Lite uses a single start image only. No likeness upload is offered
 *   unless rights are verified.
 */

import { useMemo, useState } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { allCreators, creatorCategories } from "@/content/creators";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Sparkles, Search, X, Info } from "lucide-react";
import type { Creator } from "@/content/creators";

export default function StudioCreatorsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return allCreators.filter((creator) => {
      if (category !== "all" && creator.categorySlug !== category) return false;
      if (!term) return true;
      return (
        creator.displayName.toLowerCase().includes(term) ||
        creator.category.toLowerCase().includes(term) ||
        creator.personality.toLowerCase().includes(term)
      );
    });
  }, [search, category]);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <StudioPageHeader
        title="Creators"
        description="Choose an AI-generated fictional creator to front your ad. These are synthetic personas, not real people."
      />

      <div className="mb-5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200/90">
        <p className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Each creator is an AI-generated, fictional adult (21+) persona. Lite
            uses a single start image per generation — there is no voice
            reference or identity model, and no likeness upload is offered.
          </span>
        </p>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <Label htmlFor="creator-search" className="mb-1.5 block">
            Search
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-px-mist" aria-hidden="true" />
            <Input
              id="creator-search"
              type="search"
              placeholder="Search by name or category"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="creator-category" className="mb-1.5 block">
            Category
          </Label>
          <select
            id="creator-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 w-full rounded-lg border border-px-plum-700/80 bg-px-plum-700/60 px-3 text-sm text-white focus-visible:outline-none sm:w-56"
          >
            <option value="all">All categories</option>
            {creatorCategories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mb-3 text-xs text-px-mist">
        {filtered.length} of {allCreators.length} creators
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-10 text-center">
          <p className="text-sm text-px-mist">
            No creators match your search. Try a different name or category.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((creator) => (
            <CreatorCard key={creator.id} creator={creator} />
          ))}
        </ul>
      )}
    </div>
  );
}

function CreatorCard({ creator }: { creator: Creator }) {
  const [open, setOpen] = useState(false);
  const initials = creator.displayName.slice(0, 2).toUpperCase();

  return (
    <li>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          className={cn(
            "group flex aspect-[4/5] w-full flex-col overflow-hidden rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 text-left transition-colors hover:bg-px-plum-700/70",
          )}
          aria-label={`View ${creator.displayName}, ${creator.category}`}
        >
          <div className="flex flex-1 items-center justify-center bg-px-plum-800">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-px-plum-700 font-display text-2xl font-semibold text-px-pink">
              {initials}
            </span>
          </div>
          <div className="p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-display text-sm font-semibold text-white">
                {creator.displayName}
              </p>
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-px-pink" aria-hidden="true" />
            </div>
            <p className="truncate text-xs text-px-mist">{creator.category}</p>
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-300/90">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
              Portrait pending
            </p>
          </div>
        </DialogTrigger>
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[min(40rem,calc(100vw-2rem))] overflow-y-auto bg-px-plum-800 p-5 text-white sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-px-pink">
                  {creator.category}
                </p>
                <DialogTitle className="mt-1 font-display text-2xl font-semibold">
                  {creator.displayName}
                </DialogTitle>
              </div>
              <DialogClose className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white" aria-label="Close">
                <X className="h-5 w-5" aria-hidden="true" />
              </DialogClose>
            </div>

            <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium">
              <Sparkles className="h-3.5 w-3.5 text-px-pink" aria-hidden="true" />
              AI-generated fictional creator · {creator.id}
            </p>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-px-plum-700/60 bg-px-plum-700/40 p-3">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-px-plum-700 font-display text-xl font-semibold text-px-pink">
                {initials}
              </span>
              <p className="text-xs text-px-mist">
                Portrait for this creator is pending and will appear here once
                generated. The creator is fictional and AI-generated.
              </p>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <Detail label="Personality" value={creator.personality} />
              <Detail label="Appearance" value={`${creator.ageAppearance}. ${creator.visualDescription}.`} />
              <Detail label="Styling" value={creator.styling} />
              <Detail label="Typical setting" value={creator.setting} />
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-px-mist">
                  Tested languages
                </dt>
                <dd className="mt-1 text-white/85">
                  {creator.testedLanguages.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {creator.testedLanguages.map((lang) => (
                        <li key={lang} className="rounded-full bg-white/10 px-2 py-0.5 text-xs">
                          {lang}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    "Language testing is in progress. Only verified languages will be selectable."
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-px-plum-700/60 pt-4">
              <StudioButtonLink href={`/create?creator=${creator.id}`}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Use this creator
              </StudioButtonLink>
              <p className="mt-2 text-center text-xs text-px-mist">
                A single start image drives one generation. No voice or identity
                reference is stored.
              </p>
            </div>
        </DialogContent>
      </Dialog>
    </li>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-px-mist">
        {label}
      </dt>
      <dd className="mt-1 text-white/85">{value}</dd>
    </div>
  );
}
