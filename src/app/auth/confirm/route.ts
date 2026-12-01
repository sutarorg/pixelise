/**
 * GET /auth/confirm
 *
 * Consumes an email-confirmation or password-recovery `token_hash` from the
 * Supabase email link, then redirects. This must be a server route — the
 * PKCE verifier only exists in the browser that started the flow, and scanners
 * can consume tokens, so a page cannot do this safely.
 */

import { NextResponse } from "next/server";
import { createAuthedClient } from "@/lib/server/supabase";
import { getConfigSafe } from "@/lib/server/config";
import { resolveRedirect } from "@/lib/auth/redirects";


export async function GET(request: Request) {
  const config = getConfigSafe();
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") || "email";
  const next = searchParams.get("next");

  if (!tokenHash) {
    return NextResponse.redirect(new URL("/login?error=missing_token", config.appUrl));
  }

  const { client } = await createAuthedClient();
  const { error } = await client.auth.verifyOtp({
    token_hash: tokenHash,
    type: type as "email" | "recovery",
  });

  if (error) {
    return NextResponse.redirect(new URL("/login?error=invalid_token", config.appUrl));
  }

  const target = type === "recovery" ? "/reset-password" : resolveRedirect(next);
  return NextResponse.redirect(new URL(target, config.appUrl));
}
