/**
 * GET /api/admin/credits
 *
 * Wallet lookup by user. Search matches user id / email / name.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


export async function GET(request: Request) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? "";

  const { data, error } = await svc
    .from("credit_wallets")
    .select("*, profiles(full_name, email)")
    .order("updated_at", { ascending: false })
    .limit(200);

  if (error) {
    return fail("server_error", "Could not load wallets.");
  }

  const wallets = (data ?? [])
    .filter((w) => {
      if (search) {
        const hay = `${w.user_id} ${(w.profiles as { full_name?: string; email?: string } | null)?.full_name ?? ""} ${(w.profiles as { email?: string } | null)?.email ?? ""}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    })
    .map((w) => ({
      userId: w.user_id as string,
      userName: (w.profiles as { full_name?: string } | null)?.full_name ?? null,
      email: (w.profiles as { email?: string } | null)?.email ?? "",
      credits: w.available as number,
      holds: w.held as number,
      updatedAt: w.updated_at as string,
    }));

  return ok({ wallets });
}
