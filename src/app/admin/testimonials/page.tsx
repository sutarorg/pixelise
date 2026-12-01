"use client";

/**
 * Admin testimonials — authenticity / consent approval workflow, plus brand
 * strip management. The five supplied testimonials default to
 * `pending_verification` / unpublished until the owner confirms each review is
 * genuine and public use is authorized. An admin can mark verified only with an
 * evidence/consent record recorded in the audit trail. No invented company,
 * role, photo, rating or client proof.
 *
 * The brand strip distinguishes text references to brands from actual
 * customers/partners — a brand is never labeled a Pixelise customer without
 * evidence/authorization.
 */

import { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Loader2,
  Check,
} from "lucide-react";
import { adminClient, AdminError } from "@/lib/admin/client";
import { useResource } from "@/lib/admin/use-resource";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill, AdminLoading, AdminErrorState } from "@/components/admin/admin-states";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AdminTestimonial, BrandStrip } from "@/lib/admin/models";

export default function AdminTestimonialsPage() {
  const testimonials = useResource(
    () => adminClient.testimonials({ pageSize: 50 }).then((r) => r.testimonials),
    [],
  );
  const brandStrip = useResource(() => adminClient.brandStrip(), []);

  return (
    <div className="mx-auto w-full max-w-4xl">
      <AdminPageHeader
        title="Testimonials & brand strip"
        description="Owner review workflow for testimonial authenticity and consent, plus brand-strip authorization."
      />

      <div className="space-y-6">
        <TestimonialsSection state={testimonials} />
        <BrandStripSection state={brandStrip} />
      </div>
    </div>
  );
}

function TestimonialsSection({
  state,
}: {
  state: ReturnType<typeof useResource<AdminTestimonial[]>>;
}) {
  const [dialog, setDialog] = useState<
    | { type: "verify"; id: string }
    | { type: "reject"; id: string }
    | null
  >(null);

  return (
    <section className="space-y-4">
      <h2 className="font-display text-sm font-semibold text-px-ink">
        Testimonial approval
      </h2>
      <p className="-mt-2 text-xs text-px-mist">
        Default publication state is pending verification. Mark verified only
        with an evidence/consent record.
      </p>

      {state.status === "loading" ? (
        <AdminLoading label="Loading testimonials…" lines={4} />
      ) : state.status === "error" ? (
        <AdminErrorState
          title="Can’t load testimonials"
          message={state.error.userMessage}
          onRetry={state.reload}
        />
      ) : state.data.length === 0 ? (
        <p className="rounded-xl border border-px-plum-700/10 bg-white p-4 text-sm text-px-mist">
          No testimonial records yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {state.data.map((t) => (
            <li key={t.id} className="rounded-xl border border-px-plum-700/10 bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-px-ink">{t.name}</p>
                  <p className="mt-1 text-sm italic text-px-ink/90">“{t.quote}”</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusPill status={t.status} />
                    {t.rating !== null ? (
                      <span className="text-xs text-px-mist">★ {t.rating}</span>
                    ) : null}
                    {t.consentReference ? (
                      <span className="text-xs text-px-mist">
                        Consent: {t.consentReference}
                      </span>
                    ) : null}
                    {t.verifiedOn ? (
                      <span className="text-xs text-px-mist">
                        Verified {t.verifiedOn}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <Button
                    size="sm"
                    onClick={() => setDialog({ type: "verify", id: t.id })}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Verify
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDialog({ type: "reject", id: t.id })}
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Reject
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {dialog ? (
        <TestimonialDialog
          type={dialog.type}
          id={dialog.id}
          onClose={() => setDialog(null)}
          onChanged={state.reload}
        />
      ) : null}
    </section>
  );
}

function TestimonialDialog({
  type,
  id,
  onClose,
  onChanged,
}: {
  type: "verify" | "reject";
  id: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [consentReference, setConsentReference] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      if (type === "verify") {
        if (!consentReference.trim()) {
          setError("A consent reference is required to verify a testimonial.");
          setSubmitting(false);
          return;
        }
        await adminClient.verifyTestimonial(id, {
          consentReference,
          note: note || undefined,
        });
      } else {
        if (!note.trim()) {
          setError("A rejection note is required.");
          setSubmitting(false);
          return;
        }
        await adminClient.rejectTestimonial(id, note);
      }
      onChanged();
      onClose();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t complete the action.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open onOpenChange={(v) => (v ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {type === "verify" ? "Verify testimonial" : "Reject testimonial"}
          </DialogTitle>
          <DialogDescription>
            {type === "verify"
              ? "Verification requires a consent/evidence reference recorded in the audit trail. Without it, the testimonial stays unpublished."
              : "Rejection requires a note recorded in the audit trail."}
          </DialogDescription>
        </DialogHeader>

        {type === "verify" ? (
          <div className="space-y-3">
            <div>
              <Label>Consent / evidence reference (required)</Label>
              <Input
                value={consentReference}
                onChange={(e) => setConsentReference(e.target.value)}
                placeholder="e.g. consent-2026-001"
              />
            </div>
            <div>
              <Label>Note (optional)</Label>
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Review note…" />
            </div>
          </div>
        ) : (
          <div>
            <Label>Rejection note (required)</Label>
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Explain why this testimonial is rejected…"
            />
          </div>
        )}

        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
            {type === "verify" ? "Mark verified" : "Reject"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BrandStripSection({
  state,
}: {
  state: ReturnType<typeof useResource<BrandStrip>>;
}) {
  const [attestation, setAttestation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function authorize() {
    if (!attestation.trim()) {
      setError("An attestation is required to authorize the brand strip.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setSaved(false);
    try {
      await adminClient.authorizeBrandStrip(attestation);
      setSaved(true);
      setAttestation("");
      state.reload();
    } catch (cause) {
      setError(cause instanceof AdminError ? cause.userMessage : "Couldn’t authorize.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
      <h2 className="font-display text-sm font-semibold text-px-ink">Brand strip</h2>
      <p className="-mt-2 text-xs text-px-mist">
        Brand names are text references to the Indian consumer market — they are
        not, by default, Pixelise customers or partners. Authorization requires
        written proof from the owner.
      </p>

      {state.status === "loading" ? (
        <AdminLoading label="Loading brand strip…" lines={2} />
      ) : state.status === "error" ? (
        <AdminErrorState
          title="Can’t load brand strip"
          message={state.error.userMessage}
          onRetry={state.reload}
        />
      ) : (
        <div className="mt-4 space-y-4">
          <div className="flex items-center gap-2">
            <StatusPill status={state.data.authorized ? "verified" : "pending_verification"} />
            <span className="text-xs text-px-mist">
              {state.data.authorized
                ? "Authorized — brands may be presented as Pixelise customers."
                : "Not authorized — brands are shown as market references only."}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {state.data.names.map((name) => (
              <span
                key={name}
                className="rounded-full border border-px-plum-700/15 bg-px-plum-700/5 px-3 py-1 text-sm text-px-ink"
              >
                {name}
              </span>
            ))}
          </div>

          {state.data.disclaimer ? (
            <p className="rounded-lg bg-px-plum-700/5 p-3 text-xs text-px-mist">
              {state.data.disclaimer}
            </p>
          ) : null}

          {!state.data.authorized ? (
            <div className="space-y-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
              <p className="flex items-start gap-1.5 text-xs text-amber-700">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Never label these brands as Pixelise customers without written
                evidence and owner authorization.
              </p>
              <div>
                <Label>Owner attestation (required)</Label>
                <Input
                  value={attestation}
                  onChange={(e) => setAttestation(e.target.value)}
                  placeholder="Record written proof of customer/partner authorization…"
                />
              </div>
              {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={authorize} disabled={submitting}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
                  Authorize brand strip
                </Button>
                {saved ? (
                  <span className="text-xs text-emerald-600">Authorized</span>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
