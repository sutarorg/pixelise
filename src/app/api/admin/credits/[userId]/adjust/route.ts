/**
 * POST /api/admin/credits/[userId]/adjust
 *
 * Admin adjustment. Requires reason, confirmation, and creates an audit log.
 * Direct edits to balance fields are not possible — balance changes only
 * through the ledger (via the SECURITY DEFINER RPC function).
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { z } from "zod";


type Ctx = { params: Promise<{ userId: string }> };

const adjustSchema = z.object({
  delta: z.number().int(),
  reason: z.string().min(1, "A reason is required.").max(500),
  confirmation: z.literal(true, { message: "Confirmation is required." }),
});

export async function POST(request: Request, ctx: Ctx) {
  const { userId: adminId } = await createAuthedClient();
  if (!adminId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { userId } = await ctx.params;
  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = adjustSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the credit adjustment.", {
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((i) => [i.path[0] as string, i.message]),
      ),
    });
  }

  const d = parsed.data;
  const { error } = await svc.rpc("admin_adjust_credits", {
    p_user_id: userId,
    p_amount: d.delta,
    p_reason: d.reason,
    p_actor: adminId,
  });

  if (error) {
    const code = error.code ?? "";
    if (code === "22023") {
      return fail("conflict", "That adjustment is not allowed (would make the wallet negative).");
    }
    return fail("server_error", "Could not adjust the credits.");
  }

  await audit(svc, adminId, "credits.adjust", "wallet", userId, {
    delta: d.delta,
    reason: d.reason,
  }, clientIp(request));

  const { data: wallet } = await svc
    .from("credit_wallets")
    .select("available, held")
    .eq("user_id", userId)
    .maybeSingle();

  return ok({
    wallet: {
      userId,
      userName: null,
      email: "",
      credits: (wallet?.available as number) ?? 0,
      holds: (wallet?.held as number) ?? 0,
      updatedAt: new Date().toISOString(),
    },
  });
}
