/**
 * GET /api/admin/creators
 *
 * The 50-creator catalog (10 categories × 5 default avatars). Search,
 * category filter, active filter, and pagination are applied server-side.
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
  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const active = searchParams.get("active");

  let query = svc
    .from("creator_avatars")
    .select("*")
    .order("code", { ascending: true });

  if (category) {
    query = query.eq("category_slug", category);
  }
  if (active === "true") {
    query = query.eq("active", true);
  } else if (active === "false") {
    query = query.eq("active", false);
  }

  const { data, error } = await query.range(from, from + pageSize - 1);
  if (error) {
    return fail("server_error", "Could not load creators.");
  }

  const creators = (data ?? []).filter((c) => {
    if (search && !`${c.name} ${c.code} ${c.category_slug}`.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  }).map((c) => ({
    id: c.id as string,
    code: c.code as string,
    name: c.name as string,
    categorySlug: c.category_slug as string,
    category: (c.category_slug as string)
      .replace(/-/g, " ")
      .replace(/\b\w/g, (s) => s.toUpperCase()),
    portraitUrl: c.portrait_url as string | null,
    testedLanguages: c.tested_languages as string[],
    active: c.active as boolean,
    assetHealth: c.asset_health as "ready" | "portrait_pending" | "asset_missing",
    isDefault: true,
  }));

  return ok({
    creators,
    total: creators.length,
    page,
    pageSize,
  });
}
