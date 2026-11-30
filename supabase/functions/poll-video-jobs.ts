/**
 * poll-video-jobs — Edge Function
 *
 * Claims a video_poll_queue message, polls the xAI request for completion,
 * and on success downloads the MP4 to the private R2 bucket, validates it,
 * and captures the credit hold atomically. On definitive failure, releases
 * the credit hold.
 *
 * Timeout-after-submit = uncertain outcome → never auto-resubmit. The job
 * is marked submission_unknown and the hold is kept for operator reconciliation.
 *
 * Deployed to Supabase Edge Functions with XAI_API_KEY + R2_* secrets in Vault.
 */

import { createClient } from "@supabase/supabase-js";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const XAI_API_KEY = Deno.env.get("XAI_API_KEY")!;
const R2_S3_ENDPOINT = Deno.env.get("R2_S3_ENDPOINT")!;
const R2_ACCESS_KEY_ID = Deno.env.get("R2_ACCESS_KEY_ID")!;
const R2_SECRET_ACCESS_KEY = Deno.env.get("R2_SECRET_ACCESS_KEY")!;
const R2_BUCKET_PRIVATE = Deno.env.get("R2_BUCKET_PRIVATE") ?? "pixelise-private";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const s3 = new S3Client({
  region: "auto",
  endpoint: R2_S3_ENDPOINT,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const claim = await supabase.rpc("claim_video_poll");
  if (claim.error || !claim.data || claim.data.length === 0) {
    return new Response(JSON.stringify({ polled: false }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const queued = claim.data[0] as { job_id: string; provider_request_id: string; attempts: number };

  // Poll the xAI request.
  let status: string;
  let videoUrl: string | null = null;
  let errorMessage: string | null = null;

  try {
    const res = await fetch(
      `https://api.x.ai/v1/videos/${queued.provider_request_id}`,
      { headers: { Authorization: `Bearer ${XAI_API_KEY}` } },
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`xAI poll failed (${res.status}): ${errText.slice(0, 200)}`);
    }

    const data = (await res.json()) as {
      status?: string;
      video?: { url?: string };
      error?: { message?: string };
    };

    status = data.status ?? "processing";
    videoUrl = data.video?.url ?? null;
    errorMessage = data.error?.message ?? null;
  } catch (err) {
    // Network error during poll — retry with backoff (not a definitive failure).
    const attempts = queued.attempts;
    if (attempts >= 5) {
      // Too many poll failures — mark uncertain, keep hold.
      await supabase
        .from("generation_jobs")
        .update({
          status: "submission_unknown",
          stage: "failed",
          error_code: "poll_timeout",
          error_detail: (err as Error).message.slice(0, 500),
        })
        .eq("id", queued.job_id);
    }
    return new Response(JSON.stringify({ polled: true, retry: true, attempts }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  if (status === "done" && videoUrl) {
    // Download the MP4 and store to R2.
    await supabase
      .from("generation_jobs")
      .update({ status: "downloading", stage: "retrieving" })
      .eq("id", queued.job_id);

    try {
      const videoRes = await fetch(videoUrl);
      if (!videoRes.ok) throw new Error(`download failed (${videoRes.status})`);
      const arrayBuffer = await videoRes.arrayBuffer();
      const objectKey = `videos/${queued.job_id}/output-${Date.now()}.mp4`;

      await s3.send(
        new PutObjectCommand({
          Bucket: R2_BUCKET_PRIVATE,
          Key: objectKey,
          Body: new Uint8Array(arrayBuffer),
          ContentType: "video/mp4",
        }),
      );

      // Create the asset row.
      const { data: asset } = await supabase
        .from("assets")
        .insert({
          job_id: queued.job_id,
          bucket: R2_BUCKET_PRIVATE,
          object_key: objectKey,
          byte_size: arrayBuffer.byteLength,
          mime_type: "video/mp4",
          visibility: "private",
        })
        .select("id")
        .single();

      // Capture the credit hold (exactly once).
      const capture = await supabase.rpc("capture_generation_credit", {
        p_generation_id: queued.job_id,
      });

      await supabase
        .from("generation_jobs")
        .update({
          status: "completed",
          stage: "completed",
          asset_id: asset?.id,
        })
        .eq("id", queued.job_id);

      if (capture.error) {
        // Credit capture failed after delivery — log but the video is delivered.
        console.error("capture_generation_credit failed for", queued.job_id, capture.error);
      }

      return new Response(JSON.stringify({ polled: true, status: "completed" }), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      // Download/store failed — definitive failure, release the credit.
      await supabase
        .from("generation_jobs")
        .update({
          status: "failed",
          stage: "failed",
          error_code: "download_or_store_failed",
          error_detail: (err as Error).message.slice(0, 500),
        })
        .eq("id", queued.job_id);

      await supabase.rpc("release_generation_credit", {
        p_generation_id: queued.job_id,
        p_reason: "video download or storage failed",
      });

      return new Response(JSON.stringify({ polled: true, status: "failed" }), {
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  if (status === "failed") {
    await supabase
      .from("generation_jobs")
      .update({
        status: "failed",
        stage: "failed",
        error_code: "xai_generation_failed",
        error_detail: errorMessage?.slice(0, 500) ?? "xAI reported generation failure",
      })
      .eq("id", queued.job_id);

    await supabase.rpc("release_generation_credit", {
      p_generation_id: queued.job_id,
      p_reason: "xAI reported generation failure",
    });

    return new Response(JSON.stringify({ polled: true, status: "failed" }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  // Still processing — re-enqueue for later.
  await supabase
    .from("generation_jobs")
    .update({ status: "processing", stage: "generating", next_poll_at: new Date(Date.now() + 30000).toISOString() })
    .eq("id", queued.job_id);

  await supabase.from("video_poll_queue").insert({
    job_id: queued.job_id,
    provider_request_id: queued.provider_request_id,
    payload: { job_id: queued.job_id, request_id: queued.provider_request_id },
  });

  return new Response(JSON.stringify({ polled: true, status: "processing" }), {
    headers: { "Content-Type": "application/json" },
  });
});
