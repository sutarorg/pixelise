/**
 * process-email-queue — Edge Function
 *
 * Claims an email_queue message and dispatches the transactional email via
 * the Resend API. On success marks the outbox row as sent; on failure marks
 * it as failed with an error. Retries with backoff via the attempt counter.
 *
 * Deployed to Supabase Edge Functions with RESEND_API_KEY +
 * RESEND_FROM_EMAIL secrets in Vault.
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const RESEND_FROM_EMAIL = Deno.env.get("RESEND_FROM_EMAIL") ?? "onboarding@resend.dev";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const claim = await supabase.rpc("claim_email");
  if (claim.error || !claim.data || claim.data.length === 0) {
    return new Response(JSON.stringify({ dispatched: false }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const queued = claim.data[0] as { outbox_id: string; attempts: number };

  const { data: outbox } = await supabase
    .from("email_outbox")
    .select("id, template, recipient, payload")
    .eq("id", queued.outbox_id)
    .maybeSingle();

  if (!outbox) {
    return new Response(JSON.stringify({ error: "outbox row not found" }), { status: 404 });
  }

  try {
    const payload = outbox.payload as { subject?: string; html?: string; text?: string } | null;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: outbox.recipient,
        subject: payload?.subject ?? `Pixelise: ${outbox.template}`,
        html: payload?.html ?? payload?.text ?? "",
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Resend error ${res.status}: ${errText.slice(0, 200)}`);
    }

    const data = (await res.json()) as { id?: string };

    await supabase
      .from("email_outbox")
      .update({
        status: "sent",
        provider_id: data.id ?? null,
        event_id: data.id ?? null,
        processed_at: new Date().toISOString(),
      })
      .eq("id", outbox.id);

    return new Response(JSON.stringify({ dispatched: true, providerId: data.id }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const errorMessage = (err as Error).message.slice(0, 500);

    // If we've exhausted retries, mark as failed.
    if (queued.attempts >= 5) {
      await supabase
        .from("email_outbox")
        .update({ status: "failed", error: errorMessage })
        .eq("id", outbox.id);
    } else {
      // Retry with backoff.
      await supabase
        .from("email_outbox")
        .update({
          status: "queued",
          error: errorMessage,
          next_attempt_at: new Date(Date.now() + 60000 * queued.attempts).toISOString(),
        })
        .eq("id", outbox.id);
    }

    return new Response(JSON.stringify({ dispatched: false, error: errorMessage }), {
      headers: { "Content-Type": "application/json" },
      status: 500,
    });
  }
});
