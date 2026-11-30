/**
 * GET /api/studio/videos/[id]
 *
 * Returns video detail plus a short-lived signed R2 download URL. The signed
 * URL is minted at read time and expires, so the video is never publicly
 * exposed.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { mapVideo } from "@/lib/server/studio-mappers";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";


type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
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
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data, error } = await svc
    .from("assets")
    .select("*, generation_jobs(status, resolution, aspect_ratio, duration_seconds, project_id, script_id, creator_id)")
    .eq("id", id)
    .eq("user_id", userId)
    .eq("purpose", "generation_output")
    .maybeSingle();

  if (error) {
    return fail("server_error", "Could not load the video.");
  }
  if (!data) {
    return fail("not_found", "This record isn't available.");
  }

  const job = data.generation_jobs as Record<string, unknown> | null;
  const video = mapVideo({
    ...data,
    status: job?.status,
    resolution: job?.resolution,
    aspect_ratio: job?.aspect_ratio,
    duration_seconds: job?.duration_seconds,
    project_id: job?.project_id,
    job_id: data.job_id,
    script_id: job?.script_id,
    creator_id: job?.creator_id,
    product_id: data.product_id,
  });

  // Only mint a signed URL when the job has completed.
  if (video.status === "completed" && data.object_key) {
    const s3 = new S3Client({
      region: "auto",
      endpoint: config.r2.s3Endpoint,
      credentials: {
        accessKeyId: config.r2.accessKeyId,
        secretAccessKey: config.r2.secretAccessKey,
      },
    });
    const signed = await getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: config.r2.bucketPrivate,
        Key: data.object_key as string,
      }),
      { expiresIn: 3600 },
    );
    return ok({ video: { ...video, url: signed } });
  }

  return ok({ video: { ...video, url: null } });
}
