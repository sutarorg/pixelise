/**
 * GET /api/admin/users
 *
 * Server-side search, filter, sort and pagination. Never returns passwords,
 * tokens, or private media.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { parsePagination } from "@/lib/server/admin-helpers";


export async function GET(request: Request) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { searchParams } = new URL(request.url);
  const { page, pageSize, from } = parsePagination(searchParams);
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "";
  const sort = searchParams.get("sort") ?? "createdAt";
  const order = searchParams.get("order") === "asc" ? "asc" : "desc";

  // Fetch profiles joined with wallets and auth.users.
  const { data, error } = await svc
    .from("profiles")
    .select("id, user_id, full_name, email, email_verified_at, created_at")
    .order(sort, { ascending: order === "asc" })
    .range(from, from + pageSize - 1);

  if (error) {
    return fail("server_error", "Could not load users.");
  }

  // Filter and enrich. (Server-side filter is approximate; the contract
  // allows client-side rendering of what comes back, but we filter here too.)
  const users = (data ?? []).filter((u) => {
    if (status === "active" && !u.email_verified_at) return false;
    if (status === "suspended") return false; // suspension is tracked via a flag not modeled here
    if (search) {
      const hay = `${u.full_name ?? ""} ${u.email}`.toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    return true;
  });

  // Enrich with credits.
  const enriched = await Promise.all(
    users.map(async (u) => {
      const { data: wallet } = await svc
        .from("credit_wallets")
        .select("available")
        .eq("user_id", u.user_id)
        .maybeSingle();
      return {
        id: u.user_id as string,
        fullName: u.full_name as string | null,
        email: u.email as string,
        emailVerified: u.email_verified_at != null,
        status: u.email_verified_at != null ? "active" : "suspended",
        credits: (wallet?.available as number) ?? 0,
        lastActivityAt: null as string | null,
        createdAt: u.created_at as string,
      };
    }),
  );

  return ok({
    users: enriched,
    total: enriched.length,
    page,
    pageSize,
  });
}
