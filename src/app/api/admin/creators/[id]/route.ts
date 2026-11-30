/**
 * /api/admin/creators/[id] — GET and PATCH a creator.
 *
 * GET returns the full creator profile/editor fields.
 * PATCH edits metadata. The backend enforces the 50-roster invariant: cannot
 * renumber avatars or create a 51st default avatar.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { z } from "zod";


type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  visualDescription: z.string().max(1000).optional(),
  setting: z.string().max(300).optional(),
  testedLanguages: z.array(z.string().max(30)).max(10).optional(),
});

function mapCreator(row: Record<string, unknown>) {
  return {
    id: row.id as string,
    code: row.code as string,
    name: row.name as string,
    categorySlug: row.category_slug as string,
    category: (row.category_slug as string)
      .replace(/-/g, " ")
      .replace(/\b\w/g, (s) => s.toUpperCase()),
    portraitUrl: row.portrait_url as string | null,
    testedLanguages: row.tested_languages as string[],
    active: row.active as boolean,
    assetHealth: row.asset_health as "ready" | "portrait_pending" | "asset_missing",
    isDefault: true,
    description: row.description as string,
    presentation: row.presentation as "feminine" | "masculine",
    visualDescription: row.visual_description as string,
    setting: row.setting as string,
  };
}

export async function GET(_request: Request, ctx: Ctx) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data, error } = await svc
    .from("creator_avatars")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not load the creator.");
  }
  if (!data) {
    return fail("not_found", "That creator does not exist.");
  }

  return ok({ creator: mapCreator(data) });
}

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
  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the creator details.", {
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((i) => [i.path[0] as string, i.message]),
      ),
    });
  }

  const d = parsed.data;
  const update: Record<string, unknown> = {};
  if (d.name !== undefined) update.name = d.name;
  if (d.description !== undefined) update.description = d.description;
  if (d.visualDescription !== undefined) update.visual_description = d.visualDescription;
  if (d.setting !== undefined) update.setting = d.setting;
  if (d.testedLanguages !== undefined) update.tested_languages = d.testedLanguages;

  const { data: updated, error } = await svc
    .from("creator_avatars")
    .update(update)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not update the creator.");
  }

  await audit(svc, userId, "creator.update", "creator", id, { fields: Object.keys(update) }, clientIp(request));

  return ok({ creator: mapCreator(updated!) });
}
