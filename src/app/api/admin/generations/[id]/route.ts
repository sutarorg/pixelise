/**
 * GET /api/admin/generations/[id]
 *
 * Full generation trace and troubleshooting: timeline, prompt, script,
 * retry state, storage, credit history, error details.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data: job, error } = await svc
    .from("generation_jobs")
    .select("*, profiles(full_name), assets(id, bucket, object_key, byte_size, status), ad_scripts(id, version, dialogue, prompt_text)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not load the generation.");
  }
  if (!job) {
    return fail("not_found", "That generation does not exist.");
  }

  const { data: events } = await svc
    .from("generation_events")
    .select("id, at, stage, detail, status")
    .eq("job_id", id)
    .order("created_at", { ascending: true });

  const { data: holds } = await svc
    .from("credit_holds")
    .select("id, at, status, amount, note, created_at, captured_at, released_at")
    .eq("generation_id", id);

  const asset = (job.assets as { id: string; bucket: string; object_key: string; byte_size: number | null; status: string } | null);
  const script = job.ad_scripts as { id: string; version: number; dialogue: string; prompt_text: string } | null;

  return ok({
    generation: {
      id: job.id as string,
      userId: job.user_id as string,
      userName: (job.profiles as { full_name?: string } | null)?.full_name ?? null,
      projectId: job.project_id as string | null,
      providerRequestId: job.provider_request_id as string | null,
      status: job.status as string,
      stage: job.stage as string,
      resolution: job.resolution as string,
      model: job.model as string,
      attemptCount: job.attempt_count as number,
      creditState: job.credit_state as "none" | "reserved" | "captured" | "released",
      durationSeconds: job.duration_seconds as number | null,
      error: job.error_detail as string | null,
      createdAt: job.created_at as string,
      updatedAt: job.updated_at as string,
      timeline: (events ?? []).map((e) => ({
        id: e.id as string,
        at: e.at as string,
        stage: e.stage as string,
        detail: e.detail as string,
        status: e.status as string,
      })),
      prompt: job.prompt_text as string | null,
      scriptVersionLabel: script ? `v${script.version}` : null,
      scriptSpoken: script?.dialogue ?? null,
      retryState: job.status === "failed" && job.attempt_count < job.max_attempts ? "retrying" as const : "idle" as const,
      nextPollAt: job.next_poll_at as string | null,
      storage: {
        status: asset ? (asset.status === "active" ? "stored" as const : "pending" as const) : "pending" as const,
        url: null as string | null,
        bytes: asset?.byte_size ?? null,
      },
      creditHistory: (holds ?? []).map((h) => ({
        at: h.created_at as string,
        action: h.status as "reserved" | "captured" | "released",
        amount: h.amount as number,
        note: (h.note as string) ?? undefined,
      })),
      errorCode: job.error_code as string | null,
      errorDetail: job.error_detail as string | null,
      retryable: job.status === "failed" && job.attempt_count < job.max_attempts,
    },
  });
}
