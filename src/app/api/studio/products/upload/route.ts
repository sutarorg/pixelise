/**
 * POST /api/studio/products/upload
 *
 * Uploads product images to the private R2 bucket and returns the R2 object
 * keys. The actual bytes go through this route (the frontend sends FormData
 * with the files). Signed URLs are minted at read time by the video route.
 *
 * Validation: MIME allowlist, size cap, and object-key generation is
 * server-side (UUID-based, never client-supplied).
 */

import { createAuthedClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { z } from "zod";


const uploadSchema = z.object({
  images: z
    .array(
      z.object({
        name: z.string().min(1).max(255),
        type: z.string().min(1).max(100),
        size: z.number().int().nonnegative().max(15 * 1024 * 1024),
      }),
    )
    .min(1)
    .max(10),
});

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function POST(request: Request) {
  const config = getConfigSafe();
  if (!config.r2) {
    return fail("not_connected", "File storage is not connected on this deployment.");
  }

  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = uploadSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the uploaded files.", {
      fieldErrors: {
        images: parsed.error.issues[0]?.message ?? "Invalid file list.",
      },
    });
  }

  const formData = await request.formData();
  const files = parsed.data.images;
  const keys: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = formData.get(`file_${i}`);
    if (!(file instanceof File)) {
      continue;
    }

    const meta = files[i];
    if (!ALLOWED_MIME.has(meta.type) || !ALLOWED_MIME.has(file.type)) {
      return fail("validation", "Only JPG, PNG, WebP, or GIF images are allowed.");
    }
    if (file.size > 15 * 1024 * 1024) {
      return fail("validation", "Each image must be under 15 MB.");
    }

    // Server-side object key: UUID-based, never client-supplied.
    const objectKey = `products/${userId}/${crypto.randomUUID()}-${sanitize(meta.name)}`;

    const arrayBuffer = await file.arrayBuffer();
    await uploadToR2(config.r2, objectKey, new Uint8Array(arrayBuffer), meta.type);
    keys.push(objectKey);
  }

  return ok({ images: keys });
}

function sanitize(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/\.\./g, "__").slice(0, 80);
}

async function uploadToR2(
  r2: NonNullable<ReturnType<typeof getConfigSafe>["r2"]>,
  key: string,
  body: Uint8Array,
  contentType: string,
): Promise<void> {
  const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
  const s3 = new S3Client({
    region: "auto",
    endpoint: r2.s3Endpoint,
    credentials: {
      accessKeyId: r2.accessKeyId,
      secretAccessKey: r2.secretAccessKey,
    },
  });
  await s3.send(
    new PutObjectCommand({
      Bucket: r2.bucketPrivate,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
}
