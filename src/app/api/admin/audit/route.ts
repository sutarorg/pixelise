/**
 * GET /api/admin/audit
 *
 * The timestamped audit trail of every significant admin action.
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok } from "@/lib/server/api";
import { parsePagination } from "@/lib/server/admin-helpers";


export async function GET(request: Request) {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { searchParams } = new URL(request.url);
  const { page, pageSize, from } = parsePagination(searchParams);
  const resource = searchParams.get("resource") ?? "";

  let query = svc
    .from("audit_logs")
    .select("id, actor, action, resource, resource_id, detail, ip, created_at")
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (resource) {
    query = query.eq("resource", resource);
  }

  const { data, error } = await query;
  if (error) {
    return fail("server_error", "Could not load the audit log.");
  }

  const entries = (data ?? []).map((a) => ({
    id: a.id as string,
    actor: a.actor as string,
    action: a.action as string,
    resource: a.resource as string,
    resourceId: a.resource_id as string,
    detail: a.detail as Record<string, unknown>,
    ip: a.ip as string,
    createdAt: a.created_at as string,
  }));

  return ok({
    entries,
    total: entries.length,
    page,
    pageSize,
  });
}
