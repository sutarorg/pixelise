/**
 * submit-video-job — Edge Function
 *
 * Claims a queued video_submit_queue message, submits the job to the xAI
 * video API, and stores the request_id. If the submission times out before
 * a request_id is returned, the job is marked `submission_unknown` — the
 * hold is kept and NO auto-resubmit happens. The operator reconciles by
 * lookup.
 *
 * Deployed to Supabase Edge Functions with the XAI_API_KEY +
 * SUPABASE_SERVICE_ROLE_KEY secrets in Vault.
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const XAI_API_KEY = Deno.env.get("XAI_API_KEY")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  // Claim the oldest unclaimed message atomically.
  const claim = await supabase.rpc("claim_video_submit");
  if (claim.error || !claim.data || claim.data.length === 0) {
    return new Response(JSON.stringify({ claimed: false }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const queued = claim.data[0] as { job_id: string; attempts: number };

  // Load the job's prompt and settings.
  const { data: job } = await supabase
    .from("generation_jobs")
    .select("id, prompt_text, resolution, aspect_ratio, duration_seconds, generate_audio, model")
    .eq("id", queued.job_id)
    .single();

  if (!job) {
    return new Response(JSON.stringify({ error: "job not found" }), { status: 404 });
  }

  // Mark the job as submitting.
  await supabase
    .from("generation_jobs")
    .update({ status: "submitting", stage: "preparing" })
    .eq("id", job.id);

  try {
    const res = await fetch("https://api.x.ai/v1/videos/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${XAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: job.model,
        prompt: job.prompt_text,
        duration: job.duration_seconds,
        resolution: job.resolution,
        aspect_ratio: job.aspect_ratio,
        generate_audio: job.generate_audio,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      await supabase
        .from("generation_jobs")
        .update({
          status: "failed",
          stage: "failed",
          error_code: "xai_submit_failed",
          error_detail: errText.slice(0, 500),
        })
        .eq("id", job.id);
      await supabase.rpc("release_generation_credit", {
        p_generation_id: job.id,
        p_reason: "xAI submission failed",
      });
      return new Response(JSON.stringify({ submitted: false, error: errText.slice(0, 200) }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    const data = (await res.json()) as { request_id?: string };
    if (!data.request_id) {
      throw new Error("xAI returned no request_id");
    }

    // Store the request_id and enqueue a poll.
    await supabase
      .from("generation_jobs")
      .update({
        status: "submitted",
        stage: "submitted",
        provider_request_id: data.request_id,
        next_poll_at: new Date(Date.now() + 15000).toISOString(),
      })
      .eq("id", job.id);

    await supabase.from("video_poll_queue").insert({
      job_id: job.id,
      provider_request_id: data.request_id,
      payload: { job_id: job.id, request_id: data.request_id },
    });

    return new Response(JSON.stringify({ submitted: true, request_id: data.request_id }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    // Timeout or network error before a request_id was returned — uncertain
    // outcome. Mark submission_unknown, keep the hold, do NOT resubmit.
    await supabase
      .from("generation_jobs")
      .update({
        status: "submission_unknown",
        stage: "failed",
        error_code: "submission_timeout",
        error_detail: (err as Error).message.slice(0, 500),
      })
      .eq("id", job.id);

    return new Response(JSON.stringify({ submitted: false, uncertain: true }), {
      headers: { "Content-Type": "application/json" },
    });
  }
});
