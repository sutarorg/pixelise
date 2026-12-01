"use client";

/**
 * Admin examples — manage the six approved public video showcase assets.
 * Titles, categories, posters, public display status, rights/permission
 * evidence and alt text. If an asset does not have a confirmed right-to-publish
 * status, it remains unpublished — the backend enforces this and the frontend
 * warns. User-private generated videos are never exposed here just because an
 * admin viewed them.
 */

import { useState } from "react";
import { Palette, AlertTriangle, Loader2, Check } from "lucide-react";
import { adminClient, AdminError } from "@/lib/admin/client";
import { useResource } from "@/lib/admin/use-resource";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { formatDuration } from "@/components/admin/admin-format";
import type { AdminExample } from "@/lib/admin/models";

export default function AdminExamplesPage() {
  const state = useResource(() => adminClient.examples().then((r) => r.examples), []);
  const [editing, setEditing] = useState<AdminExample | null>(null);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <AdminPageHeader
        title="Examples"
        description="Manage the six approved public showcase assets. Rights-to-publish must be confirmed before publication."
      />

      {state.status === "loading" ? (
        <AdminLoading label="Loading examples…" lines={4} />
      ) : state.status === "error" ? (
        <AdminErrorState
          title="Can’t load examples"
          message={state.error.userMessage}
          onRetry={state.reload}
        />
      ) : state.data.length === 0 ? (
        <AdminEmptyState
          title="No example assets"
          description="No showcase assets are configured yet."
          icon={<Palette className="h-6 w-6" aria-hidden="true" />}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {state.data.map((example) => (
            <ExampleCard
              key={example.id}
              example={example}
              onEdit={() => setEditing(example)}
            />
          ))}
        </div>
      )}

      {editing ? (
        <ExampleEditDialog
          example={editing}
          onClose={() => setEditing(null)}
          onChanged={() => {
            state.reload();
            setEditing(null);
          }}
        />
      ) : null}
    </div>
  );
}

function ExampleCard({
  example,
  onEdit,
}: {
  example: AdminExample;
  onEdit: () => void;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-px-plum-700/10 bg-white">
      <div className="flex items-center gap-3 border-b border-px-plum-700/8 p-3">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-px-plum-700/10 text-px-magenta"
          role="img"
          aria-label={`${example.title} poster`}
        >
          {example.posterUrl ? (
            <img src={example.posterUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <Palette className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-px-ink">{example.title}</p>
          <p className="truncate text-xs text-px-mist">
            {example.category} · {formatDuration(example.durationSeconds)}
          </p>
        </div>
        <StatusPill status={example.publicStatus} />
      </div>
      <div className="p-4">
        <p className="text-sm text-px-ink/90">{example.description}</p>
        <dl className="mt-3 space-y-1 text-xs">
          <div className="flex justify-between">
            <dt className="text-px-mist">Rights to publish</dt>
            <dd>
              <StatusPill status={example.rightsToPublish ? "verified" : "pending"} />
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="shrink-0 text-px-mist">Alt text</dt>
            <dd className="truncate text-px-ink">{example.altText || "—"}</dd>
          </div>
        </dl>
        <Button size="sm" variant="outline" className="mt-3 w-full" onClick={onEdit}>
          Edit
        </Button>
      </div>
    </section>
  );
}

function ExampleEditDialog({
  example,
  onClose,
  onChanged,
}: {
  example: AdminExample;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [title, setTitle] = useState(example.title);
  const [category, setCategory] = useState(example.category);
  const [altText, setAltText] = useState(example.altText);
  const [publicStatus, setPublicStatus] = useState(example.publicStatus);
  const [rightsEvidence, setRightsEvidence] = useState(example.rightsEvidence ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      // rightsToPublish is server-enforced; only send the evidence. If the
      // backend has not confirmed rights, it keeps the asset unpublished.
      await adminClient.updateExample(example.id, {
        title,
        category,
        altText,
        publicStatus,
        rightsEvidence: rightsEvidence || null,
      });
      onChanged();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t save.");
    } finally {
      setSaving(false);
    }
  }

  const tryingToPublish = publicStatus === "published" && !example.rightsToPublish;

  return (
    <Dialog open onOpenChange={(v) => (v ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit example asset</DialogTitle>
          <DialogDescription>
            If rights-to-publish is not confirmed, the asset remains unpublished
            regardless of the display status.
          </DialogDescription>
        </DialogHeader>

        {tryingToPublish ? (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Rights-to-publish is not confirmed. This asset will stay
              unpublished until evidence is recorded and verified.
            </span>
          </div>
        ) : null}

        <div className="mt-4 space-y-3">
          <div>
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <Label>Category</Label>
            <Input value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <div>
            <Label>Alt text</Label>
            <Textarea value={altText} onChange={(e) => setAltText(e.target.value)} />
          </div>
          <div>
            <Label>Public display status</Label>
            <select
              value={publicStatus}
              onChange={(e) => setPublicStatus(e.target.value as AdminExample["publicStatus"])}
              className="h-8 w-full rounded-lg border border-px-plum-700/15 bg-white px-2.5 text-sm text-px-ink outline-none focus-visible:border-px-magenta focus-visible:ring-2 focus-visible:ring-px-magenta/20"
            >
              <option value="draft">Draft</option>
              <option value="unpublished">Unpublished</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div>
            <Label>Rights / permission evidence</Label>
            <Input
              value={rightsEvidence}
              onChange={(e) => setRightsEvidence(e.target.value)}
              placeholder="Record proof of right-to-publish…"
            />
          </div>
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
