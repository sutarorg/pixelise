/**
 * POST /api/admin/generations/[id]/retry
 *
 * Retries a generation. Only when the backend reports retryable: true. The
 * frontend never blindly resubmits an uncertain (submission_unknown)
 * provider request — the backend's idempotency/reconciliation rules decide.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";


type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data: job, error } = await svc
    .from("generation_jobs")
    .select("id, status, attempt_count, max_attempts, credit_state")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not load the generation.");
  }
  if (!job) {
    return fail("not_found", "That generation does not exist.");
  }

  const retryable =
    job.status === "failed" &&
    (job.attempt_count as number) < (job.max_attempts as number) &&
    job.credit_state !== "captured";

  if (!retryable) {
    return fail("conflict", "This generation cannot be retried.");
  }

  await svc
    .from("generation_jobs")
    .update({
      status: "queued",
      stage: "queued",
      error_detail: null,
      attempt_count: (job.attempt_count as number) + 1,
    })
    .eq("id", id);

  await svc.from("video_submit_queue").insert({
    job_id: job.id as string,
    payload: { job_id: job.id as string },
  });

  await audit(svc, userId, "generation.retry", "generation", id, {}, clientIp(request));

  return ok({
    generation: {
      id: job.id as string,
      status: "queued",
      stage: "queued",
      attemptCount: (job.attempt_count as number) + 1,
      maxAttempts: job.max_attempts as number,
    },
  });
}
