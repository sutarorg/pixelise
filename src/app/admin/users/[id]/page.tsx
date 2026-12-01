"use client";

/**
 * Admin user detail. Profile and verified-email state, the user's products,
 * projects and video jobs, purchases and credit ledger. Support notes are
 * shown only if the backend implements a secure notes feature. Suspend /
 * unsuspend controls are shown only when the backend policy supports them.
 *
 * Never exposes passwords, auth tokens or private image/video content.
 */

import { useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  MailCheck,
  MailX,
  FolderPlus,
  Folder,
  Film,
  Receipt,
  Coins,
  NotepadText,
  UserMinus,
  UserPlus,
  Loader2,
} from "lucide-react";
import { adminClient, AdminError } from "@/lib/admin/client";
import { useResource } from "@/lib/admin/use-resource";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminButtonLink } from "@/components/admin/admin-button-link";
import { Button } from "@/components/ui/button";
import {
  AdminLoading,
  AdminErrorState,
  AdminEmptyState,
  StatusPill,
} from "@/components/admin/admin-states";
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableTh,
  AdminTableCell,
} from "@/components/admin/admin-table";
import {
  formatDate,
  formatDateTime,
  formatRelative,
  formatPaise,
} from "@/components/admin/admin-format";

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = params.id;
  const state = useResource(() => adminClient.user(userId), [userId]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [acting, setActing] = useState(false);

  async function toggleSuspend() {
    if (state.status !== "success") return;
    setActing(true);
    setActionError(null);
    try {
      if (state.data.status === "suspended") {
        await adminClient.unsuspendUser(userId);
      } else {
        await adminClient.suspendUser(userId);
      }
      state.reload();
    } catch (cause) {
      setActionError(
        cause instanceof AdminError ? cause.userMessage : "Couldn’t update the user.",
      );
    } finally {
      setActing(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <AdminButtonLink
        href="/admin/users"
        variant="ghost"
        size="sm"
        className="mb-4 -ml-2 text-px-mist"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to users
      </AdminButtonLink>

      <AdminPageHeader
        title="User detail"
        description="Profile, activity, purchases and credit ledger for this account."
      />

      {state.status === "loading" ? (
        <AdminLoading label="Loading user…" lines={6} />
      ) : state.status === "error" ? (
        <AdminErrorState
          title="Can’t load this user"
          message={state.error.userMessage}
          onRetry={state.reload}
        />
      ) : (
        <UserDetail
          user={state.data}
          onToggleSuspend={toggleSuspend}
          acting={acting}
        />
      )}

      {actionError ? (
        <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {actionError}
        </p>
      ) : null}
    </div>
  );
}

function UserDetail({
  user,
  onToggleSuspend,
  acting,
}: {
  user: Awaited<ReturnType<typeof adminClient.user>>;
  onToggleSuspend: () => void;
  acting: boolean;
}) {
  const isSuspended = user.status === "suspended";
  return (
    <div className="space-y-6">
      {/* Profile + verified email */}
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-px-ink">
              Profile
            </h2>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <DetailRow label="Name" value={user.fullName ?? "Unnamed"} />
              <DetailRow label="Business" value={user.businessName ?? "—"} />
              <DetailRow label="Email" value={user.email} />
              <DetailRow
                label="Email verified"
                value={
                  user.emailVerified ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600">
                      <MailCheck className="h-4 w-4" aria-hidden="true" />
                      Yes
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-600">
                      <MailX className="h-4 w-4" aria-hidden="true" />
                      No
                    </span>
                  )
                }
              />
              <DetailRow label="Status" value={<StatusPill status={user.status} />} />
              <DetailRow label="Balance" value={`${user.credits} credits`} />
              <DetailRow label="Created" value={formatDate(user.createdAt)} />
              <DetailRow
                label="Last activity"
                value={user.lastActivityAt ? formatRelative(user.lastActivityAt) : "—"}
              />
            </div>
          </div>
          <div className="shrink-0">
            <Button
              variant={isSuspended ? "default" : "outline"}
              size="sm"
              disabled={acting}
              onClick={onToggleSuspend}
            >
              {acting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : isSuspended ? (
                <UserPlus className="h-4 w-4" aria-hidden="true" />
              ) : (
                <UserMinus className="h-4 w-4" aria-hidden="true" />
              )}
              {isSuspended ? "Unsuspend" : "Suspend"}
            </Button>
            <p className="mt-1.5 text-[11px] text-px-mist">
              Enforced by backend policy; creates an audit record.
            </p>
          </div>
        </div>
      </section>

      {/* Products */}
      <Section
        icon={<FolderPlus className="h-4 w-4" aria-hidden="true" />}
        title="Products"
        count={user.products.length}
      >
        {user.products.length === 0 ? (
          <AdminEmptyState title="No products" description="This user hasn’t added any products yet." />
        ) : (
          <AdminTable ariaLabel="User products">
            <AdminTableHead>
              <AdminTableTh>Product</AdminTableTh>
              <AdminTableTh>Category</AdminTableTh>
              <AdminTableTh>Status</AdminTableTh>
            </AdminTableHead>
            <AdminTableBody>
              {user.products.map((p) => (
                <AdminTableRow key={p.id} href={`/admin/products`}>
                  <AdminTableCell className="font-medium text-px-ink">
                    {p.name}
                  </AdminTableCell>
                  <AdminTableCell className="text-px-mist">{p.category}</AdminTableCell>
                  <AdminTableCell>
                    <StatusPill status={p.status} />
                  </AdminTableCell>
                </AdminTableRow>
              ))}
            </AdminTableBody>
          </AdminTable>
        )}
      </Section>

      {/* Projects */}
      <Section
        icon={<Folder className="h-4 w-4" aria-hidden="true" />}
        title="Projects"
        count={user.projects.length}
      >
        {user.projects.length === 0 ? (
          <AdminEmptyState title="No projects" description="This user hasn’t started any projects." />
        ) : (
          <AdminTable ariaLabel="User projects">
            <AdminTableHead>
              <AdminTableTh>Project</AdminTableTh>
              <AdminTableTh>Product</AdminTableTh>
              <AdminTableTh>Status</AdminTableTh>
            </AdminTableHead>
            <AdminTableBody>
              {user.projects.map((p) => (
                <AdminTableRow key={p.id}>
                  <AdminTableCell className="font-medium text-px-ink">
                    {p.name}
                  </AdminTableCell>
                  <AdminTableCell className="text-px-mist">{p.productName}</AdminTableCell>
                  <AdminTableCell>
                    <StatusPill status={p.status} />
                  </AdminTableCell>
                </AdminTableRow>
              ))}
            </AdminTableBody>
          </AdminTable>
        )}
      </Section>

      {/* Videos / generations */}
      <Section
        icon={<Film className="h-4 w-4" aria-hidden="true" />}
        title="Video jobs"
        count={user.videos.length}
      >
        {user.videos.length === 0 ? (
          <AdminEmptyState title="No video jobs" description="No generated videos for this user." />
        ) : (
          <AdminTable ariaLabel="User video jobs">
            <AdminTableHead>
              <AdminTableTh>Video</AdminTableTh>
              <AdminTableTh>Resolution</AdminTableTh>
              <AdminTableTh>Status</AdminTableTh>
              <AdminTableTh>Created</AdminTableTh>
            </AdminTableHead>
            <AdminTableBody>
              {user.videos.map((v) => (
                <AdminTableRow key={v.id}>
                  <AdminTableCell className="font-medium text-px-ink">
                    {v.id.slice(0, 10)}
                  </AdminTableCell>
                  <AdminTableCell className="text-px-mist">
                    {v.resolution} · {v.aspectRatio}
                  </AdminTableCell>
                  <AdminTableCell>
                    <StatusPill status={v.status} />
                  </AdminTableCell>
                  <AdminTableCell className="text-px-mist">
                    {formatDate(v.createdAt)}
                  </AdminTableCell>
                </AdminTableRow>
              ))}
            </AdminTableBody>
          </AdminTable>
        )}
      </Section>

      {/* Purchases */}
      <Section
        icon={<Receipt className="h-4 w-4" aria-hidden="true" />}
        title="Purchases"
        count={user.purchases.length}
      >
        {user.purchases.length === 0 ? (
          <AdminEmptyState title="No purchases" description="No credit purchases by this user." />
        ) : (
          <AdminTable ariaLabel="User purchases">
            <AdminTableHead>
              <AdminTableTh>Package</AdminTableTh>
              <AdminTableTh>Amount</AdminTableTh>
              <AdminTableTh>Status</AdminTableTh>
              <AdminTableTh>Date</AdminTableTh>
            </AdminTableHead>
            <AdminTableBody>
              {user.purchases.map((p) => (
                <AdminTableRow key={p.id}>
                  <AdminTableCell className="font-medium text-px-ink">
                    {p.packageName}
                  </AdminTableCell>
                  <AdminTableCell className="tabular-nums text-px-ink">
                    {formatPaise(p.amountPaise)}
                  </AdminTableCell>
                  <AdminTableCell>
                    <StatusPill status={p.status} />
                  </AdminTableCell>
                  <AdminTableCell className="text-px-mist">
                    {formatDate(p.createdAt)}
                  </AdminTableCell>
                </AdminTableRow>
              ))}
            </AdminTableBody>
          </AdminTable>
        )}
      </Section>

      {/* Credit ledger */}
      <Section
        icon={<Coins className="h-4 w-4" aria-hidden="true" />}
        title="Credit ledger"
        count={user.ledger.length}
      >
        {user.ledger.length === 0 ? (
          <AdminEmptyState title="No ledger entries" description="No credit movements recorded." />
        ) : (
          <AdminTable ariaLabel="User credit ledger">
            <AdminTableHead>
              <AdminTableTh>Type</AdminTableTh>
              <AdminTableCell header className="text-right">Amount</AdminTableCell>
              <AdminTableCell header className="text-right">Balance after</AdminTableCell>
              <AdminTableTh>Date</AdminTableTh>
            </AdminTableHead>
            <AdminTableBody>
              {user.ledger.map((entry) => (
                <AdminTableRow key={entry.id}>
                  <AdminTableCell>
                    <StatusPill status={entry.type} />
                  </AdminTableCell>
                  <AdminTableCell className="text-right tabular-nums text-px-ink">
                    {entry.amount > 0 ? "+" : ""}
                    {entry.amount}
                  </AdminTableCell>
                  <AdminTableCell className="text-right tabular-nums text-px-ink">
                    {entry.balanceAfter}
                  </AdminTableCell>
                  <AdminTableCell className="text-px-mist">
                    {formatDateTime(entry.createdAt)}
                  </AdminTableCell>
                </AdminTableRow>
              ))}
            </AdminTableBody>
          </AdminTable>
        )}
      </Section>

      {/* Support notes — only if implemented */}
      {user.supportNotes ? (
        <Section
          icon={<NotepadText className="h-4 w-4" aria-hidden="true" />}
          title="Support notes"
          count={user.supportNotes.length}
        >
          {user.supportNotes.length === 0 ? (
            <AdminEmptyState title="No notes" description="No secure support notes recorded." />
          ) : (
            <ul className="space-y-2">
              {user.supportNotes.map((note) => (
                <li
                  key={note.id}
                  className="rounded-lg border border-px-plum-700/10 bg-white p-3"
                >
                  <p className="text-xs font-medium text-px-mist">
                    {note.author} · {formatDateTime(note.createdAt)}
                  </p>
                  <p className="mt-1 text-sm text-px-ink">{note.body}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      ) : null}
    </div>
  );
}

function Section({
  icon,
  title,
  count,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
      <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-px-ink">
        <span className="text-px-magenta">{icon}</span>
        {title}
        <span className="text-xs font-normal text-px-mist">({count})</span>
      </h2>
      {children}
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="w-28 shrink-0 text-xs text-px-mist">{label}</span>
      <span className="min-w-0 break-words text-sm text-px-ink">{value}</span>
    </div>
  );
}
