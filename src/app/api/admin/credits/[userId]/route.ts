/**
 * GET /api/admin/credits/[userId]
 *
 * Immutable transaction ledger + holds/reservations for one wallet.
 * A non-zero discrepancy surfaces as an alert.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { mapLedgerEntry } from "@/lib/server/studio-mappers";


type Ctx = { params: Promise<{ userId: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { userId } = await ctx.params;
  const { data: wallet } = await svc
    .from("credit_wallets")
    .select("*, profiles(full_name, email)")
    .eq("user_id", userId)
    .maybeSingle();

  if (!wallet) {
    return fail("not_found", "That wallet does not exist.");
  }

  const [ledgerRes, holdsRes] = await Promise.all([
    svc.from("credit_transactions")
      .select("id, type, amount, balance_after, created_at, reason")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100),
    svc.from("credit_holds")
      .select("id, at, status, amount, note, created_at, captured_at, released_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const ledger = (ledgerRes.data ?? []).map(mapLedgerEntry);
  const ledgerSum = ledger.reduce((sum, e) => sum + e.amount, 0);
  const projected = wallet.available + wallet.held + wallet.spent;
  const discrepancy = ledgerSum - projected;

  return ok({
    wallet: {
      userId: wallet.user_id as string,
      userName: (wallet.profiles as { full_name?: string } | null)?.full_name ?? null,
      email: (wallet.profiles as { email?: string } | null)?.email ?? "",
      credits: wallet.available as number,
      holds: wallet.held as number,
      updatedAt: wallet.updated_at as string,
      ledger,
      holdEntries: (holdsRes.data ?? []).map((h) => ({
        at: h.created_at as string,
        action: h.status as "reserved" | "captured" | "released",
        amount: h.amount as number,
        note: (h.note as string) ?? undefined,
      })),
      discrepancy: discrepancy === 0 ? null : discrepancy,
    },
  });
}
