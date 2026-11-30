/**
 * GET /api/admin/payments
 *
 * Dodo payments / webhook / purchase list. Status filter, search, and
 * pagination applied server-side.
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
  const search = searchParams.get("search") ?? "";

  let query = svc
    .from("purchases")
    .select("*, profiles(full_name), credit_packs(name)")
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (status) {
    const map: Record<string, string> = {
      pending: "pending",
      succeeded: "paid",
      failed: "failed",
      refunded: "refunded",
      disputed: "pending",
    };
    query = query.eq("status", map[status] ?? status);
  }

  const { data, error } = await query;
  if (error) {
    return fail("server_error", "Could not load payments.");
  }

  const payments = (data ?? [])
    .filter((p) => {
      if (search) {
        const hay = `${p.id} ${p.dodo_order_id ?? ""} ${p.user_id} ${(p.credit_packs as { name?: string } | null)?.name ?? ""}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    })
    .map((p) => {
      const pack = p.credit_packs as { name?: string } | null;
      const packName = pack?.name ?? (p.package_name as string) ?? "";
      return {
        id: p.id as string,
        dodoOrderId: p.dodo_order_id as string | null,
        userId: p.user_id as string,
        userName: (p.profiles as { full_name?: string } | null)?.full_name ?? null,
        packageId: (p.pack_id as string) ?? "",
        packageName: packName,
        amountPaise: (p.amount_cents as number) * 100,
        currency: p.currency as "INR",
        status: (p.status as string) === "paid" ? "succeeded" : (p.status as string) === "refunded" ? "refunded" : (p.status as string) === "failed" ? "failed" : "pending",
        webhookVerified: p.dodo_webhook_event_id != null,
        webhookEventId: p.dodo_webhook_event_id as string | null,
        fulfillmentStatus: (p.fulfillment_status as string) === "fulfilled" ? "fulfilled" : "pending",
        refundState: (p.refund_state as string) === "reversed" ? "refunded" : "none",
        chargebackState: p.chargeback_state as "none" | "open" | "lost" | "won",
        createdAt: p.created_at as string,
        updatedAt: p.updated_at as string,
      };
    });

  return ok({
    payments,
    total: payments.length,
    page,
    pageSize,
  });
}
