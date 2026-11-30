/**
 * GET /api/admin/session
 *
 * Reads the current admin session. Used by the admin shell to decide between
 * the console, a sign-in redirect, or a forbidden state.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { ok } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";


export async function GET() {
  const { client, userId, isAdmin } = await createAuthedClient();
  if (!userId) {
    return ok({ authenticated: false });
  }

  const svc = createServiceClient();
  let fullName: string | null = null;
  if (svc) {
    const { data: profile } = await svc
      .from("profiles")
      .select("full_name")
      .eq("user_id", userId)
      .maybeSingle();
    fullName = (profile?.full_name as string) ?? null;
  }

  const { data: authData } = await client.auth.getUser();

  const config = getConfigSafe();
  const environment =
    config.appUrl.includes("staging") || config.appUrl.includes("stg")
      ? "staging"
      : config.appUrl.includes("localhost") || config.appUrl.includes("127.0.0.1")
        ? "development"
        : "production";

  if (!isAdmin) {
    return ok({
      authenticated: true,
      admin: { id: userId, email: authData.user?.email ?? "", fullName, role: "none" as const },
      environment,
    });
  }

  return ok({
    authenticated: true,
    admin: {
      id: userId,
      email: authData.user?.email ?? "",
      fullName,
      role: "admin" as const,
    },
    environment,
  });
}
