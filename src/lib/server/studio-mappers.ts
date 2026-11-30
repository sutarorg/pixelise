/**
 * Studio route helpers — DB row → studio model mapping and shared lookups.
 *
 * Server-only. Keeps route handlers small and ensures the wire shape always
 * matches docs/STUDIO_API_CONTRACT.md exactly.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CreditLedgerEntry,
  CreditPackage,
  Job,
  Product,
  Project,
  Script,
  ScriptVersion,
  User,
  Video,
} from "@/lib/studio/models";

/** Map a products row to the Studio Product model. */
export function mapProduct(
  row: Record<string, unknown>,
  assets: Record<string, unknown>[],
  projectCount: number | null,
): Product {
  const coverKey = (assets[0]?.object_key as string) ?? null;
  return {
    id: row.id as string,
    name: row.name as string,
    category: row.category as string,
    description: (row.description as string) ?? "",
    pricePaise: row.price_cents != null ? (row.price_cents as number) * 100 : null,
    currency: "INR",
    benefits: (row.verified_benefits as string[]) ?? [],
    targetAudience: (row.target_audience as string) ?? "",
    offer: (row.offer as string) ?? "",
    url: (row.url as string) ?? "",
    coverImage: coverKey,
    images: assets.map((a) => a.object_key as string),
    createdAt: (row.created_at as string) ?? new Date().toISOString(),
    updatedAt: (row.updated_at as string) ?? new Date().toISOString(),
    projectCount,
  };
}

/** Map a credit_wallets + transactions row to a ledger entry. */
export function mapLedgerEntry(row: Record<string, unknown>): CreditLedgerEntry {
  return {
    id: row.id as string,
    type: row.type as CreditLedgerEntry["type"],
    amount: row.amount as number,
    balanceAfter: row.balance_after as number,
    createdAt: (row.created_at as string) ?? new Date().toISOString(),
    note: (row.reason as string) ?? undefined,
  };
}

/** Map a credit_packs row to the Studio CreditPackage model. */
export function mapCreditPackage(row: Record<string, unknown>): CreditPackage {
  return {
    id: row.code as CreditPackage["id"],
    name: row.name as string,
    credits: row.credits as number,
    pricePaise: (row.amount_cents as number) * 100,
    featured: false,
    summary: "",
    dodoProductId: null,
  };
}

/** Map a purchases row to the Studio Purchase model. */
export function mapPurchase(row: Record<string, unknown>): {
  id: string;
  packageId: string;
  packageName: string;
  amountPaise: number;
  currency: "INR";
  status: "pending" | "succeeded" | "failed" | "refunded";
  createdAt: string;
  dodoOrderId?: string;
  invoiceUrl?: string | null;
} {
  const status = (row.status as string) === "paid"
    ? "succeeded"
    : (row.status as string) === "refunded"
      ? "refunded"
      : (row.status as string) === "failed"
        ? "failed"
        : "pending";
  return {
    id: row.id as string,
    packageId: (row.pack_id as string) ?? "",
    packageName: (row.package_name as string) ?? "",
    amountPaise: (row.amount_cents as number) * 100,
    currency: "INR",
    status: status as "pending" | "succeeded" | "failed" | "refunded",
    createdAt: (row.created_at as string) ?? new Date().toISOString(),
    dodoOrderId: (row.dodo_order_id as string) ?? undefined,
    invoiceUrl: null,
  };
}

/** Map a generation_jobs row to the Studio Job model. */
export function mapJob(row: Record<string, unknown>): Job {
  const statusMap: Record<string, Job["status"]> = {
    queued: "queued",
    submitting: "running",
    submitted: "running",
    processing: "running",
    downloading: "running",
    storing: "running",
    completed: "completed",
    failed: "failed",
    submission_unknown: "failed",
    needs_review: "needs_review",
  };
  const stageMap: Record<string, Job["stage"]> = {
    queued: "queued",
    submitting: "preparing",
    submitted: "submitted",
    processing: "generating",
    downloading: "retrieving",
    storing: "saving",
    completed: "completed",
    failed: "failed",
    submission_unknown: "failed",
    needs_review: "needs_review",
  };
  return {
    id: row.id as string,
    status: statusMap[row.status as string] ?? "failed",
    stage: stageMap[row.stage as string] ?? "queued",
    progress: null,
    projectId: (row.project_id as string) ?? null,
    videoId: (row.asset_id as string) ?? null,
    error: (row.error_detail as string) ?? null,
    retryable: (row.status as string) === "failed" && (row.attempt_count as number) < (row.max_attempts as number),
    createdAt: (row.created_at as string) ?? new Date().toISOString(),
    updatedAt: (row.updated_at as string) ?? new Date().toISOString(),
  };
}

/** Map an assets row to the Studio Video model. */
export function mapVideo(row: Record<string, unknown>): Video {
  const statusMap: Record<string, Video["status"]> = {
    queued: "queued",
    submitting: "running",
    submitted: "running",
    processing: "running",
    downloading: "running",
    storing: "running",
    completed: "completed",
    failed: "failed",
    submission_unknown: "failed",
    needs_review: "needs_review",
  };
  return {
    id: row.id as string,
    jobId: (row.job_id as string) ?? "",
    projectId: (row.project_id as string) ?? null,
    status: statusMap[row.status as string] ?? "failed",
    url: null,
    posterUrl: null,
    durationSeconds: (row.duration_seconds as number) ?? 15,
    resolution: (row.resolution as string) ?? "720p",
    aspectRatio: (row.aspect_ratio as string) ?? "9:16",
    format: "MP4",
    createdAt: (row.created_at as string) ?? new Date().toISOString(),
    creatorId: (row.creator_id as string) ?? null,
    productId: (row.product_id as string) ?? null,
    scriptVersionId: (row.script_id as string) ?? null,
  };
}

/** Map an ad_projects row to the Studio Project model. */
export function mapProject(row: Record<string, unknown>, productName: string, creatorName: string): Project {
  const statusMap: Record<string, Project["status"]> = {
    draft: "draft",
    ready: "draft",
    generating: "generating",
    completed: "completed",
    failed: "failed",
  };
  return {
    id: row.id as string,
    name: (row.objective as string) ?? "Ad project",
    productId: (row.product_id as string) ?? null,
    productName,
    creatorId: (row.creator_id as string) ?? null,
    creatorName,
    status: statusMap[row.status as string] ?? "draft",
    generations: (row.generation_count as number) ?? 0,
    createdAt: (row.created_at as string) ?? new Date().toISOString(),
    updatedAt: (row.updated_at as string) ?? new Date().toISOString(),
  };
}

/** Map a scripts row to the Studio Script model. */
export function mapScriptVersion(row: Record<string, unknown>): ScriptVersion {
  const script: Script = {
    hook: (row.hook as string) ?? "",
    spoken: (row.dialogue as string) ?? "",
    visualDirection: (row.visual_direction as string) ?? "",
    productAction: (row.product_action as string) ?? "",
    cta: (row.cta as string) ?? "",
    warnings: [],
  };
  return {
    id: row.id as string,
    script,
    version: row.version as number,
    label: "",
    approved: row.approved as boolean,
    createdAt: (row.created_at as string) ?? new Date().toISOString(),
  };
}

/** Build a User model from auth + profile + wallet. */
export function mapUser(
  userRow: { id: string; email: string },
  profile: Record<string, unknown> | null,
  wallet: Record<string, unknown> | null,
): User {
  return {
    id: userRow.id,
    email: userRow.email,
    fullName: (profile?.full_name as string) ?? null,
    businessName: (profile?.business_name as string) ?? null,
    credits: (wallet?.available as number) ?? 0,
  };
}

/** Fetch a product's assets and project count. */
export async function fetchProductContext(
  client: SupabaseClient,
  productId: string,
) {
  const { data: assets } = await client
    .from("product_assets")
    .select("object_key")
    .eq("product_id", productId)
    .eq("status", "active");
  const { data: projects } = await client
    .from("ad_projects")
    .select("id")
    .eq("product_id", productId);
  return {
    assets: assets ?? [],
    projectCount: projects?.length ?? 0,
  };
}
