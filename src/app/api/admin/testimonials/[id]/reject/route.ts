/**
 * POST /api/admin/testimonials/[id]/reject
 *
 * Rejects a testimonial with a note. Audited.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { z } from "zod";


type Ctx = { params: Promise<{ id: string }> };

const rejectSchema = z.object({
  note: z.string().min(1, "A note is required.").max(500),
});

export async function POST(request: Request, ctx: Ctx) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { id } = await ctx.params;
  const { data: testimonial } = await svc
    .from("testimonials")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (!testimonial) {
    return fail("not_found", "That testimonial does not exist.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = rejectSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "A note is required to reject a testimonial.");
  }

  await svc.from("testimonials").update({
    status: "rejected",
    review_note: parsed.data.note,
    reviewed_by: userId,
  }).eq("id", id);

  await audit(svc, userId, "testimonial.reject", "testimonial", id, { note: parsed.data.note }, clientIp(request));

  return ok({
    testimonial: {
      id,
      status: "rejected",
      reviewNote: parsed.data.note,
      reviewedBy: userId,
    },
  });
}
