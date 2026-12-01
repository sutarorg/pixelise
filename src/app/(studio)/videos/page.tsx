"use client";

/**
 * Videos library: the user's real generated videos with search, sort and
 * filter. Loading, empty and error states are real — no example videos.
 */

import { useState } from "react";
import Link from "next/link";
import { useResource } from "@/lib/studio/use-resource";
import { studioClient } from "@/lib/studio/client";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import {
  StudioErrorState,
  StudioEmptyState,
  StudioSkeleton,
  VideoStatusBadge,
} from "@/components/studio/studio-states";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Film, Sparkles, ArrowUpRight } from "lucide-react";
import type { Video } from "@/lib/studio/models";

export default function VideosPage() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");

  const videos = useResource(
    () => studioClient.videos({ search: search.trim() || undefined, sort }),
    [search, sort],
  );

  return (
    <div className="mx-auto w-full max-w-4xl">
      <StudioPageHeader
        title="Videos"
        description="Your generated 15-second vertical ads."
        actions={
          <StudioButtonLink href="/create">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Create ad
          </StudioButtonLink>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <Label htmlFor="video-search" className="mb-1.5 block">
            Search
          </Label>
          <Input
            id="video-search"
            type="search"
            placeholder="Search videos"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="video-sort" className="mb-1.5 block">
            Sort
          </Label>
          <Select value={sort} onValueChange={(value) => setSort(value ?? "recent")}>
            <SelectTrigger id="video-sort" className="w-full sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Most recent</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {videos.status === "loading" ? (
        <div className="grid gap-3 sm:grid-cols-2" aria-hidden="true">
          <StudioSkeleton className="h-32 w-full" />
          <StudioSkeleton className="h-32 w-full" />
        </div>
      ) : videos.status === "error" ? (
        <StudioErrorState
          title="Can't load your videos"
          message={videos.error.userMessage}
          onRetry={videos.reload}
        />
      ) : videos.data.videos.length === 0 ? (
        <StudioEmptyState
          title={search ? "No videos match your search" : "No videos yet"}
          description={
            search
              ? "Try a different search term."
              : "Finish the create wizard to generate your first video."
          }
          icon={<Film className="h-7 w-7" aria-hidden="true" />}
          action={
            <StudioButtonLink
              href="/create"
              onClick={() => setSearch("")}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Create ad
            </StudioButtonLink>
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {videos.data.videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </ul>
      )}
    </div>
  );
}

function VideoCard({ video }: { video: Video }) {
  return (
    <li>
      <Link
        href={`/videos/${video.id}`}
        className="group flex flex-col overflow-hidden rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 transition-colors hover:bg-px-plum-700/70"
      >
        <div className="flex aspect-[9/16] items-center justify-center bg-px-plum-800">
          {video.posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={video.posterUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <Film className="h-8 w-8 text-px-mist" aria-hidden="true" />
          )}
        </div>
        <div className="flex items-center justify-between gap-2 p-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {video.durationSeconds}s · {video.resolution}
            </p>
            <p className="truncate text-xs text-px-mist">
              {new Date(video.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <VideoStatusBadge status={video.status} />
            <ArrowUpRight className="h-4 w-4 text-px-mist transition-colors group-hover:text-white" aria-hidden="true" />
          </div>
        </div>
      </Link>
    </li>
  );
}
