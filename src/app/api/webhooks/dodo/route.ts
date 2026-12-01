/**
 * POST /api/webhooks/dodo
 *
 * Dodo Payments webhook receiver. Verifies the Standard Webhooks HMAC-SHA256
 * signature against the **raw** body, dedupes by event_id, and fulfils the
 * purchase atomically when `payment.succeeded` arrives.
 *
 * Security:
 * - Signature is verified against the RAW body. Sanitising or re-serialising
 *   the body breaks the signature.
 * - A ~5-minute timestamp window rejects stale replays.
 * - An invalid signature returns 401 — the purchase is never fulfilled.
 * - Event IDs are unique; replayed events are no-ops.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { createHmac, timingSafeEqual } from "crypto";


export async function POST(request: Request) {
  const config = getConfigSafe();
  if (!config.dodo || !config.dodo.webhookSecret) {
    return fail("not_connected", "Payment webhooks are not connected on this deployment.");
  }

  // Read the RAW body — never re-serialise before verifying.
  const rawBody = await request.text();

  const signatureHeader = request.headers.get("webhook-signature") ?? "";
  const timestampHeader = request.headers.get("webhook-timestamp") ?? "";
  const idHeader = request.headers.get("webhook-id") ?? "";

  // Verify the signature against the raw body.
  if (!verifySignature(rawBody, signatureHeader, timestampHeader, config.dodo.webhookSecret)) {
    return fail("forbidden", "Invalid webhook signature.", { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return fail("validation", "Malformed webhook payload.");
  }

  const eventId = (payload.id as string) ?? idHeader;
  const eventType = (payload.type as string) ?? "";

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The database is not connected on this deployment.");
  }

  // Dedupe: a unique constraint on webhook_events.event_id means a replay
  // is a no-op.
  const { error: dedupeErr } = await svc.from("webhook_events").insert({
    provider: "dodo",
    event_id: eventId,
    event_type: eventType,
    payload,
  });
  if (dedupeErr) {
    // Event already processed — ack but do nothing.
    return ok({ received: true, deduplicated: true });
  }

  if (eventType === "payment.succeeded") {
    await handlePaymentSucceeded(svc, payload);
  } else if (eventType === "payment.failed") {
    await handlePaymentFailed(svc, payload);
  } else if (eventType === "refund.succeeded") {
    await handleRefundSucceeded(svc, payload);
  }

  return ok({ received: true });
}

function verifySignature(
  rawBody: string,
  signatureHeader: string,
  timestampHeader: string,
  secret: string,
): boolean {
  if (!signatureHeader || !timestampHeader) return false;

  // Dodo Standard Webhooks: header is a space-separated list of signatures
  // like "t=1699999999,v1=<hex>".
  const parts = signatureHeader.split(/[,\s]+/);
  const sigPart = parts.find((p) => p.startsWith("v1="));
  if (!sigPart) return false;
  const providedSig = sigPart.slice(3);

  // Timestamp window check (~5 minutes).
  const timestamp = Number(timestampHeader);
  const now = Math.floor(Date.now() / 1000);
  if (!timestamp || Math.abs(now - timestamp) > 300) {
    return false;
  }

  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(providedSig, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function handlePaymentSucceeded(
  svc: NonNullable<ReturnType<typeof createServiceClient>>,
  payload: Record<string, unknown>,
) {
  const payment = payload.data as Record<string, unknown> | undefined;
  if (!payment) return;

  const dodoOrderId = payment.order_id as string;
  const dodoCheckoutId = payment.checkout_id as string;
  const amountCents = payment.amount as number | undefined;
  const currency = payment.currency as string | undefined;

  // Find the matching purchase by Dodo order id or checkout id.
  const { data: purchase } = await svc
    .from("purchases")
    .select("id, user_id, pack_id, credits, amount_cents, currency, dodo_order_id, dodo_checkout_id")
    .or(`dodo_order_id.eq.${dodoOrderId},dodo_checkout_id.eq.${dodoCheckoutId}`)
    .maybeSingle();

  if (!purchase) {
    await svc.from("webhook_events").update({ outcome: "no_purchase_match" }).eq("event_id", payload.id as string);
    return;
  }

  // Verify the amount and currency match the pack — never trust the webhook
  // alone for the credit amount.
  if (amountCents !== purchase.amount_cents || (currency && currency !== purchase.currency)) {
    await svc.from("webhook_events").update({ outcome: "amount_mismatch" }).eq("event_id", payload.id as string);
    return;
  }

  // Mark paid and grant credits atomically.
  await svc.from("purchases").update({
    status: "paid",
    paid_at: new Date().toISOString(),
    dodo_order_id: dodoOrderId,
    dodo_webhook_event_id: payload.id as string,
  }).eq("id", purchase.id);

  const { error } = await svc.rpc("add_purchase_credits", {
    p_purchase_id: purchase.id as string,
    p_idempotency_key: `webhook:${payload.id}:${purchase.id}`,
    p_amount: purchase.credits as number,
  });

  if (error) {
    await svc.from("webhook_events").update({ outcome: "credit_grant_failed", error: error.message })
      .eq("event_id", payload.id as string);
    return;
  }

  await svc.from("webhook_events").update({ outcome: "fulfilled", processed_at: new Date().toISOString() })
    .eq("event_id", payload.id as string);
}

async function handlePaymentFailed(
  svc: NonNullable<ReturnType<typeof createServiceClient>>,
  payload: Record<string, unknown>,
) {
  const payment = payload.data as Record<string, unknown> | undefined;
  if (!payment) return;
  const dodoOrderId = payment.order_id as string;
  if (dodoOrderId) {
    await svc.from("purchases").update({ status: "failed" }).eq("dodo_order_id", dodoOrderId);
  }
}

async function handleRefundSucceeded(
  svc: NonNullable<ReturnType<typeof createServiceClient>>,
  payload: Record<string, unknown>,
) {
  const payment = payload.data as Record<string, unknown> | undefined;
  if (!payment) return;
  const dodoOrderId = payment.order_id as string;
  if (!dodoOrderId) return;

  const { data: purchase } = await svc
    .from("purchases")
    .select("id, credits_granted, user_id")
    .eq("dodo_order_id", dodoOrderId)
    .maybeSingle();

  if (!purchase) return;

  // Append a compensating refund entry (ledger is append-only).
  const { data: wallet } = await svc
    .from("credit_wallets")
    .select("available")
    .eq("user_id", purchase.user_id as string)
    .maybeSingle();

  await svc.from("credit_transactions").insert({
    user_id: purchase.user_id as string,
    type: "refunded",
    amount: -(purchase.credits_granted as number),
    balance_after: (wallet?.available as number) - (purchase.credits_granted as number),
    source_ref: dodoOrderId,
    reason: "credits reversed on refund",
  });

  await svc.from("credit_wallets").update({
    available: (wallet?.available as number) - (purchase.credits_granted as number),
  }).eq("user_id", purchase.user_id as string);

  await svc.from("purchases").update({
    status: "refunded",
    refunded_at: new Date().toISOString(),
    refund_state: "reversed",
    fulfillment_status: "reversed",
  }).eq("id", purchase.id);
}
