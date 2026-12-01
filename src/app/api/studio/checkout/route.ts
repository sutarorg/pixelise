/**
 * POST /api/studio/checkout
 *
 * Creates a Dodo Payments one-time checkout session for a credit pack.
 * The frontend sends only the package id; the price is never created
 * client-side. Returns the checkout URL the user is redirected to.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { z } from "zod";


const checkoutSchema = z.object({
  packageId: z.enum(["mini", "creator", "growth", "agency"]),
});

export async function POST(request: Request) {
  const config = getConfigSafe();
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  if (!config.dodo) {
    return fail("not_connected", "Checkout is not connected on this deployment.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please choose a valid credit pack.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  // Load the authoritative pack from the DB (code matches packageId).
  const packCode = parsed.data.packageId.toUpperCase();
  const { data: pack, error: packErr } = await svc
    .from("credit_packs")
    .select("*")
    .eq("code", packCode)
    .maybeSingle();

  if (packErr || !pack || !pack.active) {
    return fail("conflict", "That credit pack is not available right now.");
  }

  // Create a pending purchase row first (idempotency key).
  const idempotencyKey = `checkout:${userId}:${pack.id}:${Date.now()}`;
  const { data: purchase, error: purchaseErr } = await svc
    .from("purchases")
    .insert({
      user_id: userId,
      pack_id: pack.id,
      credits: pack.credits,
      amount_cents: pack.amount_cents,
      currency: pack.currency,
      idempotency_key: idempotencyKey,
      status: "pending",
    })
    .select("id")
    .single();

  if (purchaseErr) {
    return fail("server_error", "Could not start the checkout.");
  }

  // Create the Dodo checkout session.
  const dodoRes = await fetch("https://api.dodopayments.com/checkouts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.dodo.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      product_cart: [{ product_id: pack.dodo_product_id }],
      customer: { email: (await clientEmail(userId, svc)) ?? ""},
      billing_currency: "INR",
      billing_address: { country: "IN" },
      allowed_payment_method_types: ["upi_intent", "credit", "debit", "apple_pay"],
      custom_fields: { purchase_id: purchase.id, pack_code: pack.code },
      metadata: { purchase_id: purchase.id, user_id: userId },
    }),
  });

  if (!dodoRes.ok) {
    await dodoRes.text();
    return fail("server_error", "Could not reach the payment provider.");
  }

  const dodoData = (await dodoRes.json()) as { checkout_url?: string };
  if (!dodoData.checkout_url) {
    return fail("server_error", "The payment provider did not return a checkout URL.");
  }

  // Store the Dodo checkout id on the purchase for webhook matching.
  await svc
    .from("purchases")
    .update({ dodo_checkout_id: dodoData.checkout_url })
    .eq("id", purchase.id);

  return ok({ checkoutUrl: dodoData.checkout_url });
}

async function clientEmail(userId: string, svc: ReturnType<typeof createServiceClient>) {
  if (!svc) return null;
  const { data } = await svc.auth.admin.getUserById(userId);
  return data.user?.email ?? null;
}
