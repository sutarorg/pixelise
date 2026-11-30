/**
 * POST /api/admin/creators/[id]/portrait
 *
 * Replaces an authorized portrait image. The image is uploaded to the private
 * R2 bucket and the object key is stored on the creator row. Audited.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";


type Ctx = { params: Promise<{ id: string }> };

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(request: Request, ctx: Ctx) {
  const config = getConfigSafe();
  if (!config.r2) {
    return fail("not_connected", "File storage is not connected on this deployment.");
  }

  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data: creator } = await svc
    .from("creator_avatars")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (!creator) {
    return fail("not_found", "That creator does not exist.");
  }

  const formData = await request.formData();
  const file = formData.get("portrait");
  if (!(file instanceof File)) {
    return fail("validation", "No portrait file was provided.");
  }

  if (!ALLOWED_MIME.has(file.type)) {
    return fail("validation", "Only JPG, PNG, WebP, or GIF images are allowed.");
  }
  if (file.size > 5 * 1024 * 1024) {
    return fail("validation", "Portrait must be under 5 MB.");
  }

  const objectKey = `creators/${id}/portrait-${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80)}`;
  const arrayBuffer = await file.arrayBuffer();

  const s3 = new S3Client({
    region: "auto",
    endpoint: config.r2.s3Endpoint,
    credentials: {
      accessKeyId: config.r2.accessKeyId,
      secretAccessKey: config.r2.secretAccessKey,
    },
  });
  await s3.send(
    new PutObjectCommand({
      Bucket: config.r2.bucketPrivate,
      Key: objectKey,
      Body: new Uint8Array(arrayBuffer),
      ContentType: file.type,
    }),
  );

  await svc
    .from("creator_avatars")
    .update({ portrait_key: objectKey, portrait_url: objectKey, asset_health: "ready" })
    .eq("id", id);

  await audit(svc, userId, "creator.portrait", "creator", id, { objectKey }, clientIp(request));

  const { data: updated } = await svc.from("creator_avatars").select("*").eq("id", id).maybeSingle();
  return ok({
    creator: {
      id: updated!.id as string,
      code: updated!.code as string,
      name: updated!.name as string,
      categorySlug: updated!.category_slug as string,
      category: "",
      portraitUrl: updated!.portrait_url as string | null,
      testedLanguages: updated!.tested_languages as string[],
      active: updated!.active as boolean,
      assetHealth: "ready" as const,
      isDefault: true,
    },
  });
}
