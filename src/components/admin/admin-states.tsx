"use client";

/**
 * Shared admin content states and status badges.
 *
 * The admin canvas is a restrained white/pale operations console, so these
 * states use a light palette (dark plum-ink text on white cards) with the
 * magenta accent reserved for selected actions and status highlights. Every
 * list/detail page uses these so loading, empty and error all look intentional
 * and never invent data or metrics.
 */

import { useId, type ReactNode } from "react";
import {
  AlertTriangle,
  Loader2,
  RefreshCw,
  Inbox,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";

/* ------------------------------------------------------------------ loading */

export function AdminSkeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-px-plum-700/10 ${className}`}
      aria-hidden="true"
    />
  );
}

export function AdminLoading({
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
          <AdminSkeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- empty */

export type AdminEmptyStateProps = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
};

export function AdminEmptyState({ title, description, action, icon }: AdminEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-px-plum-700/10 bg-px-plum-700/5 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-px-plum-700/10 text-px-plum">
        {icon ?? <Inbox className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h3 className="font-display text-base font-semibold text-px-ink">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-px-mist">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/* -------------------------------------------------------------------- error */

export function AdminErrorState({
  message,
  onRetry,
  title = "Couldn’t load this",
  action,
  forbidden,
}: {
  message?: string;
  onRetry?: () => void;
  title?: string;
  action?: ReactNode;
  forbidden?: boolean;
}) {
  const headingId = useId();
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-10 text-center"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
        {forbidden ? (
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        ) : (
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        )}
      </div>
      <h3 id={headingId} className="font-display text-base font-semibold text-px-ink">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-px-mist">
        {message ?? "Something went wrong. Try again in a moment."}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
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

/** Full-page forbidden state — admin authorization is enforced server-side. */
export function AdminForbiddenState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <AdminErrorState
        forbidden
        title="Access restricted"
        message={
          message ??
          "You don’t have admin access to this console. Authorization is enforced by the server."
        }
        onRetry={onRetry}
      />
    </div>
  );
}

/* -------------------------------------------------------------------- status */

type Tone =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "accent"
  | "info";

const TONE_CLASS: Record<Tone, string> = {
  neutral: "border-px-plum-700/20 bg-px-plum-700/8 text-px-ink",
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
  warning: "border-amber-500/30 bg-amber-500/10 text-amber-700",
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
  accent: "border-px-pink/30 bg-px-pink/10 text-px-magenta",
  info: "border-px-magenta/30 bg-px-magenta/10 text-px-magenta",
};

export function StatusBadge({
  tone,
  children,
  dot = false,
}: {
  tone: Tone;
  children: ReactNode;
  dot?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_CLASS[tone]}`}
    >
      {dot ? (
        <span className={`size-1.5 rounded-full ${TONE_CLASS[tone].split(" ").pop()}`} aria-hidden="true" />
      ) : null}
      {children}
    </span>
  );
}

/** Maps a status string to a label + tone for a generic status badge. */
export function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; tone: Tone }> = {
    // generation / job
    queued: { label: "Queued", tone: "neutral" },
    submitting: { label: "Submitting", tone: "info" },
    submitted: { label: "Submitted", tone: "info" },
    processing: { label: "Processing", tone: "info" },
    downloading: { label: "Downloading", tone: "info" },
    storing: { label: "Storing", tone: "info" },
    completed: { label: "Completed", tone: "success" },
    succeeded: { label: "Succeeded", tone: "success" },
    failed: { label: "Failed", tone: "danger" },
    submission_unknown: { label: "Submission unknown", tone: "warning" },
    needs_review: { label: "Needs review", tone: "warning" },
    running: { label: "Running", tone: "info" },
    // user / account
    active: { label: "Active", tone: "success" },
    suspended: { label: "Suspended", tone: "danger" },
    // product moderation
    approved: { label: "Approved", tone: "success" },
    pending: { label: "Pending", tone: "warning" },
    rejected: { label: "Rejected", tone: "danger" },
    // payments
    refunded: { label: "Refunded", tone: "neutral" },
    disputed: { label: "Disputed", tone: "warning" },
    // credits / fulfillment
    reserved: { label: "Reserved", tone: "warning" },
    captured: { label: "Captured", tone: "success" },
    released: { label: "Released", tone: "neutral" },
    none: { label: "None", tone: "neutral" },
    fulfilled: { label: "Fulfilled", tone: "success" },
    fulfilled_pending: { label: "Pending", tone: "warning" },
    // emails
    sent: { label: "Sent", tone: "success" },
    // creators / examples
    published: { label: "Published", tone: "success" },
    unpublished: { label: "Unpublished", tone: "neutral" },
    draft: { label: "Draft", tone: "neutral" },
    ready: { label: "Ready", tone: "success" },
    portrait_pending: { label: "Portrait pending", tone: "warning" },
    asset_missing: { label: "Asset missing", tone: "danger" },
    // testimonials
    verified: { label: "Verified", tone: "success" },
    pending_verification: { label: "Pending verification", tone: "warning" },
    // misc
    open: { label: "Open", tone: "warning" },
    lost: { label: "Loss", tone: "danger" },
    won: { label: "Won", tone: "success" },
    partial: { label: "Partial", tone: "warning" },
  };
  const entry = map[status] ?? { label: status, tone: "neutral" as Tone };
  return (
    <StatusBadge tone={entry.tone} dot>
      {entry.label}
    </StatusBadge>
  );
}

/** Animated spinner badge for in-flight states. */
export function PendingBadge({ label }: { label: string }) {
  return (
    <StatusBadge tone="info">
      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
      {label}
    </StatusBadge>
  );
}
