import { NextResponse, type NextRequest } from "next/server";

/**
 * Email-link hand-off: email confirmation and password recovery.
 *
 * Supabase sends `token_hash` (not a PKCE `code`) in the confirmation and
 * recovery templates, and the exchange must run server-side through
 * `createServerClient` — the PKCE verifier only exists in the browser that
 * started the flow, and link scanners can consume tokens. See
 * docs/AUTH_CONTRACT.md §4.
 *
 * **Prompt 2:** the authentication service is not connected yet, so this route
 * does not call `verifyOtp`. It redirects to the recovery action instead of
 * pretending the link was verified. Prompt 5 replaces the body below with the
 * real `verifyOtp` call and the validated `next` redirect.
 */
export async function GET(request: NextRequest) {
  const params = new URL(request.url).searchParams;
  const type = params.get("type");

  // Honest redirect: nothing was verified, and the user gets a working recovery
  // action rather than a fake success. Relative paths keep the Location header
  // site-relative.
  const target =
    type === "recovery" ? "/reset-password?expired=1" : "/verify-email?link=unavailable";

  return NextResponse.redirect(new URL(target, request.url), { status: 303 });
}
