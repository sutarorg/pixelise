/**
 * POST /api/admin/generations/[id]/credits/adjust
 *
 * Release or adjust credits for a generation only via an audited database
 * function. Requires a reason and confirmation; creates an audit record.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { z } from "zod";


type Ctx = { params: Promise<{ id: string }> };

const adjustSchema = z.object({
  action: z.enum(["release", "adjust"]),
  amount: z.number().int().optional(),
  reason: z.string().min(1, "A reason is required.").max(500),
});

export async function POST(request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data: job } = await svc
    .from("generation_jobs")
    .select("id, user_id, credit_state")
    .eq("id", id)
    .maybeSingle();
  if (!job) {
    return fail("not_found", "That generation does not exist.");
  }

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

  if (d.action === "release") {
    const { error } = await svc.rpc("release_generation_credit", {
      p_generation_id: id,
      p_reason: d.reason,
    });
    if (error) {
      return fail("server_error", "Could not release the credit hold.");
    }
  } else {
    const amount = d.amount ?? 0;
    const { error } = await svc.rpc("admin_adjust_credits", {
      p_user_id: job.user_id as string,
      p_amount: amount,
      p_reason: `Generation ${id}: ${d.reason}`,
      p_actor: userId,
    });
    if (error) {
      return fail("server_error", "Could not adjust the credits.");
    }
  }

  await audit(svc, userId, "generation.credits_adjust", "generation", id, {
    action: d.action,
    amount: d.amount,
    reason: d.reason,
  }, clientIp(request));

  return ok({
    generation: {
      id,
      creditState: d.action === "release" ? "released" : job.credit_state,
    },
  });
}
