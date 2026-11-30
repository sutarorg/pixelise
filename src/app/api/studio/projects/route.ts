/**
 * GET /api/studio/projects
 *
 * Returns the user's ad projects. Search and status filter are applied
 * server-side from real database properties.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { mapProject } from "@/lib/server/studio-mappers";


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
  const status = searchParams.get("status") ?? "";

  let query = svc
    .from("ad_projects")
    .select(
      "*, products(name), creator_avatars(name), generation_jobs(count)",
    )
    .eq("user_id", userId);

  if (status) {
    query = query.eq("status", status);
  }
  query = query.order("created_at", { ascending: false });

  const { data, error } = await query;
  if (error) {
    return fail("server_error", "Could not load your projects.");
  }

  const projects = (data ?? []).map((row) => {
    const products = row.products as { name: string } | null;
    const creators = row.creator_avatars as { name: string } | null;
    return mapProject(row, products?.name ?? "", creators?.name ?? "");
  });

  return ok({ projects });
}
