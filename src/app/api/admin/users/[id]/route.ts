/**
 * GET /api/admin/users/[id]
 *
 * Full user detail: profile, products, projects, videos, purchases, ledger.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { mapLedgerEntry } from "@/lib/server/studio-mappers";


type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const [profileRes, walletRes, authRes, productsRes, projectsRes, videosRes, purchasesRes, ledgerRes] = await Promise.all([
    svc.from("profiles").select("full_name, business_name, email, email_verified_at, created_at").eq("user_id", id).maybeSingle(),
    svc.from("credit_wallets").select("available").eq("user_id", id).maybeSingle(),
    svc.auth.admin.getUserById(id),
    svc.from("products").select("id, name, category, status, asset_health").eq("user_id", id),
    svc.from("ad_projects").select("id, objective, status, generation_count").eq("user_id", id),
    svc.from("generation_jobs").select("id, status, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(20),
    svc.from("purchases").select("id, pack_id, package_name, amount_cents, status, created_at, dodo_order_id").eq("user_id", id),
    svc.from("credit_transactions").select("id, type, amount, balance_after, created_at, reason").eq("user_id", id).order("created_at", { ascending: false }).limit(50),
  ]);

  if (!profileRes.data) {
    return fail("not_found", "That user does not exist.");
  }

  const email = authRes.data?.user?.email ?? profileRes.data.email;

  return ok({
    user: {
      id,
      fullName: profileRes.data.full_name as string | null,
      email,
      emailVerified: profileRes.data.email_verified_at != null,
      status: profileRes.data.email_verified_at != null ? "active" : "suspended",
      credits: (walletRes.data?.available as number) ?? 0,
      lastActivityAt: null as string | null,
      createdAt: profileRes.data.created_at as string,
      businessName: (profileRes.data.business_name as string) ?? null,
      products: (productsRes.data ?? []),
      projects: (projectsRes.data ?? []),
      videos: (videosRes.data ?? []),
      purchases: (purchasesRes.data ?? []),
      ledger: (ledgerRes.data ?? []).map(mapLedgerEntry),
    },
  });
}
