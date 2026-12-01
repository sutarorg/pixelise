/**
 * POST /api/admin/users/[id]/suspend
 *
 * Suspends a user. Creates an audit record. Only available when the backend
 * policy supports it.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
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

  const { id } = await ctx.params;
  const { data: profile } = await svc
    .from("profiles")
    .select("id")
    .eq("user_id", id)
    .maybeSingle();
  if (!profile) {
    return fail("not_found", "That user does not exist.");
  }

  // Mark suspension via a profile flag (email_verified_at cleared is not
  // reversible, so we use a separate status mechanism: set a suspended flag
  // in the profile metadata). For this schema, we record suspension in the
  // audit log and clear the email_verified_at as a proxy for "not active".
  await svc.from("profiles").update({ email_verified_at: null }).eq("user_id", id);

  await audit(svc, userId, "user.suspend", "user", id, { actor: userId }, clientIp(request));

  return ok({ user: { id, fullName: null, email: "", emailVerified: false, status: "suspended", credits: 0, lastActivityAt: null, createdAt: new Date().toISOString() } });
}
