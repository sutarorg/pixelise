/**
 * /api/admin/products/[id] — GET, approve, reject, and DELETE.
 *
 * GET returns full product detail with owner email.
 * approve/reject are moderation actions; rejection requires a moderationNote
 * and creates an audit record.
 * DELETE is only for unsafe/spam content, with an audit record.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { z } from "zod";


type Ctx = { params: Promise<{ id: string }> };

const rejectSchema = z.object({
  moderationNote: z.string().min(1, "A moderation note is required.").max(500),
});

export async function GET(_request: Request, ctx: Ctx) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data, error } = await svc
    .from("products")
    .select("*, profiles(full_name, email), product_assets(object_key)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not load the product.");
  }
  if (!data) {
    return fail("not_found", "That product does not exist.");
  }

  const profiles = data.profiles as { full_name?: string; email?: string } | null;
  const assets = data.product_assets as { object_key: string }[] | null;

  return ok({
    product: {
      id: data.id as string,
      name: data.name as string,
      category: data.category as string,
      ownerId: data.user_id as string,
      ownerName: profiles?.full_name ?? null,
      ownerEmail: profiles?.email ?? "",
      status: data.status as "approved" | "pending" | "rejected",
      moderationNote: data.moderation_note as string | null,
      assetHealth: data.asset_health as "complete" | "missing_images" | "invalid_url",
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
      projectCount: null as number | null,
      description: data.description as string,
      benefits: data.verified_benefits as string[],
      targetAudience: data.target_audience as string,
      offer: data.offer as string,
      url: data.url as string | null,
      images: (assets ?? []).map((a) => a.object_key),
    },
  });
}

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
  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const action = (body as { action?: string }).action;
  const { data: product } = await svc
    .from("products")
    .select("id, user_id")
    .eq("id", id)
    .maybeSingle();
  if (!product) {
    return fail("not_found", "That product does not exist.");
  }

  if (action === "approve") {
    await svc.from("products").update({ status: "approved" }).eq("id", id);
    await audit(svc, userId, "product.approve", "product", id, {}, clientIp(request));
    return ok({ product: { id, status: "approved" as const } });
  }

  if (action === "reject") {
    const parsed = rejectSchema.safeParse(body);
    if (!parsed.success) {
      return fail("validation", "A moderation note is required to reject a product.");
    }
    await svc.from("products").update({
      status: "rejected",
      moderation_note: parsed.data.moderationNote,
    }).eq("id", id);
    await audit(svc, userId, "product.reject", "product", id, { note: parsed.data.moderationNote }, clientIp(request));
    return ok({ product: { id, status: "rejected" as const } });
  }

  return fail("validation", "Unknown moderation action.");
}

export async function DELETE(request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data: product } = await svc
    .from("products")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (!product) {
    return fail("not_found", "That product does not exist.");
  }

  const { error } = await svc.from("products").delete().eq("id", id);
  if (error) {
    return fail("server_error", "Could not delete the product.");
  }

  await audit(svc, userId, "product.delete", "product", id, {}, clientIp(request));

  return ok({});
}
