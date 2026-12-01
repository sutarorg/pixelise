"use client";

/**
 * Admin generations — the video generation job queue / monitor. Filter by
 * status (queued, submitting, submitted, processing, downloading, storing,
 * completed, failed, submission_unknown, needs_review), search by generation
 * ID, user ID, provider request ID and project ID. Shows timestamps, duration,
 * resolution, model, attempt count, credit hold state and last error.
 */

import { Gauge } from "lucide-react";
import { adminClient } from "@/lib/admin/client";
import { useAdminList } from "@/lib/admin/use-list";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminToolbar, AdminFilterSelect } from "@/components/admin/admin-toolbar";
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableTh,
  AdminTableCell,
} from "@/components/admin/admin-table";
import { AdminPagination } from "@/components/admin/admin-pagination";
import {
  AdminLoading,
  AdminErrorState,
  AdminEmptyState,
  StatusPill,
} from "@/components/admin/admin-states";
import { formatDuration } from "@/components/admin/admin-format";

const STATUS_OPTIONS = [
  "queued",
  "submitting",
  "submitted",
  "processing",
  "downloading",
  "storing",
  "completed",
  "failed",
  "submission_unknown",
  "needs_review",
];

export default function AdminGenerationsPage() {
  const list = useAdminList((query) =>
    adminClient.generations(query).then((r) => ({
      items: r.generations,
      total: r.total,
      page: r.page,
      pageSize: r.pageSize,
    })),
    { initialStatus: "" },
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <AdminPageHeader
        title="Generations"
        description="Video generation job queue and monitor. Search by generation, user, provider request or project ID."
      />

      <AdminToolbar
        search={list.search}
        onSearch={list.onSearch}
        searchPlaceholder="Search generation / user / provider / project…"
        filters={
          <AdminFilterSelect label="Status" value={list.statusFilter} onChange={list.onStatus}>
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {labelFor(s)}
              </option>
            ))}
          </AdminFilterSelect>
        }
      />

      <GenerationsTable list={list} />
    </div>
  );
}

function GenerationsTable({
  list,
}: {
  list: ReturnType<typeof useAdminList<Awaited<ReturnType<typeof adminClient.generations>>["generations"][number]>>;
}) {
  if (list.status === "loading") {
    return (
      <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
        <AdminLoading label="Loading generations…" lines={6} />
      </div>
    );
  }
  if (list.status === "error") {
    return (
      <AdminErrorState
        title="Can’t load generations"
        message={list.error.userMessage}
        onRetry={list.reload}
      />
    );
  }
  if (list.data.items.length === 0) {
    return (
      <AdminEmptyState
        title="No generations"
        description="No generation jobs match the current search and filters."
        icon={<Gauge className="h-6 w-6" aria-hidden="true" />}
      />
    );
  }

  return (
    <div className="space-y-3">
      <AdminTable ariaLabel="Generations">
        <AdminTableHead>
          <AdminTableTh>Generation</AdminTableTh>
          <AdminTableTh>User</AdminTableTh>
          <AdminTableTh>Status</AdminTableTh>
          <AdminTableTh>Model</AdminTableTh>
          <AdminTableCell header className="text-right">Attempts</AdminTableCell>
          <AdminTableTh>Credits</AdminTableTh>
          <AdminTableTh>Last error</AdminTableTh>
        </AdminTableHead>
        <AdminTableBody>
          {list.data.items.map((g) => (
            <AdminTableRow key={g.id} href={`/admin/generations/${g.id}`}>
              <AdminTableCell>
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-medium text-px-ink">
                    {g.id.slice(0, 12)}
                  </p>
                  <p className="truncate text-[11px] text-px-mist">
                    {g.providerRequestId ? `provider ${g.providerRequestId.slice(0, 12)}` : "no provider id"}
                  </p>
                </div>
              </AdminTableCell>
              <AdminTableCell className="text-px-mist">
                {g.userName ?? g.userId}
              </AdminTableCell>
              <AdminTableCell>
                <StatusPill status={g.status} />
              </AdminTableCell>
              <AdminTableCell className="text-px-mist">
                {g.resolution} · {g.model.split("/").pop()}
              </AdminTableCell>
              <AdminTableCell className="text-right tabular-nums text-px-ink">
                {g.attemptCount}
              </AdminTableCell>
              <AdminTableCell>
                <StatusPill status={g.creditState} />
              </AdminTableCell>
              <AdminTableCell>
                {g.error ? (
                  <span className="line-clamp-1 text-xs text-destructive" title={g.error}>
                    {g.error}
                  </span>
                ) : (
                  <span className="text-xs text-px-mist">
                    {g.durationSeconds ? formatDuration(g.durationSeconds) : "—"}
                  </span>
                )}
              </AdminTableCell>
            </AdminTableRow>
          ))}
        </AdminTableBody>
      </AdminTable>
      <AdminPagination
        page={list.data.page}
        pageSize={list.data.pageSize}
        total={list.data.total}
        onPageChange={list.setPage}
      />
    </div>
  );
}

function labelFor(status: string): string {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
