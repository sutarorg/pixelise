"use client";

/**
 * Projects list: the user's real projects with search and status filter.
 * Loading, empty and error states are real. No fabricated projects.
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
  ProjectStatusBadge,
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
import { Sparkles, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/studio/models";

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const projects = useResource(
    () =>
      studioClient.projects({
        search: search.trim() || undefined,
        status: status === "all" ? undefined : status,
      }),
    [search, status],
  );

  return (
    <div className="mx-auto w-full max-w-4xl">
      <StudioPageHeader
        title="Projects"
        description="Each project groups a product with its scripts and generated videos."
        actions={
          <StudioButtonLink href="/create">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            New project
          </StudioButtonLink>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <Label htmlFor="project-search" className="mb-1.5 block">
            Search
          </Label>
          <Input
            id="project-search"
            type="search"
            placeholder="Search projects"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="project-status" className="mb-1.5 block">
            Status
          </Label>
          <Select value={status} onValueChange={(value) => setStatus(value ?? "all")}>
            <SelectTrigger id="project-status" className="w-full sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="generating">Generating</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {projects.status === "loading" ? (
        <div className="space-y-3" aria-hidden="true">
          <StudioSkeleton className="h-20 w-full" />
          <StudioSkeleton className="h-20 w-full" />
        </div>
      ) : projects.status === "error" ? (
        <StudioErrorState
          title="Can't load your projects"
          message={projects.error.userMessage}
          onRetry={projects.reload}
        />
      ) : projects.data.projects.length === 0 ? (
        <StudioEmptyState
          title={search ? "No projects match your search" : "No projects yet"}
          description={
            search
              ? "Try a different search term or clear the filters."
              : "Start a new ad — it will be saved as a project you can return to."
          }
          icon={<Sparkles className="h-7 w-7" aria-hidden="true" />}
          action={
            <StudioButtonLink
              href="/create"
              onClick={() => {
                setSearch("");
                setStatus("all");
              }}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              New project
            </StudioButtonLink>
          }
        />
      ) : (
        <ul className="space-y-2">
          {projects.data.projects.map((project) => (
            <ProjectRow key={project.id} project={project} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ProjectRow({ project }: { project: Project }) {
  return (
    <li>
      <Link
        href={`/projects/${project.id}`}
        className="group flex items-center justify-between gap-3 rounded-xl border border-px-plum-700/60 bg-px-plum-700/40 px-4 py-3 transition-colors hover:bg-px-plum-700/70"
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">
            {project.name}
          </p>
          <p className="truncate text-xs text-px-mist">
            {project.productName} · {project.generations} generations
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ProjectStatusBadge status={project.status} />
          <ArrowUpRight className="h-4 w-4 text-px-mist transition-colors group-hover:text-white" aria-hidden="true" />
        </div>
      </Link>
    </li>
  );
}
