"use client";

/**
 * Step 4 — Creator: pick one of the 50 seeded AI-generated fictional creators.
 * This creator's image is the single start image for the generation (Lite uses
 * one start image only — no reference images or voice reference). Portraits are
 * pending, so the card shows an honest placeholder. Next is enabled once a
 * creator is selected.
 */

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { allCreators, creatorCategories } from "@/content/creators";
import { ArrowRight, Check, Sparkles, Search } from "lucide-react";
import type { WizardDraft } from "@/lib/studio/wizard";

export function CreatorStep({
  draft,
  updateDraft,
  onNext,
}: {
  draft: WizardDraft;
  updateDraft: (patch: Partial<WizardDraft>) => void;
  onNext: () => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const selected = draft.creatorId;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return allCreators.filter((creator) => {
      if (category !== "all" && creator.categorySlug !== category) return false;
      if (!term) return true;
      return (
        creator.displayName.toLowerCase().includes(term) ||
        creator.category.toLowerCase().includes(term)
      );
    });
  }, [search, category]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200/90">
        Each creator is an AI-generated, fictional adult (21+). This creator&apos;s
        image is the single start image for your video — there is no voice
        reference or identity model.
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <Label htmlFor="creator-step-search" className="mb-1.5 block">
            Search
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-px-mist" aria-hidden="true" />
            <Input
              id="creator-step-search"
              type="search"
              placeholder="Search creators"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="creator-step-category" className="mb-1.5 block">
            Category
          </Label>
          <select
            id="creator-step-category"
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

      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((creator) => {
          const isSelected = selected === creator.id;
          const initials = creator.displayName.slice(0, 2).toUpperCase();
          return (
            <li key={creator.id}>
              <button
                type="button"
                onClick={() => updateDraft({ creatorId: creator.id })}
                aria-pressed={isSelected}
                className={cn(
                  "flex w-full flex-col gap-2 rounded-xl border p-3 text-left transition-colors",
                  isSelected
                    ? "border-px-pink/60 bg-px-pink/10"
                    : "border-px-plum-700/60 bg-px-plum-700/40 hover:bg-px-plum-700/70",
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-px-plum-800 font-display text-sm font-semibold text-px-pink">
                    {initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {creator.displayName}
                    </p>
                    <p className="truncate text-xs text-px-mist">
                      {creator.category}
                    </p>
                  </div>
                  {isSelected ? (
                    <Check className="h-5 w-5 shrink-0 text-px-pink" aria-hidden="true" />
                  ) : null}
                </div>
                <p className="flex items-center gap-1 text-[11px] text-amber-300/90">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  AI-generated · portrait pending
                </p>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex justify-end">
        <Button onClick={onNext} disabled={!selected}>
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
