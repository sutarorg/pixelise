/**
 * POST /api/admin/creators/[id]/deactivate
 *
 * Toggles a creator to inactive. Audited.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";


type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { error } = await svc
    .from("creator_avatars")
    .update({ active: false })
    .eq("id", id);

  if (error) {
    return fail("server_error", "Could not deactivate the creator.");
  }

  await audit(svc, userId, "creator.deactivate", "creator", id, {}, clientIp(request));

  const { data } = await svc.from("creator_avatars").select("*").eq("id", id).maybeSingle();
  return ok({ creator: mapCreator(data!) });
}

function mapCreator(row: Record<string, unknown>) {
  return {
    id: row.id as string,
    code: row.code as string,
    name: row.name as string,
    categorySlug: row.category_slug as string,
    category: (row.category_slug as string).replace(/-/g, " ").replace(/\b\w/g, (s) => s.toUpperCase()),
    portraitUrl: row.portrait_url as string | null,
    testedLanguages: row.tested_languages as string[],
    active: row.active as boolean,
    assetHealth: row.asset_health as "ready" | "portrait_pending" | "asset_missing",
    isDefault: true,
  };
}
