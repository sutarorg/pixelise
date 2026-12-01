/**
 * GET /api/admin/examples
 *
 * The six approved public showcase assets. In this deployment the examples
 * are seeded from the Google Drive showcase videos (Prompt 5 asset import).
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";


export async function GET() {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  // Showcase examples are stored in the brand_references / public_content_approvals
  // tables. For now, return an empty list if no examples are seeded — the
  // frontend shows a truthful "no examples yet" state.
  const { data, error } = await svc
    .from("brand_references")
    .select("id, brand_name, brand_url, authorized, status")
    .eq("brand_kind", "creator")
    .order("created_at", { ascending: false });

  if (error) {
    return fail("server_error", "Could not load examples.");
  }

  const examples = (data ?? []).map((row) => ({
    id: row.id as string,
    title: row.brand_name as string,
    category: "Showcase",
    description: "",
    posterUrl: null as string | null,
    srcUrl: (row.brand_url as string) ?? null,
    durationSeconds: null as number | null,
    publicStatus: (row.authorized ? "published" : "draft") as "published" | "unpublished" | "draft",
    rightsToPublish: row.authorized as boolean,
    rightsEvidence: (row.status as string) === "authorized" ? "Owner attestation" : null,
    altText: "",
    updatedAt: new Date().toISOString(),
  }));

  return ok({ examples });
}
