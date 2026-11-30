/**
 * GET /api/studio/credits
 *
 * Returns the user's credit balance, the four real packs from the server, and
 * the append-only ledger. The frontend never invents a price.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { mapCreditPackage, mapLedgerEntry } from "@/lib/server/studio-mappers";


export async function GET() {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const [walletRes, packsRes, ledgerRes] = await Promise.all([
    svc.from("credit_wallets").select("available").eq("user_id", userId).maybeSingle(),
    svc.from("credit_packs").select("*").eq("active", true).order("sort_order"),
    svc.from("credit_transactions")
      .select("id, type, amount, balance_after, created_at, reason")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return ok({
    credits: walletRes.data?.available ?? 0,
    packages: (packsRes.data ?? []).map(mapCreditPackage),
    ledger: (ledgerRes.data ?? []).map(mapLedgerEntry),
  });
}
