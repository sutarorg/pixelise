/**
 * GET /api/studio/projects/[id]
 *
 * Returns a project with its script versions, generations (videos), and
 * settings. Cross-user access returns 404.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { mapProject, mapScriptVersion, mapVideo } from "@/lib/server/studio-mappers";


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
  const { data: project, error } = await svc
    .from("ad_projects")
    .select("*, products(name), creator_avatars(name)")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not load the project.");
  }
  if (!project) {
    return fail("not_found", "This record isn't available.");
  }

  const products = project.products as { name: string } | null;
  const creators = project.creator_avatars as { name: string } | null;

  const [scriptsRes, generationsRes] = await Promise.all([
    svc.from("ad_scripts").select("*").eq("project_id", id).order("version", { ascending: false }),
    svc.from("assets").select("*, generation_jobs(status, resolution, aspect_ratio, duration_seconds)")
      .eq("purpose", "generation_output")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  const baseProject = mapProject(project, products?.name ?? "", creators?.name ?? "");

  const scripts = (scriptsRes.data ?? []).map(mapScriptVersion);
  const generations = (generationsRes.data ?? []).map((row) => {
    const job = row.generation_jobs as Record<string, unknown> | null;
    return mapVideo({
      ...row,
      status: job?.status,
      resolution: job?.resolution,
      aspect_ratio: job?.aspect_ratio,
      duration_seconds: job?.duration_seconds,
      job_id: row.job_id,
      project_id: id,
    });
  });

  return ok({
    project: {
      ...baseProject,
      scripts,
      generations,
      settings: {
        objective: (project.objective as "sales" | "brand" | "demo" | "offer") ?? "sales",
        format: (project.format as string) ?? "vertical_short",
        language: (project.language as string) ?? "en",
        style: (project.tone as string) ?? "friendly",
        creatorId: project.creator_id as string,
      },
    },
  });
}
