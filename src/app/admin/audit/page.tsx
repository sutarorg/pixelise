"use client";

/**
 * Admin audit log — every state-changing action (who, what, when, where) in a
 * single searchable, filterable, paginated table. This is the audit trail that
 * backs moderation, credit adjustments, testimonial verification, suspensions
 * and refunds.
 */

import { ScrollText } from "lucide-react";
import { adminClient } from "@/lib/admin/client";
import { useAdminList } from "@/lib/admin/use-list";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminToolbar } from "@/components/admin/admin-toolbar";
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableTh,
  AdminTableCell,
} from "@/components/admin/admin-table";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminLoading, AdminErrorState, AdminEmptyState } from "@/components/admin/admin-states";
import { formatDateTime } from "@/components/admin/admin-format";

export default function AdminAuditPage() {
  const list = useAdminList((query) =>
    adminClient.audit(query).then((r) => ({
      items: r.entries,
      total: r.total,
      page: r.page,
      pageSize: r.pageSize,
    })),
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <AdminPageHeader
        title="Audit log"
        description="Every state-changing admin action: who, what, where and when."
      />

      <AdminToolbar
        search={list.search}
        onSearch={list.onSearch}
        searchPlaceholder="Search actor, action or resource…"
      />

      {list.status === "loading" ? (
        <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
          <AdminLoading label="Loading audit log…" lines={6} />
        </div>
      ) : list.status === "error" ? (
        <AdminErrorState
          title="Can’t load audit log"
          message={list.error.userMessage}
          onRetry={list.reload}
        />
      ) : list.data.items.length === 0 ? (
        <AdminEmptyState
          title="No audit entries"
          description="No actions have been recorded in the audit trail yet."
          icon={<ScrollText className="h-6 w-6" aria-hidden="true" />}
        />
      ) : (
        <div className="space-y-3">
          <AdminTable ariaLabel="Audit log">
            <AdminTableHead>
              <AdminTableTh>Actor</AdminTableTh>
              <AdminTableTh>Action</AdminTableTh>
                  <AdminTableTh>Resource</AdminTableTh>
                  <AdminTableTh>Detail</AdminTableTh>
                  <AdminTableTh>IP</AdminTableTh>
                  <AdminTableTh>When</AdminTableTh>
                </AdminTableHead>
                <AdminTableBody>
                  {list.data.items.map((entry) => (
                    <AdminTableRow key={entry.id}>
                      <AdminTableCell className="font-medium text-px-ink">{entry.actor}</AdminTableCell>
                      <AdminTableCell>
                        <code className="text-xs text-px-magenta">{entry.action}</code>
                      </AdminTableCell>
                      <AdminTableCell className="text-px-mist">
                        <span className="font-mono text-xs">{entry.resource}</span>
                        {entry.resourceId ? (
                          <span className="block text-[11px] text-px-mist">{entry.resourceId}</span>
                        ) : null}
                      </AdminTableCell>
                      <AdminTableCell className="text-xs text-px-ink">
                        <span className="line-clamp-1">{entry.detail}</span>
                      </AdminTableCell>
                  <AdminTableCell className="font-mono text-xs text-px-mist">
                    {entry.ip ?? "—"}
                  </AdminTableCell>
                  <AdminTableCell className="text-px-mist">{formatDateTime(entry.createdAt)}</AdminTableCell>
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
      )}
    </div>
  );
}
