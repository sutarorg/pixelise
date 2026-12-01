/**
 * GET /api/admin/emails
 *
 * Email outbox / delivery status. No message secrets are exposed.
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
  const status = searchParams.get("status") ?? "";

  let query = svc
    .from("email_outbox")
    .select("id, template, recipient, event_id, provider_id, status, attempt_count, error, created_at, updated_at")
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) {
    return fail("server_error", "Could not load emails.");
  }

  const emails = (data ?? []).map((e) => ({
    id: e.id as string,
    template: e.template as string,
    recipient: e.recipient as string,
    eventId: e.event_id as string | null,
    providerId: e.provider_id as string | null,
    status: e.status as "queued" | "sent" | "failed",
    attemptCount: e.attempt_count as number,
    error: e.error as string | null,
    createdAt: e.created_at as string,
    updatedAt: e.updated_at as string,
  }));

  return ok({
    emails,
    total: emails.length,
    page,
    pageSize,
  });
}
