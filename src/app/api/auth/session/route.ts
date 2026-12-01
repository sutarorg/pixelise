/**
 * GET /api/auth/session
 *
 * Reads the current session without creating one. Used by the auth pages to
 * show an "already signed in" state. Never creates a session.
 */

import { createAuthedClient } from "@/lib/server/supabase";
import { ok } from "@/lib/server/api";
import { resolveRedirect } from "@/lib/auth/redirects";


export async function GET() {
  const { client, userId } = await createAuthedClient();
  if (!userId) {
    return ok({ authenticated: false });
  }

  const {
    data: { user },
  } = await client.auth.getUser();

  return ok({
    authenticated: true,
    user: {
      id: user?.id ?? userId,
      email: user?.email ?? undefined,
    },
    next: resolveRedirect(undefined),
  });
}
