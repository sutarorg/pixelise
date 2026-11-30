/**
 * Server-side Supabase client helper.
 *
 * Uses `@supabase/ssr`'s `createServerClient` for the authenticated
 * (cookie-bearing) client, and a plain `createClient` with the service
 * role key for privileged server operations that bypass RLS.
 *
 * The service-role client is **server-only** and must never be exposed to
 * the browser.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { getConfigSafe } from "./config";
import { fail } from "./api";

export type AuthedSupabase = {
  client: SupabaseClient;
  userId: string | null;
  isAdmin: boolean;
};

/**
 * Create a client that carries the user's session cookies. Used by route
 * handlers to read the authenticated user. `cookies()` / `headers()` are
 * async in Next 16 and must be awaited.
 */
export async function createAuthedClient(): Promise<AuthedSupabase> {
  const config = getConfigSafe();
  if (!config.supabase) {
    return { client: null as unknown as SupabaseClient, userId: null, isAdmin: false };
  }

  const cookieStore = await cookies();
  const headerStore = await headers();

  const client = createServerClient(config.supabase.url, config.supabase.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          cookieStore.set(name, value, options);
        }
      },
    },
    global: {
      headers: {
        ...(headerStore.get("x-forwarded-for")
          ? { "x-forwarded-for": headerStore.get("x-forwarded-for")! }
          : {}),
      },
    },
  });

  const {
    data: { user },
  } = await client.auth.getUser();

  if (!user) {
    return { client, userId: null, isAdmin: false };
  }

  const isAdmin = await isUserAdmin(user.id, client);
  return { client, userId: user.id, isAdmin };
}

/**
 * Create a service-role client. Uses the service key and bypasses RLS.
 * **Server-only.** Never pass this to a client component.
 */
export function createServiceClient(): SupabaseClient | null {
  const config = getConfigSafe();
  if (!config.supabase) return null;
  return createClient(
    config.supabase.url,
    config.supabase.serviceRoleKey,
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}

/** Check whether a user holds an admin or super_admin role. */
export async function isUserAdmin(
  userId: string,
  client?: SupabaseClient,
): Promise<boolean> {
  const svc = client ?? createServiceClient();
  if (!svc) return false;
  const { data, error } = await svc
    .from("user_roles")
    .select("role_id")
    .eq("user_id", userId)
    .in("role_id", ["admin", "super_admin"]);
  if (error || !data) return false;
  return data.length > 0;
}

/**
 * Require an authenticated user. Returns the user id or sends a 401
 * response and returns null.
 */
export async function requireUser(): Promise<
  { userId: string; isAdmin: boolean } | { response: ReturnType<typeof fail> }
> {
  const { userId, isAdmin } = await createAuthedClient();
  if (!userId) {
    return { response: fail("invalid_credentials", "You need to sign in to do that.") };
  }
  return { userId, isAdmin };
}

/**
 * Require an admin user. Returns the user id or sends a 403/401 response.
 */
export async function requireAdmin(): Promise<
  { userId: string } | { response: ReturnType<typeof fail> }
> {
  const { userId, isAdmin } = await createAuthedClient();
  if (!userId) {
    return { response: fail("invalid_credentials", "You need to sign in to do that.") };
  }
  if (!isAdmin) {
    return { response: fail("forbidden", "You don't have access to that.") };
  }
  return { userId };
}
