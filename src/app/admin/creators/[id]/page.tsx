"use client";

/**
 * Admin creator profile / editor. Edit metadata, activate/deactivate, and
 * replace an authorized portrait. The backend enforces the 50-roster
 * invariant — the admin never renumbers avatars or creates a 51st default
 * avatar. Custom/private creators (if later supported) live separately from
 * the protected default 50.
 */

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Power,
  ImagePlus,
  ShieldAlert,
  Loader2,
  Check,
} from "lucide-react";
import { adminClient, AdminError } from "@/lib/admin/client";
import { useResource } from "@/lib/admin/use-resource";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminButtonLink } from "@/components/admin/admin-button-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AdminLoading,
  AdminErrorState,
  StatusPill,
} from "@/components/admin/admin-states";
import { CreatorPortrait } from "../page";

export default function AdminCreatorDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const state = useResource(() => adminClient.creator(id), [id]);

  const [saving, setSaving] = useState(false);
  const [acting, setActing] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [portraitOpen, setPortraitOpen] = useState(false);
  const [portraitFile, setPortraitFile] = useState<File | null>(null);

  // Local editable form state, synced when the creator loads/reloads.
  const [form, setForm] = useState({
    name: "",
    description: "",
    visualDescription: "",
    setting: "",
    testedLanguages: "",
  });

  useEffect(() => {
    if (state.status === "success") {
      const c = state.data;
      setForm({
        name: c.name,
        description: c.description,
        visualDescription: c.visualDescription,
        setting: c.setting,
        testedLanguages: c.testedLanguages.join(", "),
      });
    }
  }, [state]);

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const languages = form.testedLanguages
        .split(",")
        .map((l) => l.trim())
        .filter(Boolean);
      await adminClient.updateCreator(id, {
        name: form.name,
        description: form.description,
        visualDescription: form.visualDescription,
        setting: form.setting,
        testedLanguages: languages,
      });
      setSaved(true);
      state.reload();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t save.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive() {
    if (state.status !== "success") return;
    setToggling(true);
    setError(null);
    try {
      if (state.data.active) {
        await adminClient.deactivateCreator(id);
      } else {
        await adminClient.activateCreator(id);
      }
      state.reload();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t toggle.");
    } finally {
      setToggling(false);
    }
  }

  async function replacePortrait() {
    if (!portraitFile || state.status !== "success") return;
    setActing(true);
    setError(null);
    try {
      await adminClient.replaceCreatorPortrait(id, {
        name: portraitFile.name,
        type: portraitFile.type,
        size: portraitFile.size,
      });
      setPortraitOpen(false);
      setPortraitFile(null);
      state.reload();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t replace.");
    } finally {
      setActing(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <AdminButtonLink
        href="/admin/creators"
        variant="ghost"
        size="sm"
        className="mb-4 -ml-2 text-px-mist"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to creators
      </AdminButtonLink>

      <AdminPageHeader
        title="Creator editor"
        description="Edit metadata, manage active state and replace the authorized portrait."
      />

      {state.status === "loading" ? (
        <AdminLoading label="Loading creator…" lines={5} />
      ) : state.status === "error" ? (
        <AdminErrorState
          title="Can’t load this creator"
          message={state.error.userMessage}
          onRetry={state.reload}
        />
      ) : (
        <CreatorEditor
          creator={state.data}
          form={form}
          setForm={setForm}
          onSave={save}
          saving={saving}
          saved={saved}
          onToggleActive={toggleActive}
          toggling={toggling}
          onPortrait={() => setPortraitOpen(true)}
          portraitOpen={portraitOpen}
          setPortraitOpen={setPortraitOpen}
          portraitFile={portraitFile}
          setPortraitFile={setPortraitFile}
          onReplacePortrait={replacePortrait}
          acting={acting}
        />
      )}

      {error ? (
        <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function CreatorEditor({
  creator,
  form,
  setForm,
  onSave,
  saving,
  saved,
  onToggleActive,
  toggling,
  onPortrait,
  portraitOpen,
  setPortraitOpen,
  portraitFile,
  setPortraitFile,
  onReplacePortrait,
  acting,
}: {
  creator: Awaited<ReturnType<typeof adminClient.creator>>;
  form: {
    name: string;
    description: string;
    visualDescription: string;
    setting: string;
    testedLanguages: string;
  };
  setForm: (updater: (prev: typeof form) => typeof form) => void;
  onSave: () => void;
  saving: boolean;
  saved: boolean;
  onToggleActive: () => void;
  toggling: boolean;
  onPortrait: () => void;
  portraitOpen: boolean;
  setPortraitOpen: (v: boolean) => void;
  portraitFile: File | null;
  setPortraitFile: (f: File | null) => void;
  onReplacePortrait: () => void;
  acting: boolean;
}) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <CreatorPortrait creator={creator} />
            <div>
              <h2 className="font-display text-base font-semibold text-px-ink">
                {creator.name}
              </h2>
              <p className="text-xs text-px-mist">
                Code {creator.code} · {creator.category} · ID {creator.id}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <StatusPill status={creator.active ? "active" : "draft"} />
                <StatusPill status={creator.assetHealth} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onPortrait}
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              Replace portrait
            </Button>
            <Button
              variant={creator.active ? "outline" : "default"}
              size="sm"
              disabled={toggling}
              onClick={onToggleActive}
            >
              {toggling ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Power className="h-4 w-4" aria-hidden="true" />
              )}
              {creator.active ? "Deactivate" : "Activate"}
            </Button>
          </div>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-[11px] text-px-mist">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Protected default avatar — it cannot be renumbered or duplicated.
          Custom/private creators are stored separately.
        </p>
      </section>

      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-4 font-display text-sm font-semibold text-px-ink">
          Metadata
        </h2>
        <div className="space-y-4">
          <Field label="Name">
            <Input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </Field>
          <Field label="Description">
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
            />
          </Field>
          <Field label="Visual description">
            <Textarea
              value={form.visualDescription}
              onChange={(e) =>
                setForm((p) => ({ ...p, visualDescription: e.target.value }))
              }
            />
          </Field>
          <Field label="Setting">
            <Input
              value={form.setting}
              onChange={(e) => setForm((p) => ({ ...p, setting: e.target.value }))}
            />
          </Field>
          <Field label="Tested languages" hint="Comma-separated. Only verified end-to-end languages.">
            <Input
              value={form.testedLanguages}
              onChange={(e) =>
                setForm((p) => ({ ...p, testedLanguages: e.target.value }))
              }
              placeholder="e.g. Hindi, English"
            />
          </Field>
          <div className="flex items-center gap-3">
            <Button onClick={onSave} disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              Save changes
            </Button>
            {saved ? (
              <span className="inline-flex items-center gap-1 text-sm text-emerald-600">
                <Check className="h-4 w-4" aria-hidden="true" />
                Saved
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <Dialog open={portraitOpen} onOpenChange={setPortraitOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Replace portrait</DialogTitle>
            <DialogDescription>
              Upload an authorized portrait for this creator. This is audited and
              replaces the current start-frame image.
            </DialogDescription>
          </DialogHeader>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-px-plum-700/20 bg-px-plum-700/5 px-6 py-10 text-center">
            <ImagePlus className="h-6 w-6 text-px-magenta" aria-hidden="true" />
            <span className="text-sm text-px-ink">
              {portraitFile ? portraitFile.name : "Choose an image file"}
            </span>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => setPortraitFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPortraitOpen(false)}>
              Cancel
            </Button>
            <Button onClick={onReplacePortrait} disabled={acting || !portraitFile}>
              {acting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              Replace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint ? <p className="text-[11px] text-px-mist">{hint}</p> : null}
    </div>
  );
}
