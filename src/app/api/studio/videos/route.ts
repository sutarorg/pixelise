/**
 * GET /api/studio/videos
 *
 * Returns the user's video library (summaries without signed URLs). Search
 * and sort are applied server-side from real properties.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { mapVideo } from "@/lib/server/studio-mappers";


export async function GET(request: Request) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { searchParams } = new URL(request.url);
  const sort = searchParams.get("sort") ?? "newest";
  const projectId = searchParams.get("projectId");

  let query = svc
    .from("assets")
    .select("*, generation_jobs(status, resolution, aspect_ratio, duration_seconds, project_id, script_id, creator_id)")
    .eq("user_id", userId)
    .eq("purpose", "generation_output");

  if (projectId) {
    query = query.eq("project_id", projectId);
  }
  if (sort === "oldest") {
    query = query.order("created_at", { ascending: true });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) {
    return fail("server_error", "Could not load your videos.");
  }

  const videos = (data ?? []).map((row) => {
    const job = row.generation_jobs as Record<string, unknown> | null;
    return mapVideo({
      ...row,
      status: job?.status,
      resolution: job?.resolution,
      aspect_ratio: job?.aspect_ratio,
      duration_seconds: job?.duration_seconds,
      project_id: job?.project_id,
      job_id: row.job_id,
      script_id: job?.script_id,
      creator_id: job?.creator_id,
      product_id: row.product_id,
    });
  });

  return ok({ videos });
}
