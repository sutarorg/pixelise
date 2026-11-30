/**
 * POST /api/studio/script/versions
 *
 * Saves a script version (a regenerate or an edit). Each project's scripts
 * are versioned; the next version number is computed server-side.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { z } from "zod";


const versionSchema = z.object({
  script: z.object({
    hook: z.string().max(300),
    spoken: z.string().max(500),
    visualDirection: z.string().max(500),
    productAction: z.string().max(300),
    cta: z.string().max(300),
    warnings: z.array(z.object({ code: z.string(), detail: z.string() })).default([]),
  }),
  projectId: z.string().uuid(),
  label: z.string().max(100).default(""),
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

  const parsed = versionSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the script.");
  }

  const d = parsed.data;

  // Confirm the project belongs to the user.
  const { data: project } = await svc
    .from("ad_projects")
    .select("id, user_id")
    .eq("id", d.projectId)
    .maybeSingle();
  if (!project || project.user_id !== userId) {
    return fail("not_found", "This record isn't available.");
  }

  // Compute the next version number.
  const { data: existing } = await svc
    .from("ad_scripts")
    .select("version")
    .eq("project_id", d.projectId);
  const nextVersion = (existing?.reduce((max, r) => Math.max(max, r.version as number), 0) ?? 0) + 1;

  const promptText = [
    d.script.hook,
    d.script.spoken,
    d.script.visualDirection,
    d.script.productAction,
    d.script.cta,
  ].join("\n\n");

  const { data: created, error } = await svc
    .from("ad_scripts")
    .insert({
      project_id: d.projectId,
      version: nextVersion,
      hook: d.script.hook,
      dialogue: d.script.spoken,
      visual_direction: d.script.visualDirection,
      product_action: d.script.productAction,
      cta: d.script.cta,
      structured_data: { warnings: d.script.warnings },
      claim_warnings: d.script.warnings.map((w) => w.detail),
      approved: false,
      prompt_text: promptText,
    })
    .select("id, version, created_at")
    .single();

  if (error) {
    return fail("server_error", "Could not save the script version.");
  }

  return ok({
    versionId: created.id as string,
    version: created.version as number,
    label: d.label,
    createdAt: created.created_at as string,
  });
}
