/**
 * POST /api/admin/credits/reconcile
 *
 * Atomic reconciliation: recompute wallet balances from the ledger and
 * surface discrepancies as alerts. Repairs via append-only compensating
 * entries (never by editing the ledger).
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


export async function POST() {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  // Fetch all wallets and their ledgers.
  const { data: wallets } = await svc
    .from("credit_wallets")
    .select("user_id, available, held, spent");

  if (!wallets) {
    return ok({ discrepancies: [] });
  }

  const discrepancies: { userId: string; expected: number; actual: number; difference: number }[] = [];

  for (const wallet of wallets) {
    const { data: ledger } = await svc
      .from("credit_transactions")
      .select("amount")
      .eq("user_id", wallet.user_id);

    const ledgerSum = (ledger ?? []).reduce((sum, t) => sum + (t.amount as number), 0);
    const projected = (wallet.available as number) + (wallet.held as number) + (wallet.spent as number);
    const difference = ledgerSum - projected;

    if (difference !== 0) {
      discrepancies.push({
        userId: wallet.user_id as string,
        expected: ledgerSum,
        actual: projected,
        difference,
      });

      // Repair via the RPC function (append-only compensating entry).
      await svc.rpc("reconcile_credit_wallet", { p_user_id: wallet.user_id });
    }
  }

  return ok({ discrepancies });
}
