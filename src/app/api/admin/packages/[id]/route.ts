/**
 * PATCH /api/admin/packages/[id]
 *
 * Edits a package (e.g. Dodo mapping, active state). Any edit creates an
 * audit record. The frontend price never overrides server truth.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { z } from "zod";


type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  dodoProductId: z.string().max(200).nullable().optional(),
  dodoPriceId: z.string().max(200).nullable().optional(),
  active: z.boolean().optional(),
  credits: z.number().int().positive().optional(),
  amountCents: z.number().int().positive().optional(),
});

export async function PATCH(request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the package details.");
  }

  const d = parsed.data;
  const update: Record<string, unknown> = {};
  if (d.dodoProductId !== undefined) update.dodo_product_id = d.dodoProductId;
  if (d.dodoPriceId !== undefined) update.dodo_price_id = d.dodoPriceId;
  if (d.active !== undefined) update.active = d.active;
  if (d.credits !== undefined) update.credits = d.credits;
  if (d.amountCents !== undefined) update.amount_cents = d.amountCents;

  const { data: updated, error } = await svc
    .from("credit_packs")
    .update(update)
    .eq("code", id.toUpperCase())
    .select("*")
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not update the package.");
  }
  if (!updated) {
    return fail("not_found", "That package does not exist.");
  }

  await audit(svc, userId, "package.update", "package", id, { fields: Object.keys(update) }, clientIp(request));

  return ok({
    package: {
      id: updated.code as "mini" | "creator" | "growth" | "agency",
      name: updated.name as string,
      credits: updated.credits as number,
      pricePaise: (updated.amount_cents as number) * 100,
      currency: updated.currency as "INR",
      dodoProductId: updated.dodo_product_id as string | null,
      dodoPriceId: updated.dodo_price_id as string | null,
      active: updated.active as boolean,
    },
  });
}
