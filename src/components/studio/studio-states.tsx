"use client";

/**
 * Shared Studio content states: loading skeletons, empty states, honest error
 * states and status badges. Every list/detail page in the Studio uses these so
 * loading, empty and error all look intentional and never invent data.
 */

import { useId, type ReactNode } from "react";
import { AlertTriangle, Loader2, RefreshCw, Inbox, Video as VideoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { JobStatus, Project, PurchaseStatus } from "@/lib/studio/models";

/* ------------------------------------------------------------------ loading */

/** A single skeleton line / block. */
export function StudioSkeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-px-plum-700/40 ${className}`}
      aria-hidden="true"
    />
  );
}

/** Full-page loading state shown while a page's first data resolves. */
export function StudioLoading({
  label = "Loading…",
  lines = 4,
}: {
  label?: string;
  lines?: number;
}) {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <p className="text-sm text-px-mist">{label}</p>
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, index) => (
          <StudioSkeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- empty */

export type EmptyStateProps = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
};

export function StudioEmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-px-plum-700/60 bg-px-plum-700/30 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-px-plum-800 text-px-pink">
        {icon ?? <Inbox className="h-7 w-7" aria-hidden="true" />}
      </div>
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-px-mist">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

/* -------------------------------------------------------------------- error */

/**
 * Honest error state. Shows the message returned by the API (mapped by the
 * client) and offers a retry and a way back. Never a fabricated record.
 */
export function StudioErrorState({
  message,
  onRetry,
  title = "Couldn’t load this",
  action,
}: {
  message?: string;
  onRetry?: () => void;
  title?: string;
  action?: ReactNode;
}) {
  const headingId = useId();
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-destructive/40 bg-destructive/10 px-6 py-12 text-center"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/20 text-destructive">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 id={headingId} className="font-display text-lg font-semibold text-white">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-px-mist">
        {message ?? "Something went wrong. Try again in a moment."}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry ? (
          <Button variant="secondary" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        ) : null}
        {action}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- status */

const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  queued: "Queued",
  running: "Generating",
  completed: "Completed",
  failed: "Failed",
  needs_review: "Needs review",
};

const JOB_STATUS_TONE: Record<JobStatus, string> = {
  queued: "border-px-mist/40 bg-px-plum-700/50 text-px-mist",
  running: "border-px-pink/40 bg-px-pink/15 text-px-pink",
  completed: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
  failed: "border-destructive/40 bg-destructive/15 text-destructive",
  needs_review: "border-amber-400/40 bg-amber-500/15 text-amber-300",
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${JOB_STATUS_TONE[status]}`}
    >
      {status === "running" ? (
        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
      ) : null}
      {JOB_STATUS_LABELS[status]}
    </span>
  );
}

export function VideoStatusBadge({ status }: { status: JobStatus }) {
  return <JobStatusBadge status={status} />;
}

const PROJECT_STATUS_LABELS: Record<Project["status"], string> = {
  draft: "Draft",
  generating: "Generating",
  completed: "Completed",
  failed: "Failed",
};

const PROJECT_STATUS_TONE: Record<Project["status"], string> = {
  draft: "border-px-mist/40 bg-px-plum-700/50 text-px-mist",
  generating: "border-px-pink/40 bg-px-pink/15 text-px-pink",
  completed: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
  failed: "border-destructive/40 bg-destructive/15 text-destructive",
};

export function ProjectStatusBadge({ status }: { status: Project["status"] }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${PROJECT_STATUS_TONE[status]}`}
    >
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}

const PURCHASE_STATUS_LABEL: Record<PurchaseStatus, string> = {
  pending: "Processing",
  succeeded: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

const PURCHASE_STATUS_TONE: Record<PurchaseStatus, string> = {
  pending: "border-amber-400/40 bg-amber-500/15 text-amber-300",
  succeeded: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
  failed: "border-destructive/40 bg-destructive/15 text-destructive",
  refunded: "border-px-mist/40 bg-px-plum-700/50 text-px-mist",
};

export function PurchaseStatusBadge({ status }: { status: PurchaseStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${PURCHASE_STATUS_TONE[status]}`}
    >
      {PURCHASE_STATUS_LABEL[status]}
    </span>
  );
}

/* -------------------------------------------------------------------- empty lists */

export function VideoEmptyState({
  onCreate,
}: {
  onCreate?: () => void;
}) {
  return (
    <StudioEmptyState
      title="No videos yet"
      description="Generate your first ad from the create wizard. Your finished videos will appear here."
      action={
        onCreate ? (
          <Button onClick={onCreate}>Create ad</Button>
        ) : undefined
      }
      icon={<VideoIcon className="h-7 w-7" aria-hidden="true" />}
    />
  );
}

export function ProjectEmptyState({ onCreate }: { onCreate?: () => void }) {
  return (
    <StudioEmptyState
      title="No projects yet"
      description="A project groups a product with its scripts and generated videos."
      action={onCreate ? <Button onClick={onCreate}>New project</Button> : undefined}
    />
  );
}
