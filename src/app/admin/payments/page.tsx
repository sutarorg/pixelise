"use client";

/**
 * Admin payments. Dodo payments / webhook / purchase list. Shows internal
 * purchase ID, Dodo checkout/payment IDs, user, package, amount and currency,
 * payment state, verified webhook status, fulfillment status, refund /
 * chargeback state and timestamps. Refund action is available on the detail
 * dialog. No card data or provider secrets are ever shown.
 */

import { useState } from "react";
import { Receipt, RotateCcw, Loader2 } from "lucide-react";
import { adminClient, AdminError } from "@/lib/admin/client";
import { useAdminList } from "@/lib/admin/use-list";
import { useResource } from "@/lib/admin/use-resource";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatDate, formatPaise } from "@/components/admin/admin-format";

const STATUS_OPTIONS = ["pending", "succeeded", "failed", "refunded", "disputed"];

export default function AdminPaymentsPage() {
  const list = useAdminList((query) =>
    adminClient.payments(query).then((r) => ({
      items: r.payments,
      total: r.total,
      page: r.page,
      pageSize: r.pageSize,
    })),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="mx-auto w-full max-w-7xl">
      <AdminPageHeader
        title="Payments"
        description="Dodo payments, webhook verification and fulfilment status. Refunds are issued through the Dodo webhook lifecycle."
      />

      <AdminToolbar
        search={list.search}
        onSearch={list.onSearch}
        searchPlaceholder="Search by purchase / Dodo ID / user…"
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

      <PaymentsTable list={list} onOpen={setSelectedId} />

      {selectedId ? (
        <PaymentDetailDialog
          id={selectedId}
          onClose={() => setSelectedId(null)}
          onChanged={() => list.reload()}
        />
      ) : null}
    </div>
  );
}

function PaymentsTable({
  list,
  onOpen,
}: {
  list: ReturnType<typeof useAdminList<Awaited<ReturnType<typeof adminClient.payments>>["payments"][number]>>;
  onOpen: (id: string) => void;
}) {
  if (list.status === "loading") {
    return (
      <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
        <AdminLoading label="Loading payments…" lines={6} />
      </div>
    );
  }
  if (list.status === "error") {
    return (
      <AdminErrorState
        title="Can’t load payments"
        message={list.error.userMessage}
        onRetry={list.reload}
      />
    );
  }
  if (list.data.items.length === 0) {
    return (
      <AdminEmptyState
        title="No payments"
        description="No payments match the current search and filters."
        icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
      />
    );
  }

  return (
    <div className="space-y-3">
      <AdminTable ariaLabel="Payments">
        <AdminTableHead>
          <AdminTableTh>Purchase</AdminTableTh>
          <AdminTableTh>User</AdminTableTh>
          <AdminTableTh>Package</AdminTableTh>
          <AdminTableTh>Amount</AdminTableTh>
          <AdminTableTh>Status</AdminTableTh>
          <AdminTableTh>Webhook</AdminTableTh>
          <AdminTableTh>Refund</AdminTableTh>
        </AdminTableHead>
        <AdminTableBody>
          {list.data.items.map((p) => (
            <AdminTableRow key={p.id} onClick={() => onOpen(p.id)}>
              <AdminTableCell>
                <p className="font-mono text-xs font-medium text-px-ink">{p.id.slice(0, 12)}</p>
                <p className="truncate text-[11px] text-px-mist">
                  {p.dodoOrderId ? `dodo ${p.dodoOrderId.slice(0, 12)}` : "no dodo id"}
                </p>
              </AdminTableCell>
              <AdminTableCell className="text-px-mist">
                {p.userName ?? p.userId}
              </AdminTableCell>
              <AdminTableCell className="text-px-ink">{p.packageName}</AdminTableCell>
              <AdminTableCell className="tabular-nums text-px-ink">
                {formatPaise(p.amountPaise)}
              </AdminTableCell>
              <AdminTableCell>
                <StatusPill status={p.status} />
              </AdminTableCell>
              <AdminTableCell>
                <StatusPill status={p.webhookVerified ? "verified" : "pending"} />
              </AdminTableCell>
              <AdminTableCell>
                <StatusPill status={p.refundState === "none" ? "none" : p.refundState} />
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

function PaymentDetailDialog({
  id,
  onClose,
  onChanged,
}: {
  id: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const state = useResource(() => adminClient.payment(id), [id]);
  const [refunding, setRefunding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refund() {
    setRefunding(true);
    setError(null);
    try {
      await adminClient.refundPayment(id);
      onChanged();
      onClose();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t issue the refund.");
    } finally {
      setRefunding(false);
    }
  }

  return (
    <Dialog open onOpenChange={(v) => (v ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Payment details</DialogTitle>
          <DialogDescription>
            Refunds are issued through Dodo; the authoritative state arrives via
            the refund webhook. No card data or provider secrets are shown.
          </DialogDescription>
        </DialogHeader>

        {state.status === "loading" ? (
          <AdminLoading label="Loading payment…" lines={4} />
        ) : state.status === "error" ? (
          <AdminErrorState
            title="Can’t load payment"
            message={state.error.userMessage}
            onRetry={state.reload}
          />
        ) : (
          <div className="space-y-2 text-sm">
            <Row label="Purchase ID" value={<code className="font-mono text-xs">{state.data.id}</code>} />
            <Row label="Dodo order" value={state.data.dodoOrderId ?? "—"} />
            <Row label="User" value={`${state.data.userName ?? state.data.userId}`} />
            <Row label="Package" value={`${state.data.packageName} (${state.data.packageId})`} />
            <Row label="Amount" value={`${formatPaise(state.data.amountPaise)} ${state.data.currency}`} />
            <Row label="Status" value={<StatusPill status={state.data.status} />} />
            <Row label="Webhook" value={<StatusPill status={state.data.webhookVerified ? "verified" : "pending"} />} />
            <Row label="Fulfilment" value={<StatusPill status={state.data.fulfillmentStatus === "fulfilled" ? "completed" : state.data.fulfillmentStatus === "failed" ? "failed" : "pending"} />} />
            <Row label="Refund" value={<StatusPill status={state.data.refundState === "none" ? "none" : state.data.refundState} />} />
            <Row label="Chargeback" value={<StatusPill status={state.data.chargebackState} />} />
            <Row label="Created" value={formatDate(state.data.createdAt)} />
            {state.data.invoiceUrl ? (
              <Row label="Invoice" value={<a href={state.data.invoiceUrl} className="text-px-magenta hover:underline">View invoice</a>} />
            ) : null}
          </div>
        )}

        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
          {state.status === "success" && state.data.status === "succeeded" ? (
            <Button variant="destructive" disabled={refunding} onClick={refund}>
              {refunding ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RotateCcw className="h-4 w-4" aria-hidden="true" />}
              Issue refund
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="w-28 shrink-0 text-xs text-px-mist">{label}</span>
      <span className="min-w-0 break-words text-px-ink">{value}</span>
    </div>
  );
}
