/**
 * GET /api/studio/jobs/[id]
 *
 * Returns job status for polling/Realtime fallback. The frontend renders the
 * real stage and never invents a percentage.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { mapJob } from "@/lib/server/studio-mappers";


type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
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
    .select("id, status, stage, project_id, provider_request_id, attempt_count, max_attempts, error_detail, created_at, updated_at")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not load the job.");
  }
  if (!data) {
    return fail("not_found", "This record isn't available.");
  }

  return ok({ job: mapJob(data) });
}
