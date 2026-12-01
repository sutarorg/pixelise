/**
 * POST /api/admin/emails/[id]/retry
 *
 * Retries a failed email delivery. Audited.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { audit, clientIp } from "@/lib/server/admin-helpers";


type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const config = getConfigSafe();
  if (!config.resend) {
    return fail("not_connected", "Email delivery is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data: email } = await svc
    .from("email_outbox")
    .select("id, template, recipient, payload, event_id, attempt_count")
    .eq("id", id)
    .maybeSingle();
  if (!email) {
    return fail("not_found", "That email does not exist.");
  }

  // Mark as queued for retry; the outbox worker picks it up.
  await svc.from("email_outbox").update({
    status: "queued",
    attempt_count: (email.attempt_count as number) + 1,
    error: null,
    next_attempt_at: new Date().toISOString(),
  }).eq("id", id);

  await audit(svc, userId, "email.retry", "email", id, {}, clientIp(request));

  return ok({
    email: {
      id,
      status: "queued",
      attemptCount: (email.attempt_count as number) + 1,
    },
  });
}
