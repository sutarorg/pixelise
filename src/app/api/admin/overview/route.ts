/**
 * GET /api/admin/overview
 *
 * Aggregated metrics for the overview page. All values are real backend
 * values — the frontend renders loading/empty/error states, never invented
 * numbers. Optional fields are null when the backend has no data.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


export async function GET() {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const [
    usersRes,
    purchasesRes,
    jobsRes,
    holdsRes,
    emailsRes,
    auditRes,
  ] = await Promise.all([
    svc.from("profiles").select("id"),
    svc.from("purchases").select("id, amount_cents, status"),
    svc.from("generation_jobs").select("id, status, created_at, updated_at"),
    svc.from("credit_holds").select("id").eq("status", "reserved"),
    svc.from("email_outbox").select("id, status"),
    svc.from("audit_logs").select("id, type, actor, action, summary, created_at").order("created_at", { ascending: false }).limit(10),
  ]);

  const profiles = usersRes.data ?? [];
  const purchases = purchasesRes.data ?? [];
  const jobs = jobsRes.data ?? [];

  const revenuePaise = purchases
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + (p.amount_cents as number), 0);

  const completedJobs = jobs.filter((j) => j.status === "completed");
  const failedJobs = jobs.filter((j) => j.status === "failed");
  const unresolvedJobs = jobs.filter((j) =>
    ["queued", "submitting", "submitted", "processing", "downloading", "storing", "needs_review"].includes(
      j.status as string,
    ),
  );

  // Average generation time (only for completed jobs with both timestamps).
  const timedJobs = completedJobs.filter(
    (j) => j.created_at && j.updated_at,
  );
  const avgSeconds =
    timedJobs.length > 0
      ? Math.round(
          timedJobs.reduce((sum, j) => {
            const diff = new Date(j.updated_at as string).getTime() - new Date(j.created_at as string).getTime();
            return sum + diff / 1000;
          }, 0) / timedJobs.length,
        )
      : null;

  const emailFailures = (emailsRes.data ?? []).filter((e) => e.status === "failed").length;

  const recentActivity = (auditRes.data ?? []).map((a) => ({
    id: a.id as string,
    type: a.type as string,
    actor: a.actor as string,
    summary: a.summary as string,
    createdAt: a.created_at as string,
    href: undefined as string | undefined,
  }));

  return ok({
    metrics: {
      registeredUsers: profiles.length,
      purchases: purchases.length,
      revenuePaise,
      generatedVideos: completedJobs.length,
      generationSucceeded: completedJobs.length,
      generationFailed: failedJobs.length,
      averageGenerationSeconds: avgSeconds,
      unresolvedJobs: unresolvedJobs.length,
      outstandingReservations: holdsRes.data?.length ?? 0,
      xaiCostPaise: null,
      r2StorageBytes: null,
      emailFailures,
    },
    recentActivity,
    alerts: buildAlerts(jobs, holdsRes.data ?? [], emailsRes.data ?? []),
  });
}

function buildAlerts(
  jobs: { status: string }[],
  holds: unknown[],
  emails: { status: string }[],
) {
  const alerts: {
    id: string;
    level: "info" | "warning" | "danger";
    title: string;
    detail: string;
    createdAt: string;
    href?: string;
  }[] = [];

  const unknownJobs = jobs.filter((j) => j.status === "submission_unknown");
  if (unknownJobs.length > 0) {
    alerts.push({
      id: "submission-unknown",
      level: "warning",
      title: `${unknownJobs.length} generation(s) need manual review`,
      detail: "These jobs have an uncertain provider submission outcome and must be reconciled by lookup, not auto-resubmitted.",
      createdAt: new Date().toISOString(),
      href: "/admin/generations",
    });
  }

  if (holds.length > 0) {
    alerts.push({
      id: "outstanding-reservations",
      level: "info",
      title: `${holds.length} outstanding credit reservation(s)`,
      detail: "Credit holds that have not yet been captured or released.",
      createdAt: new Date().toISOString(),
      href: "/admin/credits",
    });
  }

  const failedEmails = emails.filter((e) => e.status === "failed").length;
  if (failedEmails > 0) {
    alerts.push({
      id: "email-failures",
      level: "warning",
      title: `${failedEmails} email delivery failure(s)`,
      detail: "Failed emails may need manual retry.",
      createdAt: new Date().toISOString(),
      href: "/admin/emails",
    });
  }

  return alerts;
}
