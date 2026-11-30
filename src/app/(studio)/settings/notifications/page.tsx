"use client";

/**
 * Notification preferences. Transactional messages (security, receipts,
 * generation status) are required and locked — they cannot be disabled, with an
 * accurate explanation. Optional emails are user-controlled toggles. Saves
 * through the real API; never optimistically marked.
 */

import { useEffect, useState } from "react";
import { Switch } from "@base-ui/react/switch";
import { useResource } from "@/lib/studio/use-resource";
import { studioClient, StudioError } from "@/lib/studio/client";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import { StudioLoading, StudioErrorState } from "@/components/studio/studio-states";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft, Loader2, Check, Lock } from "lucide-react";
import type { NotificationPreferences } from "@/lib/studio/models";

export default function NotificationsPage() {
  const prefs = useResource(() => studioClient.getNotifications(), []);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    transactional: true,
    productNews: false,
    updates: false,
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (prefs.status === "success") setPreferences(prefs.data.preferences);
  }, [prefs]);

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      const result = await studioClient.updateNotifications(preferences);
      setPreferences(result.preferences);
      setSaving(false);
      setSaved(true);
    } catch (cause) {
      setSaving(false);
      setSaveError(
        cause instanceof StudioError ? cause.userMessage : "Couldn't save your preferences.",
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <StudioPageHeader
        title="Notifications"
        actions={
          <StudioButtonLink href="/settings" variant="ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </StudioButtonLink>
        }
      />

      {prefs.status === "loading" ? (
        <StudioLoading label="Loading your preferences…" lines={3} />
      ) : prefs.status === "error" ? (
        <StudioErrorState
          title="Can't load your preferences"
          message={prefs.error.userMessage}
          onRetry={prefs.reload}
        />
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
            <ToggleRow
              label="Transactional messages"
              description="Security alerts, receipts, password changes and generation status. Required for your account's safety."
              checked={preferences.transactional}
              locked
              onChange={() => {}}
            />
          </div>

          <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
            <ToggleRow
              label="Product news"
              description="New features, creator additions and product updates."
              checked={preferences.productNews}
              onChange={(checked) =>
                setPreferences((p) => ({ ...p, productNews: checked }))
              }
            />
            <div className="-mt-px border-t border-px-plum-700/60">
              <ToggleRow
                label="Tips and updates"
                description="Best-practice tips and occasional product news."
                checked={preferences.updates}
                onChange={(checked) =>
                  setPreferences((p) => ({ ...p, updates: checked }))
                }
              />
            </div>
          </div>

          {saveError ? (
            <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {saveError}
            </div>
          ) : null}
          {saved ? (
            <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              <Check className="h-4 w-4" aria-hidden="true" />
              Your preferences were saved.
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : (
                "Save preferences"
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  locked,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  locked?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-sm font-medium text-white">
          {label}
          {locked ? (
            <Lock className="h-3.5 w-3.5 text-px-mist" aria-hidden="true" />
          ) : null}
        </p>
        <p className="mt-0.5 text-xs text-px-mist">{description}</p>
        {locked ? (
          <p className="mt-1 text-xs text-px-mist/80">
            Required — this can&apos;t be turned off.
          </p>
        ) : null}
      </div>
      <Switch.Root
        checked={checked}
        onCheckedChange={onChange}
        disabled={locked}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors outline-none",
          locked ? "cursor-not-allowed opacity-60" : "",
          checked ? "bg-px-pink" : "bg-px-plum-700",
          "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        )}
      >
        <Switch.Thumb
          className={cn(
            "block size-5 rounded-full bg-white shadow ring-0 transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5",
          )}
        />
      </Switch.Root>
    </div>
  );
}
