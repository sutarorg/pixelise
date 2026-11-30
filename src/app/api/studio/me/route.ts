/**
 * GET /api/studio/me
 *
 * Current user profile + credit balance.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { mapUser } from "@/lib/server/studio-mappers";


export async function GET() {
  const { client, userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const [profileRes, walletRes, authRes] = await Promise.all([
    svc.from("profiles").select("full_name, business_name").eq("user_id", userId).maybeSingle(),
    svc.from("credit_wallets").select("available").eq("user_id", userId).maybeSingle(),
    client.auth.getUser(),
  ]);

  return ok({
    user: mapUser(
      { id: userId, email: authRes.data.user?.email ?? "" },
      profileRes.data,
      walletRes.data,
    ),
  });
}
