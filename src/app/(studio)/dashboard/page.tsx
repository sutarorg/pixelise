"use client";

/**
 * Studio dashboard: a real greeting, the credit card (skeleton while loading,
 * a truthful error if it can't load), recent projects and recent videos.
 *
 * Everything shown is real data from the API. When there is nothing yet, the
 * empty states point to the next action. No invented metrics or demo records.
 */

import Link from "next/link";
import { useResource, type ResourceState } from "@/lib/studio/use-resource";
import { studioClient } from "@/lib/studio/client";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import {
  StudioErrorState,
  StudioSkeleton,
  ProjectStatusBadge,
  VideoStatusBadge,
} from "@/components/studio/studio-states";
import { Coins, FolderPlus, Film, ArrowUpRight, Sparkles } from "lucide-react";

type Resource<T> = ResourceState<T> & { reload: () => void };

export default function DashboardPage() {
  const credits = useResource(() => studioClient.credits(), []);
  const projects = useResource(() => studioClient.projects().then((r) => r.projects), []);
  const videos = useResource(() => studioClient.videos().then((r) => r.videos), []);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <StudioPageHeader
        title="Welcome back"
        description="Pick up where you left off, or start a new ad."
        actions={
          <StudioButtonLink href="/create">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Create New Ad
          </StudioButtonLink>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="lg:col-span-1">
          <CreditCard state={credits} />
        </section>

        <section className="lg:col-span-2">
          <RecentSection
            icon={<FolderPlus className="h-4 w-4" aria-hidden="true" />}
            title="Recent projects"
            href="/projects"
            state={projects}
            renderItem={(project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-px-plum-700/60 bg-px-plum-700/40 px-4 py-3 transition-colors hover:bg-px-plum-700/70"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {project.name}
                  </p>
                  <p className="truncate text-xs text-px-mist">
                    {project.productName}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <ProjectStatusBadge status={project.status} />
                  <ArrowUpRight className="h-4 w-4 text-px-mist" aria-hidden="true" />
                </div>
              </Link>
            )}
            emptyTitle="No projects yet"
            emptyDescription="A project groups a product with its scripts and generated videos."
          />
        </section>

        <section className="lg:col-span-2">
          <RecentSection
            icon={<Film className="h-4 w-4" aria-hidden="true" />}
            title="Recent videos"
            href="/videos"
            state={videos}
            renderItem={(video) => (
              <Link
                key={video.id}
                href={`/videos/${video.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-px-plum-700/60 bg-px-plum-700/40 px-4 py-3 transition-colors hover:bg-px-plum-700/70"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    Video {video.id.slice(0, 8)}
                  </p>
                  <p className="truncate text-xs text-px-mist">
                    {video.durationSeconds}s · {video.resolution} · {video.aspectRatio}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <VideoStatusBadge status={video.status} />
                  <ArrowUpRight className="h-4 w-4 text-px-mist" aria-hidden="true" />
                </div>
              </Link>
            )}
            emptyTitle="No videos yet"
            emptyDescription="Finish a create wizard to see your videos here."
          />
        </section>

        <section className="lg:col-span-1">
          <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-4">
            <h2 className="font-display text-sm font-semibold text-white">
              Quick actions
            </h2>
            <ul className="mt-3 space-y-1">
              <li>
                <Link
                  href="/products/new"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-white/90 transition-colors hover:bg-px-plum-700/70"
                >
                  <FolderPlus className="h-4 w-4 text-px-pink" aria-hidden="true" />
                  Add a product
                </Link>
              </li>
              <li>
                <Link
                  href="/credits"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-white/90 transition-colors hover:bg-px-plum-700/70"
                >
                  <Coins className="h-4 w-4 text-px-pink" aria-hidden="true" />
                  Top up credits
                </Link>
              </li>
              <li>
                <Link
                  href="/studio/creators"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-white/90 transition-colors hover:bg-px-plum-700/70"
                >
                  <Sparkles className="h-4 w-4 text-px-pink" aria-hidden="true" />
                  Browse creators
                </Link>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}

function CreditCard({
  state,
}: {
  state: Resource<{ credits: number }>;
}) {
  let content: React.ReactNode;
  if (state.status === "loading") {
    content = (
      <div role="status" aria-live="polite" className="space-y-3">
        <StudioSkeleton className="h-20 w-full" />
        <StudioSkeleton className="h-8 w-32" />
      </div>
    );
  } else if (state.status === "error") {
    content = (
      <StudioErrorState
        title="Can't show your balance"
        message={state.error.userMessage}
        onRetry={state.reload}
        action={
          <StudioButtonLink href="/credits" variant="secondary">
            Go to credits
          </StudioButtonLink>
        }
      />
    );
  } else {
    const { credits } = state.data;
    content = (
      <div className="rounded-2xl border border-px-pink/30 bg-gradient-to-br from-px-plum-800 to-px-plum-700 p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wide text-px-mist">
            Credit balance
          </span>
          <Coins className="h-5 w-5 text-px-pink" aria-hidden="true" />
        </div>
        <p className="mt-3 font-display text-4xl font-semibold tabular-nums text-white">
          {credits}
        </p>
        <p className="mt-1 text-sm text-px-mist">
          1 credit = one 15-second, 720p, 9:16 video.
        </p>
        <StudioButtonLink href="/credits" className="mt-4 w-full">
          <Coins className="h-4 w-4" aria-hidden="true" />
          Add credits
        </StudioButtonLink>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
      {content}
    </div>
  );
}

function RecentSection<T>({
  icon,
  title,
  href,
  state,
  renderItem,
  emptyTitle,
  emptyDescription,
}: {
  icon: React.ReactNode;
  title: string;
  href: string;
  state: Resource<T[]>;
  renderItem: (item: T) => React.ReactNode;
  emptyTitle: string;
  emptyDescription: string;
}) {
  let content: React.ReactNode;
  if (state.status === "loading") {
    content = (
      <div className="space-y-2" aria-hidden="true">
        <StudioSkeleton className="h-12 w-full" />
        <StudioSkeleton className="h-12 w-full" />
      </div>
    );
  } else if (state.status === "error") {
    content = (
      <StudioErrorState
        title={`Can't load ${title.toLowerCase()}`}
        message={state.error.userMessage}
        onRetry={state.reload}
      />
    );
  } else if (state.data.length === 0) {
    content = (
      <div className="rounded-xl border border-px-plum-700/60 bg-px-plum-700/30 px-4 py-6 text-center">
        <div className="mb-2 flex justify-center text-px-pink">{icon}</div>
        <p className="text-sm font-medium text-white">{emptyTitle}</p>
        <p className="mt-0.5 text-xs text-px-mist">{emptyDescription}</p>
        <StudioButtonLink href={href} variant="secondary" className="mt-3">
          View all
        </StudioButtonLink>
      </div>
    );
  } else {
    content = (
      <div className="space-y-2">
        {state.data.slice(0, 5).map(renderItem)}
        <StudioButtonLink
          href={href}
          variant="ghost"
          className="w-full justify-start text-px-mist"
        >
          View all {title.toLowerCase()}
          <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
        </StudioButtonLink>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
          {icon}
          {title}
        </h2>
      </div>
      {content}
    </div>
  );
}
