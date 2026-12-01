/**
 * Next 16 session proxy — replaces the deprecated `middleware.ts`.
 *
 * Runs session refresh on every request so the Supabase auth cookie is
 * refreshed before any route handler runs. This is the ONLY place that
 * refreshes tokens: refreshing in two places (page + proxy) can trip
 * token-reuse detection and revoke the session.
 *
 * The proxy uses `createServerClient` with `cookies.getAll`/`setAll` to read
 * and write back the auth cookies. The refreshed cookies are written to the
 * outgoing response via `NextResponse`.
 */

import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const {
    NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: supabasePublishableKey,
  } = process.env;

  // If Supabase is not configured, just pass the request through.
  if (!supabaseUrl || !supabasePublishableKey) {
    return NextResponse.next(request);
  }

  const cookiesToSet: { name: string; value: string; options: Record<string, unknown> }[] = [];

  try {
    await createServerClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookies) {
          for (const cookie of cookies) {
            cookiesToSet.push(cookie);
          }
        },
      },
    }).auth.getUser();
  } catch {
    // Session refresh failed — let the route handler decide how to respond.
    // Never throw out of the proxy, which would break every page.
  }

  const response = NextResponse.next(request);
  for (const { name, value, options } of cookiesToSet) {
    response.cookies.set(name, value, options as never);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)",
  ],
};
