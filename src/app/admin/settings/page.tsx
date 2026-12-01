"use client";

/**
 * Admin settings — safe operational toggles, support info and public content
 * configuration. Secrets are never rendered here; the view only reports whether
 * each integration key is configured. Secrets stay in the hosting environment
 * / Vault and are never exposed.
 */

import { useState } from "react";
import { KeyRound, Check, Loader2, Info } from "lucide-react";
import { adminClient, AdminError } from "@/lib/admin/client";
import { useResource } from "@/lib/admin/use-resource";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Button } from "@/components/ui/button";
import { AdminLoading, AdminErrorState } from "@/components/admin/admin-states";
import type { AdminSettings } from "@/lib/admin/models";

export default function AdminSettingsPage() {
  const state = useResource(() => adminClient.settings(), []);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <AdminPageHeader
        title="Settings"
        description="Operational toggles, public content flags and support info. Secrets stay in the hosting environment and are never rendered here."
      />

      {state.status === "loading" ? (
        <AdminLoading label="Loading settings…" lines={4} />
      ) : state.status === "error" ? (
        <AdminErrorState
          title="Can’t load settings"
          message={state.error.userMessage}
          onRetry={state.reload}
        />
      ) : (
        <SettingsEditor initial={state.data} />
      )}
    </div>
  );
}

function SettingsEditor({ initial }: { initial: AdminSettings }) {
  const [form, setForm] = useState<AdminSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await adminClient.updateSettings({
        supportEmail: form.supportEmail,
        publicContent: form.publicContent,
        operational: form.operational,
      });
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t save settings.");
    } finally {
      setSaving(false);
    }
  }

  const secrets: [string, boolean][] = [
    ["Supabase", form.secretsConfigured.supabase],
    ["Dodo Payments", form.secretsConfigured.dodo],
    ["xAI", form.secretsConfigured.xai],
    ["Cloudflare R2", form.secretsConfigured.r2],
    ["Resend", form.secretsConfigured.resend],
  ];

  return (
    <div className="space-y-5">
      {/* Secrets presence */}
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-px-ink">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          Integrations & secrets
        </h2>
        <p className="-mt-1 mb-3 text-xs text-px-mist">
          Only presence is shown — never the secret values themselves.
        </p>
        <ul className="space-y-2">
          {secrets.map(([label, configured]) => (
            <li key={label} className="flex items-center justify-between rounded-lg bg-px-plum-700/5 px-3 py-2">
              <span className="text-sm text-px-ink">{label}</span>
              {configured ? (
                <span className="flex items-center gap-1 text-xs text-emerald-600">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Configured
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-px-mist">
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  Not set
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Operational toggles */}      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">
          Operations
        </h2>
        <ul className="space-y-3">
          <label className="flex items-center justify-between">
            <div>
              <p className="text-sm text-px-ink">Maintenance mode</p>
              <p className="text-xs text-px-mist">Blocks the customer studio while the site is under maintenance.</p>
            </div>
            <input
              type="checkbox"
              checked={form.operational.maintenanceMode}
              onChange={(e) =>
                setForm({
                  ...form,
                  operational: { ...form.operational, maintenanceMode: e.target.checked },
                })
              }
              className="size-4 accent-px-magenta"
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-px-ink" htmlFor="retention">
                Generation retention (days)
              </label>
              <input
                id="retention"
                type="number"
                min={0}
                value={form.operational.generationRetentionDays}
                onChange={(e) =>
                  setForm({
                    ...form,
                    operational: {
                      ...form.operational,
                      generationRetentionDays: Math.max(0, Number(e.target.value) || 0),
                    },
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-px-plum-700/15 bg-white px-2.5 text-sm text-px-ink outline-none focus-visible:border-px-magenta focus-visible:ring-2 focus-visible:ring-px-magenta/20"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-px-ink" htmlFor="holdExpiry">
                Credit hold expiry (hours)
              </label>
              <input
                id="holdExpiry"
                type="number"
                min={0}
                value={form.operational.creditHoldExpiryHours}
                onChange={(e) =>
                  setForm({
                    ...form,
                    operational: {
                      ...form.operational,
                      creditHoldExpiryHours: Math.max(0, Number(e.target.value) || 0),
                    },
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-px-plum-700/15 bg-white px-2.5 text-sm text-px-ink outline-none focus-visible:border-px-magenta focus-visible:ring-2 focus-visible:ring-px-magenta/20"
              />
            </div>
          </div>
        </ul>
      </section>

      {/* Public content */}
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">
          Public content
        </h2>
        <ul className="space-y-3">
          {[
            ["testimonialsPublished", "Testimonials published", "Show verified testimonials on the marketing site."],
            ["brandStripAuthorized", "Brand strip authorized", "Brands may be presented as Pixelise customers (requires evidence)."],
            ["examplesPublished", "Examples published", "Show approved showcase assets publicly."],
          ].map(([key, title, desc]) => (
            <li key={key} className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-px-ink">{title}</p>
                <p className="text-xs text-px-mist">{desc}</p>
              </div>
              <label className="flex shrink-0 items-center">
                <input
                  type="checkbox"
                  checked={form.publicContent[key as keyof AdminSettings["publicContent"]]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      publicContent: {
                        ...form.publicContent,
                        [key]: e.target.checked,
                      },
                    })
                  }
                  className="size-4 accent-px-magenta"
                />
              </label>
            </li>
          ))}
        </ul>
      </section>

      {/* Support info */}
      <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">
          Support
        </h2>
        <div>
          <label className="mb-1 block text-xs font-medium text-px-ink" htmlFor="supportEmail">
            Support email
          </label>
          <input
            id="supportEmail"
            type="email"
            value={form.supportEmail ?? ""}
            onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            placeholder="support@pixelise.example"
            className="h-9 w-full rounded-lg border border-px-plum-700/15 bg-white px-2.5 text-sm text-px-ink outline-none focus-visible:border-px-magenta focus-visible:ring-2 focus-visible:ring-px-magenta/20"
          />
        </div>
        <p className="mt-2 text-xs text-px-mist">
          Site name: <span className="text-px-ink">{form.siteName}</span>
        </p>
      </section>

      {error ? (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-2">
        <Button onClick={save} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
          Save settings
        </Button>
        {saved ? <span className="text-sm text-emerald-600">Saved</span> : null}
      </div>
    </div>
  );
}
