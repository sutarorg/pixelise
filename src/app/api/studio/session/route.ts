/**
 * GET /api/studio/session
 *
 * Reads the current session and the user's Studio profile. Does not create a
 * session. Used by the Studio shell to decide between the app and sign-in.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { ok } from "@/lib/server/api";
import { mapUser } from "@/lib/server/studio-mappers";


export async function GET() {
  const { client, userId } = await createAuthedClient();
  if (!userId) {
    return ok({ authenticated: false, user: null });
  }

  const svc = createServiceClient();
  if (!svc) {
    return ok({ authenticated: false, user: null });
  }

  const [profileRes, walletRes] = await Promise.all([
    svc.from("profiles").select("full_name, business_name").eq("user_id", userId).maybeSingle(),
    svc.from("credit_wallets").select("available").eq("user_id", userId).maybeSingle(),
  ]);

  const { data: authData } = await client.auth.getUser();
  const email = authData.user?.email ?? "";

  return ok({
    authenticated: true,
    user: mapUser(
      { id: userId, email },
      profileRes.data,
      walletRes.data,
    ),
  });
}
