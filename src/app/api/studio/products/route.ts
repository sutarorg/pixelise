/**
 * /api/studio/products — list and create products.
 *
 * GET:   search/sort/filter server-side from real database properties.
 * POST:  create a product. Images are already-uploaded R2 keys.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { mapProduct, fetchProductContext } from "@/lib/server/studio-mappers";
import { z } from "zod";


const createSchema = z.object({
  name: z.string().trim().min(2, "Name is too short.").max(120),
  category: z.string().trim().min(1).max(60),
  description: z.string().max(2000).optional().default(""),
  pricePaise: z.number().int().nonnegative().nullable().optional(),
  currency: z.literal("INR"),
  benefits: z.array(z.string().max(200)).max(20).default([]),
  targetAudience: z.string().max(200).optional().default(""),
  offer: z.string().max(200).optional().default(""),
  url: z.string().url().max(2048).nullable().optional(),
  images: z.array(z.string().max(512)).max(20).default([]),
});

export async function GET(request: Request) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const category = searchParams.get("category") ?? "";

  let query = svc
    .from("products")
    .select("*")
    .eq("user_id", userId);

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }
  if (category) {
    query = query.eq("category", category);
  }
  if (sort === "oldest") {
    query = query.order("created_at", { ascending: true });
  } else if (sort === "name") {
    query = query.order("name", { ascending: true });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) {
    return fail("server_error", "Could not load your products.");
  }

  const products = await Promise.all(
    (data ?? []).map(async (row) => {
      const ctx = await fetchProductContext(svc, row.id);
      return mapProduct(row, ctx.assets, ctx.projectCount);
    }),
  );

  return ok({ products });
}

export async function POST(request: Request) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the product details.", {
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((i) => [i.path[0] as string, i.message]),
      ),
    });
  }

  const d = parsed.data;
  const { data: product, error } = await svc
    .from("products")
    .insert({
      user_id: userId,
      name: d.name,
      category: d.category,
      description: d.description ?? "",
      price_cents: d.pricePaise != null ? Math.round(d.pricePaise / 100) : null,
      currency: d.currency,
      verified_benefits: d.benefits,
      target_audience: d.targetAudience ?? "",
      offer: d.offer ?? "",
      url: d.url ?? null,
      status: "pending",
      asset_health: d.images.length ? "complete" : "missing_images",
    })
    .select("*")
    .single();

  if (error) {
    return fail("server_error", "Could not save the product.");
  }

  // Persist product asset rows (R2 keys are validated by the upload route).
  if (d.images.length) {
    await svc.from("product_assets").insert(
      d.images.map((key) => ({
        product_id: product.id,
        user_id: userId,
        bucket: "pixelise-private",
        object_key: key,
        mime_type: "image/jpeg",
        byte_size: 0,
        status: "active",
      })),
    );
  }

  return ok({ product: mapProduct(product, [], 0) });
}
