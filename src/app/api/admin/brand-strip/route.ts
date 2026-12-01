/**
 * GET /api/admin/brand-strip
 *
 * Brand strip management — distinguishes text references from actual
 * customers/partners. `authorized` stays false until the owner supplies
 * written proof + authorization.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


export async function GET() {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { data, error } = await svc
    .from("brand_references")
    .select("brand_name, authorized")
    .order("brand_name");

  if (error) {
    return fail("server_error", "Could not load the brand strip.");
  }

  const allAuthorized = (data ?? []).every((b) => b.authorized);
  return ok({
    authorized: allAuthorized && (data ?? []).length > 0,
    names: (data ?? []).filter((b) => b.authorized).map((b) => b.brand_name as string),
    disclaimer: allAuthorized ? null : "Brands shown are referenced, not confirmed Pixelise customers.",
  });
}
