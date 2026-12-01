/**
 * GET /api/admin/payments/[id] and POST /api/admin/payments/[id]/refund
 *
 * GET returns full payment detail. No card data, tax lines, or provider
 * secrets are returned.
 * POST issues a full refund. The authoritative state arrives via the Dodo
 * refund.succeeded webhook. Audited.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { audit, clientIp } from "@/lib/server/admin-helpers";


type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data, error } = await svc
    .from("purchases")
    .select("*, profiles(full_name), credit_packs(name)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not load the payment.");
  }
  if (!data) {
    return fail("not_found", "That payment does not exist.");
  }

  const pack = data.credit_packs as { name?: string } | null;
  return ok({
    payment: {
      id: data.id as string,
      dodoOrderId: data.dodo_order_id as string | null,
      userId: data.user_id as string,
      userName: (data.profiles as { full_name?: string } | null)?.full_name ?? null,
      packageId: (data.pack_id as string) ?? "",
      packageName: pack?.name ?? "",
      amountPaise: (data.amount_cents as number) * 100,
      currency: data.currency as "INR",
      status: (data.status as string) === "paid" ? "succeeded" : (data.status as string) === "refunded" ? "refunded" : (data.status as string) === "failed" ? "failed" : "pending",
      webhookVerified: data.dodo_webhook_event_id != null,
      webhookEventId: data.dodo_webhook_event_id as string | null,
      fulfillmentStatus: (data.fulfillment_status as string) === "fulfilled" ? "fulfilled" : "pending",
      refundState: (data.refund_state as string) === "reversed" ? "refunded" : "none",
      chargebackState: data.chargeback_state as "none" | "open" | "lost" | "won",
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
      invoiceUrl: null as string | null,
      metadata: null as Record<string, string> | null,
    },
  });
}

export async function POST(request: Request, ctx: Ctx) {
  const config = getConfigSafe();
  if (!config.dodo) {
    return fail("not_connected", "Payment refunds are not connected on this deployment.");
  }

  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data: purchase } = await svc
    .from("purchases")
    .select("id, dodo_order_id, user_id, amount_cents, currency")
    .eq("id", id)
    .maybeSingle();
  if (!purchase) {
    return fail("not_found", "That payment does not exist.");
  }

  if (!purchase.dodo_order_id) {
    return fail("conflict", "This payment has no Dodo order to refund.");
  }

  // Issue the refund via the Dodo API.
  const refundRes = await fetch(`https://api.dodopayments.com/refunds`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.dodo.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      order_id: purchase.dodo_order_id,
      amount: purchase.amount_cents,
      currency: purchase.currency,
      reason: "admin_requested",
      metadata: { purchase_id: purchase.id, admin_id: userId },
    }),
  });

  if (!refundRes.ok) {
    return fail("server_error", "Could not issue the refund.");
  }

  await svc.from("purchases").update({
    refund_state: "requested",
    refunded_at: new Date().toISOString(),
  }).eq("id", id);

  await audit(svc, userId, "payment.refund", "payment", id, { dodoOrderId: purchase.dodo_order_id }, clientIp(request));

  return ok({
    payment: {
      id,
      dodoOrderId: purchase.dodo_order_id,
      refundState: "requested",
    },
  });
}
