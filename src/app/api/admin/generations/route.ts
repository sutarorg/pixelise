/**
 * GET /api/admin/generations
 *
 * The generation queue. Status filter, search, and pagination applied
 * server-side. Search matches generation ID, user ID, provider request ID,
 * and project ID.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { parsePagination } from "@/lib/server/admin-helpers";


export async function GET(request: Request) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { searchParams } = new URL(request.url);
  const { page, pageSize, from } = parsePagination(searchParams);
  const status = searchParams.get("status") ?? "";
  const search = searchParams.get("search") ?? "";

  let query = svc
    .from("generation_jobs")
    .select("*, profiles(full_name)")
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) {
    return fail("server_error", "Could not load generations.");
  }

  const generations = (data ?? [])
    .filter((j) => {
      if (search) {
        const hay = `${j.id} ${j.user_id} ${j.provider_request_id ?? ""} ${j.project_id ?? ""}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    })
    .map((j) => ({
      id: j.id as string,
      userId: j.user_id as string,
      userName: (j.profiles as { full_name?: string } | null)?.full_name ?? null,
      projectId: j.project_id as string | null,
      providerRequestId: j.provider_request_id as string | null,
      status: j.status as string,
      stage: j.stage as string,
      resolution: j.resolution as string,
      model: j.model as string,
      attemptCount: j.attempt_count as number,
      creditState: j.credit_state as "none" | "reserved" | "captured" | "released",
      durationSeconds: j.duration_seconds as number | null,
      error: j.error_detail as string | null,
      createdAt: j.created_at as string,
      updatedAt: j.updated_at as string,
    }));

  return ok({
    generations,
    total: generations.length,
    page,
    pageSize,
  });
}
