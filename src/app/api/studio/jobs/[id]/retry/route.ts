/**
 * POST /api/studio/jobs/[id]/retry
 *
 * Retries a failed job. Only allowed when the backend reports the job as
 * retryable (failed but within the attempt limit). Does not consume a second
 * credit — the original hold is reused.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data, error } = await svc
    .from("generation_jobs")
    .select("id, status, attempt_count, max_attempts, credit_state")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not load the job.");
  }
  if (!data) {
    return fail("not_found", "This record isn't available.");
  }

  const isRetryable =
    data.status === "failed" &&
    (data.attempt_count as number) < (data.max_attempts as number) &&
    data.credit_state !== "captured";

  if (!isRetryable) {
    return fail("conflict", "This job can't be retried right now.");
  }

  // Re-queue the job and re-enqueue the submit task.
  const { error: updateErr } = await svc
    .from("generation_jobs")
    .update({
      status: "queued",
      stage: "queued",
      error_detail: null,
      attempt_count: (data.attempt_count as number) + 1,
    })
    .eq("id", id)
    .eq("user_id", userId);

  if (updateErr) {
    return fail("server_error", "Could not retry the job.");
  }

  await svc.from("video_submit_queue").insert({
    job_id: data.id as string,
    payload: { job_id: data.id as string, user_id: userId },
  });

  return ok({ jobId: data.id as string, status: "queued" as const });
}
