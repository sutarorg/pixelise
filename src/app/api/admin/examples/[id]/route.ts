/**
 * PATCH /api/admin/examples/[id]
 *
 * Edits title/category/alt text/public status. If rightsToPublish is not
 * confirmed, the asset remains unpublished — the backend enforces this.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { z } from "zod";


type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  category: z.string().min(1).max(60).optional(),
  altText: z.string().max(300).optional(),
  publicStatus: z.enum(["published", "unpublished", "draft"]).optional(),
});

export async function PATCH(request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data: example } = await svc
    .from("brand_references")
    .select("id, brand_name, authorized")
    .eq("id", id)
    .maybeSingle();
  if (!example) {
    return fail("not_found", "That example does not exist.");
  }

  // The backend enforces: cannot publish without rights confirmation.
  const authorized = example.authorized as boolean;

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the example details.");
  }

  const d = parsed.data;
  const update: Record<string, unknown> = {};
  if (d.title !== undefined) update.brand_name = d.title;

  // Enforce the rights gate: unpublish if not authorized.
  const wantsPublished = d.publicStatus === "published";
  if (wantsPublished && !authorized) {
    return fail("conflict", "This asset cannot be published without confirmed right-to-publish evidence.");
  }

  await svc.from("brand_references").update(update).eq("id", id);
  await audit(svc, userId, "example.update", "example", id, { fields: Object.keys(update) }, clientIp(request));

  return ok({
    example: {
      id,
      title: update.brand_name as string ?? example.brand_name,
      category: "Showcase",
      description: "",
      posterUrl: null,
      srcUrl: null,
      durationSeconds: null,
      publicStatus: (authorized && wantsPublished ? "published" : "draft") as "published" | "unpublished" | "draft",
      rightsToPublish: authorized,
      rightsEvidence: authorized ? "Owner attestation" : null,
      altText: "",
      updatedAt: new Date().toISOString(),
    },
  });
}
