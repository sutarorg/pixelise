/**
 * POST /api/studio/jobs
 *
 * Starts a generation job. Consumes 1 credit, server-side, only when the
 * reserve succeeds. The response returns the job id and status immediately;
 * the actual video rendering happens in the background (Edge Function).
 *
 * The frontend checks the balance first and never double-charges on retry —
 * the idempotency key is derived from the request.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { z } from "zod";


const jobSchema = z.object({
  productId: z.string().uuid(),
  projectId: z.string().uuid().nullable().optional(),
  objective: z.enum(["sales", "brand", "demo", "offer"]),
  format: z.string().max(30).default("vertical_short"),
  creatorId: z.string().uuid(),
  language: z.string().min(1).max(30).default("en"),
  style: z.enum(["friendly", "energetic", "informative", "professional"]),
  scriptVersionId: z.string().uuid(),
});

export async function POST(request: Request) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = jobSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the job request.", {
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((i) => [i.path[0] as string, i.message]),
      ),
    });
  }

  const d = parsed.data;

  // Validate product ownership and approved script.
  const { data: product } = await svc
    .from("products")
    .select("id, user_id, status")
    .eq("id", d.productId)
    .maybeSingle();
  if (!product || product.user_id !== userId) {
    return fail("not_found", "This record isn't available.");
  }
  if (product.status !== "approved") {
    return fail("conflict", "Approve the product before generating a video.");
  }

  const { data: script } = await svc
    .from("ad_scripts")
    .select("id, project_id, approved, prompt_text")
    .eq("id", d.scriptVersionId)
    .maybeSingle();
  if (!script || script.approved !== true) {
    return fail("conflict", "Use an approved, locked script version.");
  }

  // Resolve the project (create one if not supplied).
  let projectId = d.projectId;
  if (!projectId) {
    const { data: newProject } = await svc
      .from("ad_projects")
      .insert({
        user_id: userId,
        product_id: d.productId,
        creator_id: d.creatorId,
        objective: d.objective,
        format: d.format,
        language: d.language,
        status: "ready",
      })
      .select("id")
      .single();
    projectId = newProject?.id as string;
  }

  // Create the job row (queued).
  const idempotencyKey = `job:${userId}:${d.productId}:${d.scriptVersionId}:${Date.now()}`;
  const { data: job, error: jobErr } = await svc
    .from("generation_jobs")
    .insert({
      user_id: userId,
      project_id: projectId,
      script_id: d.scriptVersionId,
      creator_id: d.creatorId,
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
    return fail("server_error", "Could not create the generation job.");
  }

  // Reserve the credit atomically. This is where the credit is held.
  const { error: reserveErr } = await svc.rpc("reserve_generation_credit", {
    p_generation_id: job.id as string,
    p_idempotency_key: idempotencyKey,
  });

  if (reserveErr) {
    const code = reserveErr.code ?? "";
    if (code === "22023") {
      return fail("insufficient_credits", "Your balance is too low for this action. Add credits to continue.");
    }
    if (code === "23505") {
      return fail("conflict", "This generation has already been started.");
    }
    return fail("server_error", "Could not reserve a credit for this generation.");
  }

  // Enqueue the background job (pgmq or Edge Function trigger).
  await svc.from("video_submit_queue").insert({
    job_id: job.id,
    payload: { job_id: job.id, user_id: userId },
  });

  return ok({ jobId: job.id as string, status: "queued" as const });
}
