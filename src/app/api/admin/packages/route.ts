/**
 * GET /api/admin/packages
 *
 * The four fixed launch packages with Dodo mapping. No subscriptions —
 * the four packages are one-time only.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


export async function GET() {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { data, error } = await svc
    .from("credit_packs")
    .select("*")
    .order("sort_order");

  if (error) {
    return fail("server_error", "Could not load packages.");
  }

  const packages = (data ?? []).map((p) => ({
    id: p.code as "mini" | "creator" | "growth" | "agency",
    name: p.name as string,
    credits: p.credits as number,
    pricePaise: (p.amount_cents as number) * 100,
    currency: p.currency as "INR",
    dodoProductId: p.dodo_product_id as string | null,
    dodoPriceId: p.dodo_price_id as string | null,
    active: p.active as boolean,
  }));

  return ok({ packages });
}
