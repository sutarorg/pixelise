"use client";

/**
 * Admin credits. Wallet lookup by user, the immutable transaction ledger,
 * holds/reservations, and an admin adjustment form that requires a reason,
 * confirmation and creates an audit log. Balance fields are never directly
 * editable — changes go through the ledger. A reconciliation action recomputes
 * balances from the ledger and surfaces discrepancies as alerts.
 *
 * Selecting a wallet shows its detail (ledger + adjustment) on the same page.
 */

import { useState } from "react";
import { Coins, Scale, Loader2, AlertTriangle, RefreshCw, X } from "lucide-react";
import { adminClient, AdminError } from "@/lib/admin/client";
import { useResource } from "@/lib/admin/use-resource";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { formatDateTime } from "@/components/admin/admin-format";

export default function AdminCreditsPage() {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [debounceTimer, setDebounceTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const onSearch = (value: string) => {
    setSearch(value);
    if (debounceTimer) clearTimeout(debounceTimer);
    const timer = setTimeout(() => setDebounced(value), 300);
    setDebounceTimer(timer);
  };

  const wallets = useResource(
    () => adminClient.credits(debounced || undefined).then((r) => r.wallets),
    [debounced],
  );

  return (
    <div className="mx-auto w-full max-w-5xl">
      <AdminPageHeader
        title="Credits"
        description="Wallet lookup, immutable ledger and audited adjustments. Balance changes only through the ledger."
      />

      <div className="mb-4">
        <Input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search wallet by user ID, email or name…"
          aria-label="Search wallet"
          className="pl-3"
        />
      </div>

      {selectedUserId ? (
        <WalletDetail userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
      ) : (
        <WalletsTable state={wallets} onOpen={setSelectedUserId} />
      )}
    </div>
  );
}

function WalletsTable({
  state,
  onOpen,
}: {
  state: ReturnType<typeof useResource<Awaited<ReturnType<typeof adminClient.credits>>["wallets"]>>;
  onOpen: (userId: string) => void;
}) {
  if (state.status === "loading") {
    return (
      <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
        <AdminLoading label="Loading wallets…" lines={4} />
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <AdminErrorState
        title="Can’t load wallets"
        message={state.error.userMessage}
        onRetry={state.reload}
      />
    );
  }
  if (state.data.length === 0) {
    return (
      <AdminEmptyState
        title="No wallets found"
        description="No wallets match the current search."
        icon={<Coins className="h-6 w-6" aria-hidden="true" />}
      />
    );
  }
  return (
    <AdminTable ariaLabel="Wallets">
      <AdminTableHead>
        <AdminTableTh>User</AdminTableTh>
        <AdminTableTh>Email</AdminTableTh>
        <AdminTableCell header className="text-right">Balance</AdminTableCell>
        <AdminTableCell header className="text-right">Holds</AdminTableCell>
        <AdminTableTh>Updated</AdminTableTh>
      </AdminTableHead>
      <AdminTableBody>
        {state.data.map((w) => (
          <AdminTableRow key={w.userId} onClick={() => onOpen(w.userId)}>
            <AdminTableCell className="font-medium text-px-ink">{w.userName}</AdminTableCell>
            <AdminTableCell className="text-px-mist">{w.email}</AdminTableCell>
            <AdminTableCell className="text-right tabular-nums text-px-ink">{w.credits}</AdminTableCell>
            <AdminTableCell className="text-right tabular-nums text-px-ink">{w.holds}</AdminTableCell>
            <AdminTableCell className="text-px-mist">{formatDateTime(w.updatedAt)}</AdminTableCell>
          </AdminTableRow>
        ))}
      </AdminTableBody>
    </AdminTable>
  );
}

function WalletDetail({
  userId,
  onClose,
}: {
  userId: string;
  onClose: () => void;
}) {
  const state = useResource(() => adminClient.wallet(userId), [userId]);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [delta, setDelta] = useState("");
  const [reason, setReason] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reconciling, setReconciling] = useState(false);
  const [reconcileResult, setReconcileResult] = useState<
    Awaited<ReturnType<typeof adminClient.reconcileCredits>> | null
  >(null);

  async function adjust() {
    setSubmitting(true);
    setError(null);
    try {
      await adminClient.adjustCredits(userId, {
        delta: Number(delta) || 0,
        reason,
        confirmation: confirm,
      });
      setAdjustOpen(false);
      setDelta("");
      setReason("");
      setConfirm(false);
      state.reload();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t adjust credits.");
    } finally {
      setSubmitting(false);
    }
  }

  async function reconcile() {
    setReconciling(true);
    setError(null);
    try {
      const result = await adminClient.reconcileCredits();
      setReconcileResult(result);
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t reconcile.");
    } finally {
      setReconciling(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-px-mist">Wallet detail</p>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" aria-hidden="true" />
          Back to wallets
        </Button>
      </div>

      {state.status === "loading" ? (
        <AdminLoading label="Loading wallet…" lines={5} />
      ) : state.status === "error" ? (
        <AdminErrorState
          title="Can’t load this wallet"
          message={state.error.userMessage}
          onRetry={state.reload}
        />
      ) : (
        <WalletDetailBody
          wallet={state.data}
          onAdjust={() => setAdjustOpen(true)}
          onReconcile={reconcile}
          reconciling={reconciling}
          reconcileResult={reconcileResult}
          error={error}
        />
      )}

      {adjustOpen ? (
        <AdjustDialog
          onClose={() => setAdjustOpen(false)}
          onSubmit={adjust}
          submitting={submitting}
          delta={delta}
          setDelta={setDelta}
          reason={reason}
          setReason={setReason}
          confirm={confirm}
          setConfirm={setConfirm}
          error={error}
        />
      ) : null}
    </div>
  );
}

function WalletDetailBody({
  wallet,
  onAdjust,
  onReconcile,
  reconciling,
  reconcileResult,
  error,
}: {
  wallet: Awaited<ReturnType<typeof adminClient.wallet>>;
  onAdjust: () => void;
  onReconcile: () => void;
  reconciling: boolean;
  reconcileResult: Awaited<ReturnType<typeof adminClient.reconcileCredits>> | null;
  error: string | null;
}) {
  const hasDiscrepancy = wallet.discrepancy !== null && wallet.discrepancy !== 0;

  return (
    <>
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-px-ink">{wallet.userName}</h2>
            <p className="text-xs text-px-mist">{wallet.email} · {wallet.userId}</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="font-display text-2xl font-semibold tabular-nums text-px-ink">{wallet.credits}</p>
              <p className="text-xs text-px-mist">Balance</p>
            </div>
            <div className="text-center">
              <p className="font-display text-2xl font-semibold tabular-nums text-amber-600">{wallet.holds}</p>
              <p className="text-xs text-px-mist">Holds</p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" onClick={onAdjust}>
            <Coins className="h-4 w-4" aria-hidden="true" />
            Adjust credits
          </Button>
          <Button size="sm" variant="outline" onClick={onReconcile} disabled={reconciling}>
            {reconciling ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Scale className="h-4 w-4" aria-hidden="true" />
            )}
            Reconcile
          </Button>
        </div>
        {hasDiscrepancy ? (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-amber-700">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            Ledger and wallet balance differ by {wallet.discrepancy} credits.
          </p>
        ) : null}
      </section>

      {reconcileResult ? (
        <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
          <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">Reconciliation result</h2>
          {reconcileResult.discrepancies.length === 0 ? (
            <p className="text-sm text-emerald-600">All wallets reconcile — no discrepancies.</p>
          ) : (
            <AdminTable ariaLabel="Discrepancies">
              <AdminTableHead>
                <AdminTableTh>User</AdminTableTh>
                <AdminTableCell header className="text-right">Expected</AdminTableCell>
                <AdminTableCell header className="text-right">Actual</AdminTableCell>
                <AdminTableCell header className="text-right">Difference</AdminTableCell>
              </AdminTableHead>
              <AdminTableBody>
                {reconcileResult.discrepancies.map((d) => (
                  <AdminTableRow key={d.userId}>
                    <AdminTableCell className="font-mono text-xs text-px-ink">{d.userId}</AdminTableCell>
                    <AdminTableCell className="text-right tabular-nums">{d.expected}</AdminTableCell>
                    <AdminTableCell className="text-right tabular-nums">{d.actual}</AdminTableCell>
                    <AdminTableCell className="text-right tabular-nums text-destructive">{d.difference}</AdminTableCell>
                  </AdminTableRow>
                ))}
              </AdminTableBody>
            </AdminTable>
          )}
        </section>
      ) : null}

      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">Holds / reservations</h2>
        {wallet.holds.length === 0 ? (
          <p className="text-sm text-px-mist">No active holds.</p>
        ) : (
          <ul className="space-y-2">
            {wallet.holds.map((h, i) => (
              <li key={i} className="flex items-center justify-between rounded-lg bg-px-plum-700/5 px-3 py-2">
                <div className="flex items-center gap-2">
                  <StatusPill status={h.action} />
                  <span className="text-xs text-px-mist">{formatDateTime(h.at)}</span>
                </div>
                <span className="text-sm font-medium tabular-nums text-px-ink">
                  {h.amount > 0 ? "+" : ""}
                  {h.amount}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">Immutable ledger</h2>
        {wallet.ledger.length === 0 ? (
          <AdminEmptyState title="No ledger entries" description="No credit movements recorded." />
        ) : (
          <AdminTable ariaLabel="Credit ledger">
            <AdminTableHead>
              <AdminTableTh>Type</AdminTableTh>
              <AdminTableCell header className="text-right">Amount</AdminTableCell>
              <AdminTableCell header className="text-right">Balance after</AdminTableCell>
              <AdminTableTh>Date</AdminTableTh>
              <AdminTableTh>Note</AdminTableTh>
            </AdminTableHead>
            <AdminTableBody>
              {wallet.ledger.map((entry) => (
                <AdminTableRow key={entry.id}>
                  <AdminTableCell><StatusPill status={entry.type} /></AdminTableCell>
                  <AdminTableCell className="text-right tabular-nums text-px-ink">
                    {entry.amount > 0 ? "+" : ""}
                    {entry.amount}
                  </AdminTableCell>
                  <AdminTableCell className="text-right tabular-nums text-px-ink">{entry.balanceAfter}</AdminTableCell>
                  <AdminTableCell className="text-px-mist">{formatDateTime(entry.createdAt)}</AdminTableCell>
                  <AdminTableCell className="text-xs text-px-mist">{entry.note ?? "—"}</AdminTableCell>
                </AdminTableRow>
              ))}
            </AdminTableBody>
          </AdminTable>
        )}
      </section>

      {error ? (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </>
  );
}

function AdjustDialog({
  onClose,
  onSubmit,
  submitting,
  delta,
  setDelta,
  reason,
  setReason,
  confirm,
  setConfirm,
  error,
}: {
  onClose: () => void;
  onSubmit: () => void;
  submitting: boolean;
  delta: string;
  setDelta: (v: string) => void;
  reason: string;
  setReason: (v: string) => void;
  confirm: boolean;
  setConfirm: (v: boolean) => void;
  error: string | null;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-xl border border-px-plum-700/10 bg-white p-6 shadow-2xl">
        <h2 className="font-display text-base font-semibold text-px-ink">Adjust credits</h2>
        <p className="mt-1 text-sm text-px-mist">
          This change is recorded in the immutable ledger with an audit log.
          Balance fields are never edited directly.
        </p>
        <div className="mt-4 space-y-3">
          <div>
            <Label>Amount (credits, can be negative)</Label>
            <Input type="number" value={delta} onChange={(e) => setDelta(e.target.value)} placeholder="e.g. 1 or -1" />
          </div>
          <div>
            <Label>Reason (required)</Label>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain this adjustment…" />
          </div>
          <label className="flex items-center gap-2 text-sm text-px-ink">
            <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="size-4 accent-px-magenta" />
            I confirm this audited credit adjustment.
          </label>
        </div>
        {error ? <p role="alert" className="mt-3 text-sm text-destructive">{error}</p> : null}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={submitting || !reason.trim() || !confirm} onClick={onSubmit}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
            Submit adjustment
          </Button>
        </div>
      </div>
    </div>
  );
}
