"use client";

/**
 * Admin packages. The four fixed one-time launch packages with their Dodo
 * product/price ID mapping and active status. Any edit shows an explicit
 * warning and relies on server validation — the frontend price never overrides
 * server truth. No subscriptions.
 */

import { useState } from "react";
import { AlertTriangle, Loader2, Check } from "lucide-react";
import { adminClient, AdminError } from "@/lib/admin/client";
import { useResource } from "@/lib/admin/use-resource";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill, AdminErrorState } from "@/components/admin/admin-states";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatPrice, formatPerVideo } from "@/config/packages";
import type { AdminPackage } from "@/lib/admin/models";

export default function AdminPackagesPage() {
  const state = useResource(() => adminClient.packages(), []);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <AdminPageHeader
        title="Packages"
        description="The four fixed one-time credit packages. Edits warn and rely on server validation — no subscriptions."
      />

      {state.status === "loading" ? (
        <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
          <p className="text-sm text-px-mist">Loading packages…</p>
        </div>
      ) : state.status === "error" ? (
        <AdminErrorState
          title="Can’t load packages"
          message={state.error.userMessage}
          onRetry={state.reload}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {state.data.packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} onChanged={state.reload} />
          ))}
        </div>
      )}
    </div>
  );
}

function PackageCard({
  pkg,
  onChanged,
}: {
  pkg: AdminPackage;
  onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-px-ink">{pkg.name}</h2>
          <p className="mt-0.5 text-xs text-px-mist">{pkg.credits} credits · one-time</p>
        </div>
        <StatusPill status={pkg.active ? "active" : "draft"} />
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="font-display text-2xl font-semibold text-px-ink">
            {formatPrice(pkg.pricePaise)}
          </p>
          <p className="text-xs text-px-mist">
            {formatPerVideo({ pricePaise: pkg.pricePaise, credits: pkg.credits })} / video
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          Edit
        </Button>
      </div>

      <dl className="mt-4 space-y-1.5 text-xs">
        <div className="flex justify-between">
          <dt className="text-px-mist">Dodo product</dt>
          <dd className="font-mono text-px-ink">{pkg.dodoProductId ?? "Not mapped"}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-px-mist">Dodo price</dt>
          <dd className="font-mono text-px-ink">{pkg.dodoPriceId ?? "Not mapped"}</dd>
        </div>
      </dl>

      <EditPackageDialog
        open={open}
        onClose={() => setOpen(false)}
        pkg={pkg}
        onChanged={() => {
          onChanged();
          setOpen(false);
        }}
      />
    </section>
  );
}

function EditPackageDialog({
  open,
  onClose,
  pkg,
  onChanged,
}: {
  open: boolean;
  onClose: () => void;
  pkg: AdminPackage;
  onChanged: () => void;
}) {
  const [productId, setProductId] = useState(pkg.dodoProductId ?? "");
  const [priceId, setPriceId] = useState(pkg.dodoPriceId ?? "");
  const [active, setActive] = useState(pkg.active);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset local state whenever the dialog opens for a (possibly changed) pkg.
  const [lastId, setLastId] = useState(pkg.id);
  if (open && pkg.id !== lastId) {
    setLastId(pkg.id);
    setProductId(pkg.dodoProductId ?? "");
    setPriceId(pkg.dodoPriceId ?? "");
    setActive(pkg.active);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      await adminClient.updatePackage(pkg.id, {
        dodoProductId: productId || null,
        dodoPriceId: priceId || null,
        active,
      });
      onChanged();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit {pkg.name} package</DialogTitle>
          <DialogDescription>
            Price and credits are fixed by the server — the frontend never
            overrides them. Only the Dodo mapping and active state are edited
            here, and every change is validated server-side and audited.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Editing a package requires server validation. No subscriptions — these are one-time packs only.</span>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-lg bg-px-plum-700/5 p-3">
            <p className="text-xs text-px-mist">Price (server-fixed)</p>
            <p className="font-display text-lg font-semibold text-px-ink">
              {formatPrice(pkg.pricePaise)} · {pkg.credits} credits
            </p>
          </div>
          <div>
            <Label>Dodo product ID</Label>
            <Input value={productId} onChange={(e) => setProductId(e.target.value)} placeholder="prod_…" />
          </div>
          <div>
            <Label>Dodo price ID</Label>
            <Input value={priceId} onChange={(e) => setPriceId(e.target.value)} placeholder="price_…" />
          </div>
          <label className="flex items-center gap-2 text-sm text-px-ink">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="size-4 accent-px-magenta"
            />
            Package active
          </label>
        </div>

        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
