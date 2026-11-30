/**
 * GET /api/admin/products
 *
 * User-submitted products with moderation status. Search, status filter,
 * and pagination applied server-side.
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
  const status = searchParams.get("status") ?? "";

  let query = svc
    .from("products")
    .select("*, profiles(full_name)")
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) {
    return fail("server_error", "Could not load products.");
  }

  const products = (data ?? [])
    .filter((p) => {
      if (search && !`${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    })
    .map((p) => ({
      id: p.id as string,
      name: p.name as string,
      category: p.category as string,
      ownerId: p.user_id as string,
      ownerName: (p.profiles as { full_name?: string } | null)?.full_name ?? null,
      status: p.status as "approved" | "pending" | "rejected",
      moderationNote: p.moderation_note as string | null,
      assetHealth: p.asset_health as "complete" | "missing_images" | "invalid_url",
      createdAt: p.created_at as string,
      updatedAt: p.updated_at as string,
      projectCount: null as number | null,
    }));

  return ok({
    products,
    total: products.length,
    page,
    pageSize,
  });
}
