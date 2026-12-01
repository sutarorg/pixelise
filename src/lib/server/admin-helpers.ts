/**
 * Admin route helpers — shared audit logging and pagination.
 *
 * Server-only. Every state-changing admin action writes an audit record so
 * the trail in the admin console is real.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

type Svc = NonNullable<SupabaseClient>;

/** Write an audit log entry. Best-effort: never throws into the route. */
export async function audit(
  svc: Svc,
  actor: string,
  action: string,
  resource?: string | null,
  resourceId?: string | null,
  detail?: Record<string, unknown>,
  ip?: string,
): Promise<void> {
  await svc.from("audit_logs").insert({
    actor,
    actor_type: "admin",
    action,
    resource,
    resource_id: resourceId,
    detail,
    ip,
  });
}

/** Parse pagination query params with safe defaults. */
export function parsePagination(searchParams: URLSearchParams) {
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") ?? "20", 10) || 20));
  return { page, pageSize, from: (page - 1) * pageSize };
}

/** Extract the client IP from the request headers. */
export function clientIp(request: Request): string | undefined {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim();
  return request.headers.get("x-real-ip") ?? undefined;
}

export type { Svc as AdminSvc };
