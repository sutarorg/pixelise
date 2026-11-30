/**
 * GET /api/admin/testimonials
 *
 * The testimonial records for owner review. Default publication state is
 * pending_verification until the owner confirms authenticity and public-use
 * authorization.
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
  const status = searchParams.get("status") ?? "";

  let query = svc
    .from("testimonials")
    .select("*")
    .order("sort_order")
    .range(from, from + pageSize - 1);

  if (status) {
    const map: Record<string, string> = {
      pending: "pending",
      verified: "verified",
      rejected: "rejected",
    };
    query = query.eq("status", map[status] ?? status);
  }

  const { data, error } = await query;
  if (error) {
    return fail("server_error", "Could not load testimonials.");
  }

  const testimonials = (data ?? []).map((t) => ({
    id: t.id as string,
    name: t.name as string,
    quote: t.quote as string,
    rating: t.rating as number | null,
    status: (t.status as string) === "verified" ? "verified" : (t.status as string) === "rejected" ? "rejected" : "pending_verification",
    consentReference: t.consent_reference as string | null,
    verifiedOn: t.verified_on as string | null,
    reviewedBy: t.reviewed_by as string | null,
    reviewNote: t.review_note as string | null,
  }));

  return ok({
    testimonials,
    total: testimonials.length,
    page,
    pageSize,
  });
}
