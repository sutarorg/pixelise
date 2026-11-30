"use client";

/**
 * Profile settings: editable name and business name. Saves through the real
 * API. Loading, error and saved states are honest; the save is never
 * optimistically marked.
 */

import { useEffect, useState } from "react";
import { useResource } from "@/lib/studio/use-resource";
import { studioClient, StudioError } from "@/lib/studio/client";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import { StudioLoading, StudioErrorState } from "@/components/studio/studio-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, Check } from "lucide-react";

export default function ProfileSettingsPage() {
  const profile = useResource(() => studioClient.getProfile(), []);
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile.status === "success") {
      setFullName(profile.data.fullName ?? "");
      setBusinessName(profile.data.businessName ?? "");
    }
  }, [profile]);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    setFieldErrors({});
    try {
      await studioClient.updateProfile({ fullName, businessName });
      setSaving(false);
      setSaved(true);
    } catch (cause) {
      setSaving(false);
      if (cause instanceof StudioError) {
        setFieldErrors(cause.fieldErrors);
        setSaveError(cause.userMessage);
      } else {
        setSaveError("Couldn't save your profile. Try again.");
      }
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <StudioPageHeader
        title="Profile"
        actions={
          <StudioButtonLink href="/settings" variant="ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </StudioButtonLink>
        }
      />

      {profile.status === "loading" ? (
        <StudioLoading label="Loading your profile…" lines={3} />
      ) : profile.status === "error" ? (
        <StudioErrorState
          title="Can't load your profile"
          message={profile.error.userMessage}
          onRetry={profile.reload}
        />
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
            <Field label="Email" id="profile-email">
              <Input id="profile-email" value={profile.data.email} disabled />
              <p className="mt-1.5 text-xs text-px-mist">
                Your email is set by your account and can&apos;t be changed here.
              </p>
            </Field>
            <div className="mt-4">
              <Field label="Full name" id="profile-name" error={fieldErrors.fullName}>
                <Input
                  id="profile-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  placeholder="Optional"
                />
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Business name" id="profile-business" error={fieldErrors.businessName}>
                <Input
                  id="profile-business"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.businessName)}
                  placeholder="Optional"
                />
              </Field>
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
              Your profile was saved.
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block">
        {label}
      </Label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-destructive">{error}</p>
      ) : null}
    </div>
  );
}
