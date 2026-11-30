/**
 * /api/studio/products/[id] — get, patch, and delete a product.
 *
 * Cross-user access returns 404 (not found) rather than 403, so the existence
 * of other users' products is never revealed.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { mapProduct, fetchProductContext } from "@/lib/server/studio-mappers";
import { z } from "zod";


type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  description: z.string().max(2000).optional(),
  pricePaise: z.number().int().nonnegative().nullable().optional(),
  currency: z.literal("INR").optional(),
  benefits: z.array(z.string().max(200)).max(20).optional(),
  targetAudience: z.string().max(200).optional(),
  offer: z.string().max(200).optional(),
  url: z.string().url().max(2048).nullable().optional(),
  images: z.array(z.string().max(512)).max(20).optional(),
});

async function loadOwnedProduct(
  svc: NonNullable<ReturnType<typeof createServiceClient>>,
  id: string,
  userId: string,
) {
  const { data } = await svc
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  return data;
}

export async function GET(_request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const row = await loadOwnedProduct(svc, id, userId);
  if (!row) {
    return fail("not_found", "This record isn't available.");
  }

  const ctxData = await fetchProductContext(svc, row.id);
  return ok({ product: mapProduct(row, ctxData.assets, ctxData.projectCount) });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const row = await loadOwnedProduct(svc, id, userId);
  if (!row) {
    return fail("not_found", "This record isn't available.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the product details.", {
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((i) => [i.path[0] as string, i.message]),
      ),
    });
  }

  const d = parsed.data;
  const update: Record<string, unknown> = {};
  if (d.name !== undefined) update.name = d.name;
  if (d.category !== undefined) update.category = d.category;
  if (d.description !== undefined) update.description = d.description;
  if (d.pricePaise !== undefined) update.price_cents = d.pricePaise != null ? Math.round(d.pricePaise / 100) : null;
  if (d.benefits !== undefined) update.verified_benefits = d.benefits;
  if (d.targetAudience !== undefined) update.target_audience = d.targetAudience;
  if (d.offer !== undefined) update.offer = d.offer;
  if (d.url !== undefined) update.url = d.url;

  const { data: updated, error } = await svc
    .from("products")
    .update(update)
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not update the product.");
  }

  // Rebuild asset rows if the image set changed.
  if (d.images) {
    await svc.from("product_assets").delete().eq("product_id", id);
    await svc.from("product_assets").insert(
      d.images.map((key) => ({
        product_id: id,
        user_id: userId,
        bucket: "pixelise-private",
        object_key: key,
        mime_type: "image/jpeg",
        byte_size: 0,
        status: "active",
      })),
    );
  }

  const ctxData = await fetchProductContext(svc, id);
  return ok({ product: mapProduct(updated!, ctxData.assets, ctxData.projectCount) });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const row = await loadOwnedProduct(svc, id, userId);
  if (!row) {
    return fail("not_found", "This record isn't available.");
  }

  const { error } = await svc
    .from("products")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    return fail("server_error", "Could not delete the product.");
  }

  return ok({});
}
