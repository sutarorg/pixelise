/**
 * GET /api/admin/categories
 *
 * The 10 avatar categories with creator counts computed from the database.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


export async function GET() {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const [categoriesRes, creatorsRes] = await Promise.all([
    svc.from("avatar_categories").select("slug, label, sort_order, id").order("sort_order"),
    svc.from("creator_avatars").select("id, category_id"),
  ]);

  const categories = categoriesRes.data ?? [];
  const creators = creatorsRes.data ?? [];

  const result = categories.map((cat) => ({
    slug: cat.slug as string,
    label: cat.label as string,
    creatorCount: creators.filter((c) => c.category_id === cat.id).length,
  }));

  return ok({ categories: result });
}
