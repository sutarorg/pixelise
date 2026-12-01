/**
 * POST /api/studio/videos/[id]/variation
 *
 * Creates another variation as a new generation (requires another credit).
 * Validates the video ownership and the script version, then creates a new
 * job using the same product/creator context.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { z } from "zod";


type Ctx = { params: Promise<{ id: string }> };

const variationSchema = z.object({
  scriptVersionId: z.string().uuid(),
});

export async function POST(request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = variationSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the variation request.");
  }

  // Load the source video (asset) to get the product/creator context.
  const { data: sourceAsset } = await svc
    .from("assets")
    .select("id, job_id, project_id, product_id, generation_jobs(project_id, script_id, creator_id)")
    .eq("id", id)
    .eq("user_id", userId)
    .eq("purpose", "generation_output")
    .maybeSingle();
  if (!sourceAsset) {
    return fail("not_found", "This record isn't available.");
  }

  const jobArr = sourceAsset.generation_jobs as Record<string, unknown>[] | null;
  const job = Array.isArray(jobArr) ? jobArr[0] ?? null : jobArr;
  const projectId = (sourceAsset.project_id as string) ?? (job?.project_id as string) ?? null;
  const productId = (sourceAsset.product_id as string) ?? null;
  const creatorId = (job?.creator_id as string) ?? "";

  if (!productId || !creatorId || !projectId) {
    return fail("conflict", "The source video does not have enough context for a variation.");
  }

  // Validate the script version.
  const { data: script } = await svc
    .from("ad_scripts")
    .select("id, approved, prompt_text")
    .eq("id", parsed.data.scriptVersionId)
    .maybeSingle();
  if (!script || script.approved !== true) {
    return fail("conflict", "Use an approved, locked script version.");
  }

  // Create the new job.
  const idempotencyKey = `job:${userId}:${productId}:${parsed.data.scriptVersionId}:${Date.now()}`;
  const { data: newJob, error: jobErr } = await svc
    .from("generation_jobs")
    .insert({
      user_id: userId,
      project_id: projectId,
      script_id: parsed.data.scriptVersionId,
      creator_id: creatorId,
      provider: "xai",
      status: "queued",
      stage: "queued",
      resolution: "720p",
      aspect_ratio: "9:16",
      duration_seconds: 15,
      generate_audio: true,
      prompt_text: script.prompt_text,
      idempotency_key: idempotencyKey,
    })
    .select("id")
    .single();

  if (jobErr) {
    return fail("server_error", "Could not create the variation job.");
  }

  const { error: reserveErr } = await svc.rpc("reserve_generation_credit", {
    p_generation_id: newJob.id as string,
    p_idempotency_key: idempotencyKey,
  });

  if (reserveErr) {
    const code = reserveErr.code ?? "";
    if (code === "22023") {
      return fail("insufficient_credits", "Your balance is too low for this action. Add credits to continue.");
    }
    return fail("server_error", "Could not reserve a credit for this variation.");
  }

  await svc.from("video_submit_queue").insert({
    job_id: newJob.id,
    payload: { job_id: newJob.id, user_id: userId },
  });

  return ok({ jobId: newJob.id as string, status: "queued" as const });
}
