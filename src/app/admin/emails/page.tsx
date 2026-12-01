"use client";

/**
 * Admin email outbox. Queued / sent / failed delivery status with template,
 * recipient, provider event ID, provider message ID, attempt count and last
 * error. No message secrets or body content are exposed. Failed deliveries can
 * be retried.
 */

import { useState } from "react";
import { Mail, RotateCw, Loader2 } from "lucide-react";
import { adminClient, AdminError } from "@/lib/admin/client";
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
import { Button } from "@/components/ui/button";
import {
  AdminLoading,
  AdminErrorState,
  AdminEmptyState,
  StatusPill,
} from "@/components/admin/admin-states";
import { formatDate, maskEmail } from "@/components/admin/admin-format";

const STATUS_OPTIONS = ["queued", "sent", "failed"];

export default function AdminEmailsPage() {
  const list = useAdminList((query) =>
    adminClient.emails(query).then((r) => ({
      items: r.emails,
      total: r.total,
      page: r.page,
      pageSize: r.pageSize,
    })),
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <AdminPageHeader
        title="Email outbox"
        description="Outbound email delivery status. Message bodies and secrets are never shown."
      />

      <AdminToolbar
        search={list.search}
        onSearch={list.onSearch}
        searchPlaceholder="Search by recipient or template…"
        filters={
          <AdminFilterSelect label="Status" value={list.statusFilter} onChange={list.onStatus}>
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </AdminFilterSelect>
        }
      />

      <EmailsTable list={list} />
    </div>
  );
}

function EmailsTable({
  list,
}: {
  list: ReturnType<typeof useAdminList<Awaited<ReturnType<typeof adminClient.emails>>["emails"][number]>>;
}) {
  if (list.status === "loading") {
    return (
      <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
        <AdminLoading label="Loading emails…" lines={6} />
      </div>
    );
  }
  if (list.status === "error") {
    return (
      <AdminErrorState
        title="Can’t load emails"
        message={list.error.userMessage}
        onRetry={list.reload}
      />
    );
  }
  if (list.data.items.length === 0) {
    return (
      <AdminEmptyState
        title="No emails"
        description="No outbound emails match the current search and filters."
        icon={<Mail className="h-6 w-6" aria-hidden="true" />}
      />
    );
  }

  return (
    <div className="space-y-3">
      <AdminTable ariaLabel="Email outbox">
        <AdminTableHead>
          <AdminTableTh>Template</AdminTableTh>
          <AdminTableTh>Recipient</AdminTableTh>
          <AdminTableTh>Status</AdminTableTh>
          <AdminTableTh>Provider</AdminTableTh>
          <AdminTableCell header className="text-right">Attempts</AdminTableCell>
          <AdminTableTh>Last error</AdminTableTh>
          <AdminTableTh>Date</AdminTableTh>
          <AdminTableTh>Actions</AdminTableTh>
        </AdminTableHead>
        <AdminTableBody>
          {list.data.items.map((email) => (
            <EmailRow key={email.id} email={email} onRetry={() => list.reload()} />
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

function EmailRow({
  email,
  onRetry,
}: {
  email: Awaited<ReturnType<typeof adminClient.emails>>["emails"][number];
  onRetry: () => void;
}) {
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function retry() {
    setRetrying(true);
    setError(null);
    try {
      await adminClient.retryEmail(email.id);
      onRetry();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t retry.");
    } finally {
      setRetrying(false);
    }
  }

  return (
    <AdminTableRow>
      <AdminTableCell className="font-medium text-px-ink">{email.template}</AdminTableCell>
      <AdminTableCell className="text-px-mist">{maskEmail(email.recipient)}</AdminTableCell>
      <AdminTableCell><StatusPill status={email.status} /></AdminTableCell>
      <AdminTableCell>
        <div className="text-xs text-px-ink">
          {email.eventId ? (
            <span className="font-mono">{email.eventId.slice(0, 12)}</span>
          ) : (
            <span className="text-px-mist">—</span>
          )}
        </div>
        {email.providerId ? (
          <p className="truncate text-[11px] text-px-mist">{email.providerId.slice(0, 12)}</p>
        ) : null}
      </AdminTableCell>
      <AdminTableCell className="text-right tabular-nums text-px-ink">{email.attemptCount}</AdminTableCell>
      <AdminTableCell>
        {email.error ? (
          <span className="line-clamp-1 text-xs text-destructive" title={email.error}>
            {email.error}
          </span>
        ) : (
          <span className="text-xs text-px-mist">—</span>
        )}
      </AdminTableCell>
      <AdminTableCell className="text-px-mist">{formatDate(email.createdAt)}</AdminTableCell>
      {email.status === "failed" ? (
        <AdminTableCell>
          <div className="space-y-1">
            <Button size="sm" variant="outline" disabled={retrying} onClick={retry}>
              {retrying ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RotateCw className="h-4 w-4" aria-hidden="true" />
              )}
              Retry
            </Button>
            {error ? (
              <span className="block text-[11px] text-destructive">{error}</span>
            ) : null}
          </div>
        </AdminTableCell>
      ) : null}
    </AdminTableRow>
  );
}
