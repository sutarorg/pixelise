/**
 * POST /api/auth/logout
 *
 * Best-effort sign-out. Even if the session is already gone, returns
 * `ok: true` so the client can always redirect.
 */

import { createAuthedClient } from "@/lib/server/supabase";
import { ok } from "@/lib/server/api";


export async function POST() {
  const { client } = await createAuthedClient();
  // Best-effort: a failure here still means "signed out" from the user's view.
  await client.auth.signOut().catch(() => undefined);
  return ok({ redirectTo: "/login?loggedout=1" });
}
