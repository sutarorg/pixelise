/**
 * POST /api/admin/users/[id]/unsuspend
 *
 * Restores a suspended user to active. Audited.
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

  // Restore the verified timestamp.
  await svc.from("profiles").update({ email_verified_at: new Date().toISOString() }).eq("user_id", id);

  await audit(svc, userId, "user.unsuspend", "user", id, { actor: userId }, clientIp(request));

  return ok({ user: { id, fullName: null, email: "", emailVerified: true, status: "active", credits: 0, lastActivityAt: null, createdAt: new Date().toISOString() } });
}
