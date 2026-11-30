/**
 * GET /auth/callback
 *
 * Exchanges the PKCE `code` for a session, then redirects to a validated
 * internal path. This route is the target of Supabase's `redirect_to`.
 */

import { NextResponse } from "next/server";
import { createAuthedClient } from "@/lib/server/supabase";
import { getConfigSafe } from "@/lib/server/config";
import { resolveRedirect } from "@/lib/auth/redirects";


export async function GET(request: Request) {
  const config = getConfigSafe();
  if (!config.supabase) {
    return NextResponse.redirect(new URL("/login?error=not_connected", config.appUrl));
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  const { client } = await createAuthedClient();

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=missing_code", config.appUrl));
  }

  const { error } = await client.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL("/login?error=exchange_failed", config.appUrl));
  }

  const target = resolveRedirect(next);
  return NextResponse.redirect(new URL(target, config.appUrl));
}
