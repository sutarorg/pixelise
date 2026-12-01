"use client";

/**
 * Admin users list. Server-side search, status filter, column sort and
 * pagination. Shows only necessary fields — user ID, name, verified email,
 * created date, status, balance and last activity. Never passwords, tokens or
 * private media.
 */

import { Users as UsersIcon } from "lucide-react";
import { adminClient } from "@/lib/admin/client";
import { useAdminList } from "@/lib/admin/use-list";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  AdminToolbar,
  AdminFilterSelect,
} from "@/components/admin/admin-toolbar";
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableTh,
  AdminTableCell,
  SortHeader,
  type SortOrder,
} from "@/components/admin/admin-table";
import { AdminPagination } from "@/components/admin/admin-pagination";
import {
  AdminLoading,
  AdminErrorState,
  AdminEmptyState,
  StatusPill,
} from "@/components/admin/admin-states";
import { formatRelative } from "@/components/admin/admin-format";

export default function AdminUsersPage() {
  const list = useAdminList((query) =>
    adminClient.users(query).then((r) => ({
      items: r.users,
      total: r.total,
      page: r.page,
      pageSize: r.pageSize,
    })),
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <AdminPageHeader
        title="Users"
        description="Registered Pixelise accounts. Search, filter and inspect — balance is shown only where permission allows."
      />

      <AdminToolbar
        search={list.search}
        onSearch={list.onSearch}
        searchPlaceholder="Search by name, email or ID…"
        filters={
          <AdminFilterSelect
            label="Status"
            value={list.statusFilter}
            onChange={list.onStatus}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </AdminFilterSelect>
        }
      />

      <UsersTable list={list} />
    </div>
  );
}

function UsersTable({
  list,
}: {
  list: ReturnType<typeof useAdminList<Awaited<ReturnType<typeof adminClient.users>>["users"][number]>>;
}) {
  if (list.status === "loading") {
    return (
      <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
        <AdminLoading label="Loading users…" lines={6} />
      </div>
    );
  }
  if (list.status === "error") {
    return (
      <AdminErrorState
        title="Can’t load users"
        message={list.error.userMessage}
        onRetry={list.reload}
      />
    );
  }
  if (list.data.items.length === 0) {
    return (
      <AdminEmptyState
        title="No users found"
        description="No accounts match the current search and filters."
        icon={<UsersIcon className="h-6 w-6" aria-hidden="true" />}
      />
    );
  }

  const order = list.order as SortOrder;
  return (
    <div className="space-y-3">
      <AdminTable ariaLabel="Users">
        <AdminTableHead>
          <AdminTableTh>User</AdminTableTh>
          <SortHeader
            label="Created"
            field="createdAt"
            sort={list.sort}
            order={order}
            onSort={list.onSort}
          />
          <AdminTableTh>Status</AdminTableTh>
          <SortHeader
            label="Balance"
            field="credits"
            sort={list.sort}
            order={order}
            onSort={list.onSort}
            align="right"
          />
          <AdminTableTh>Last activity</AdminTableTh>
        </AdminTableHead>
        <AdminTableBody>
          {list.data.items.map((user) => (
            <AdminTableRow key={user.id} href={`/admin/users/${user.id}`}>
              <AdminTableCell>
                <div className="min-w-0">
                  <p className="truncate font-medium text-px-ink">
                    {user.fullName ?? "Unnamed user"}
                  </p>
                  <p className="truncate text-xs text-px-mist">
                    {user.email}
                    {user.emailVerified ? " · verified" : " · unverified"}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-px-mist/70">
                    ID {user.id}
                  </p>
                </div>
              </AdminTableCell>
              <AdminTableCell className="text-px-mist">
                {formatRelative(user.createdAt)}
              </AdminTableCell>
              <AdminTableCell>
                <StatusPill status={user.status} />
              </AdminTableCell>
              <AdminTableCell className="text-right tabular-nums text-px-ink">
                {user.credits}
              </AdminTableCell>
              <AdminTableCell className="text-px-mist">
                {user.lastActivityAt
                  ? formatRelative(user.lastActivityAt)
                  : "—"}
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
