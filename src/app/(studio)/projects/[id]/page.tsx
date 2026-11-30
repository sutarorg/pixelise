"use client";

/**
 * Project detail: settings, script versions (with approval status) and the
 * project's generated videos. Loading, error and 403/404 states are real.
 */

import { useParams } from "next/navigation";
import Link from "next/link";
import { useResource } from "@/lib/studio/use-resource";
import { studioClient } from "@/lib/studio/client";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import {
  StudioErrorState,
  StudioEmptyState,
  StudioSkeleton,
  ProjectStatusBadge,
  VideoStatusBadge,
} from "@/components/studio/studio-states";
import { ArrowLeft, FileText, Film, CheckCircle2, Clock } from "lucide-react";
import type { Project } from "@/lib/studio/models";

type ProjectDetail = Project & {
  scripts: import("@/lib/studio/models").ScriptVersion[];
  generations: import("@/lib/studio/models").Video[];
  settings: import("@/lib/studio/models").ProjectSettings;
};

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const project = useResource(() => studioClient.project(id), [id]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <StudioPageHeader
        title="Project"
        actions={
          <StudioButtonLink href="/projects" variant="ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </StudioButtonLink>
        }
      />

      {project.status === "loading" ? (
        <div className="space-y-4" aria-hidden="true">
          <StudioSkeleton className="h-24 w-full" />
          <StudioSkeleton className="h-32 w-full" />
        </div>
      ) : project.status === "error" ? (
        <StudioErrorState
          title={
            project.error.code === "not_found" || project.error.code === "forbidden"
              ? "Project not available"
              : "Can't load this project"
          }
          message={project.error.userMessage}
          onRetry={project.reload}
          action={
            <StudioButtonLink href="/projects" variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to projects
            </StudioButtonLink>
          }
        />
      ) : (
        <ProjectContent project={project.data.project} />
      )}
    </div>
  );
}

function ProjectContent({ project }: { project: ProjectDetail }) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-semibold text-white">
              {project.name}
            </h1>
            <p className="mt-0.5 text-sm text-px-mist">
              {project.productName}
            </p>
          </div>
          <ProjectStatusBadge status={project.status} />
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <Stat label="Objective" value={project.settings.objective} />
          <Stat label="Format" value={project.settings.format} />
          <Stat label="Language" value={project.settings.language} />
        </dl>
      </div>

      <section>
        <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-white">
          <FileText className="h-4 w-4 text-px-pink" aria-hidden="true" />
          Scripts
        </h2>
        {project.scripts.length === 0 ? (
          <StudioEmptyState
            title="No scripts yet"
            description="Generate a script from the create wizard to see versions here."
          />
        ) : (
          <ul className="space-y-2">
            {project.scripts.map((script) => (
              <li
                key={script.id}
                className="rounded-xl border border-px-plum-700/60 bg-px-plum-700/40 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-white">
                    Version {script.version}
                    {script.label ? ` · ${script.label}` : ""}
                  </p>
                  {script.approved ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Approved
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-px-mist">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Not approved
                    </span>
                  )}
                </div>
                <p className="mt-2 line-clamp-2 whitespace-pre-wrap text-xs text-px-mist">
                  {script.script.spoken}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-white">
          <Film className="h-4 w-4 text-px-pink" aria-hidden="true" />
          Generations
        </h2>
        {project.generations.length === 0 ? (
          <StudioEmptyState
            title="No videos yet"
            description="Approve a script and generate to create videos for this project."
            icon={<Film className="h-7 w-7" aria-hidden="true" />}
          />
        ) : (
          <ul className="space-y-2">
            {project.generations.map((video) => (
              <li key={video.id}>
                <Link
                  href={`/videos/${video.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-px-plum-700/60 bg-px-plum-700/40 px-4 py-3 transition-colors hover:bg-px-plum-700/70"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {video.durationSeconds}s · {video.resolution}
                    </p>
                    <p className="truncate text-xs text-px-mist">
                      {new Date(video.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <VideoStatusBadge status={video.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-px-plum-700/60 bg-px-plum-800/40 p-3">
      <dt className="text-xs font-medium uppercase tracking-wide text-px-mist">
        {label}
      </dt>
      <dd className="mt-1 capitalize text-sm text-white">{value}</dd>
    </div>
  );
}
