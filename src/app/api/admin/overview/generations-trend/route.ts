/**
 * GET /api/admin/overview/generations-trend?range=7d|30d|90d
 *
 * Time-bucketed generation counts for the overview chart.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


export async function GET(request: Request) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") ?? "7d";
  const days = range === "30d" ? 30 : range === "90d" ? 90 : 7;
  const since = new Date(Date.now() - days * 86400_000).toISOString();

  const { data, error } = await svc
    .from("generation_jobs")
    .select("status, created_at")
    .gte("created_at", since)
    .order("created_at", { ascending: true });

  if (error) {
    return fail("server_error", "Could not load the generation trend.");
  }

  const buckets = new Map<string, { succeeded: number; failed: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, { succeeded: 0, failed: 0 });
  }

  for (const job of data ?? []) {
    const key = (job.created_at as string).slice(0, 10);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    if (job.status === "completed") bucket.succeeded++;
    else if (job.status === "failed") bucket.failed++;
  }

  const points = Array.from(buckets.entries()).map(([date, counts]) => ({
    date,
    succeeded: counts.succeeded,
    failed: counts.failed,
  }));

  return ok({ points });
}
