"use client";

/**
 * Admin products. User-submitted products with moderation/asset-integrity
 * overview. Search and status filter. Product details open in a dialog with
 * approve / reject / remove actions. Removal of unsafe/spam content is only
 * possible with a moderation reason and creates an audit record.
 */

import { useState } from "react";
import { FolderPlus, Trash2, Check, X, Loader2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/components/admin/admin-format";

export default function AdminProductsPage() {
  const list = useAdminList((query) =>
    adminClient.products(query).then((r) => ({
      items: r.products,
      total: r.total,
      page: r.page,
      pageSize: r.pageSize,
    })),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="mx-auto w-full max-w-7xl">
      <AdminPageHeader
        title="Products"
        description="User-submitted products and their moderation status. Remove content only with an audited reason."
      />

      <AdminToolbar
        search={list.search}
        onSearch={list.onSearch}
        searchPlaceholder="Search by name or owner…"
        filters={
          <AdminFilterSelect label="Status" value={list.statusFilter} onChange={list.onStatus}>
            <option value="">All statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </AdminFilterSelect>
        }
      />

      <ProductsTable list={list} onOpen={setSelectedId} />

      {selectedId ? (
        <ProductDetailDialog
          id={selectedId}
          onClose={() => setSelectedId(null)}
          onChanged={() => {
            list.reload();
          }}
        />
      ) : null}
    </div>
  );
}

function ProductsTable({
  list,
  onOpen,
}: {
  list: ReturnType<typeof useAdminList<Awaited<ReturnType<typeof adminClient.products>>["products"][number]>>;
  onOpen: (id: string) => void;
}) {
  if (list.status === "loading") {
    return (
      <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
        <AdminLoading label="Loading products…" lines={6} />
      </div>
    );
  }
  if (list.status === "error") {
    return (
      <AdminErrorState
        title="Can’t load products"
        message={list.error.userMessage}
        onRetry={list.reload}
      />
    );
  }
  if (list.data.items.length === 0) {
    return (
      <AdminEmptyState
        title="No products"
        description="No user-submitted products match the current filters."
        icon={<FolderPlus className="h-6 w-6" aria-hidden="true" />}
      />
    );
  }

  return (
    <div className="space-y-3">
      <AdminTable ariaLabel="Products">
        <AdminTableHead>
          <AdminTableTh>Product</AdminTableTh>
          <AdminTableTh>Owner</AdminTableTh>
          <AdminTableTh>Status</AdminTableTh>
          <AdminTableTh>Assets</AdminTableTh>
          <AdminTableTh>Updated</AdminTableTh>
        </AdminTableHead>
        <AdminTableBody>
          {list.data.items.map((product) => (
            <AdminTableRow key={product.id} onClick={() => onOpen(product.id)}>
              <AdminTableCell>
                <p className="font-medium text-px-ink">{product.name}</p>
                <p className="truncate text-xs text-px-mist">{product.category}</p>
              </AdminTableCell>
              <AdminTableCell className="text-px-mist">
                {product.ownerName ?? product.ownerId}
              </AdminTableCell>
              <AdminTableCell>
                <StatusPill status={product.status} />
              </AdminTableCell>
              <AdminTableCell>
                <StatusPill status={product.assetHealth} />
              </AdminTableCell>
              <AdminTableCell className="text-px-mist">
                {formatDate(product.updatedAt)}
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

function ProductDetailDialog({
  id,
  onClose,
  onChanged,
}: {
  id: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const state = useResource(() => adminClient.product(id), [id]);
  const [note, setNote] = useState("");
  const [acting, setActing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: "approve" | "reject" | "delete") {
    setActing(true);
    setError(null);
    try {
      if (action === "approve") await adminClient.approveProduct(id, note || undefined);
      else if (action === "reject") await adminClient.rejectProduct(id, note);
      else await adminClient.deleteProduct(id, note);
      onChanged();
      onClose();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t complete the action.");
    } finally {
      setActing(false);
    }
  }

  return (
    <Dialog open onOpenChange={(v) => (v ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Product details</DialogTitle>
          <DialogDescription>
            Moderation actions create an audit record. Removal is only for
            unsafe or spam content and requires a reason.
          </DialogDescription>
        </DialogHeader>

        {state.status === "loading" ? (
          <AdminLoading label="Loading product…" lines={4} />
        ) : state.status === "error" ? (
          <AdminErrorState
            title="Can’t load product"
            message={state.error.userMessage}
            onRetry={state.reload}
          />
        ) : (
          <div className="space-y-3 text-sm">
            <Row label="Name" value={state.data.name} />
            <Row label="Category" value={state.data.category} />
            <Row label="Owner" value={`${state.data.ownerName ?? state.data.ownerId} · ${state.data.ownerEmail}`} />
            <Row label="Status" value={<StatusPill status={state.data.status} />} />
            <Row label="Asset health" value={<StatusPill status={state.data.assetHealth} />} />
            <Row label="Description" value={state.data.description || "—"} />
            <Row label="Benefits" value={state.data.benefits.join(", ") || "—"} />
            {state.data.moderationNote ? (
              <Row label="Moderation note" value={state.data.moderationNote} />
            ) : null}

            <div className="pt-1">
              <label className="mb-1 block text-xs font-medium text-px-mist">
                Reason (required for reject / remove)
              </label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Explain the moderation decision…"
              />
            </div>
          </div>
        )}

        {error ? (
          <p role="alert" className="text-sm text-destructive">{error}</p>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {state.status === "success" ? (
            <>
              <Button
                variant="destructive"
                disabled={acting || !note.trim()}
                onClick={() => run("delete")}
              >
                {acting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Trash2 className="h-4 w-4" aria-hidden="true" />}
                Remove
              </Button>
              <Button variant="outline" disabled={acting} onClick={() => run("reject")}>
                <X className="h-4 w-4" aria-hidden="true" />
                Reject
              </Button>
              <Button disabled={acting} onClick={() => run("approve")}>
                <Check className="h-4 w-4" aria-hidden="true" />
                Approve
              </Button>
            </>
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
