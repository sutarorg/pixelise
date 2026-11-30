/**
 * GET /api/studio/purchases
 *
 * Returns the user's purchases. Status is shown truthfully: pending,
 * succeeded, failed, refunded. No invoice link is fabricated.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { mapPurchase } from "@/lib/server/studio-mappers";


export async function GET() {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { data, error } = await svc
    .from("purchases")
    .select(
      "id, pack_id, package_name, amount_cents, status, created_at, dodo_order_id",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return fail("server_error", "Could not load your purchases.");
  }

  return ok({ purchases: (data ?? []).map(mapPurchase) });
}
