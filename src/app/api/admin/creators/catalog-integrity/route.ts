/**
 * GET /api/admin/creators/catalog-integrity
 *
 * Computed from the database, not hardcoded. The catalog integrity status:
 * expected 50 creators (10 categories × 5), actual count, and per-category
 * breakdown.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


export async function GET() {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const [categoriesRes, creatorsRes] = await Promise.all([
    svc.from("avatar_categories").select("slug, label").order("sort_order"),
    svc.from("creator_avatars").select("id, category_slug").eq("is_default", true),
  ]);

  const categories = categoriesRes.data ?? [];
  const creators = creatorsRes.data ?? [];

  const perCategory = categories.map((cat) => {
    const actual = creators.filter((c) => c.category_slug === cat.slug).length;
    return {
      slug: cat.slug as string,
      label: cat.label as string,
      expected: 5,
      actual,
    };
  });

  return ok({
    expected: 50,
    actual: creators.length,
    perCategory,
  });
}
