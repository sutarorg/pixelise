/**
 * POST /api/admin/testimonials/[id]/verify
 *
 * Marks a testimonial as verified only with an evidence/consent record or
 * owner attestation recorded in the audit trail.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { z } from "zod";


type Ctx = { params: Promise<{ id: string }> };

const verifySchema = z.object({
  consentReference: z.string().min(1, "A consent reference is required.").max(500),
  note: z.string().max(500).optional(),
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

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "A consent reference is required to verify a testimonial.");
  }

  await svc.from("testimonials").update({
    status: "verified",
    consent_reference: parsed.data.consentReference,
    verified_on: new Date().toISOString(),
    reviewed_by: userId,
    review_note: parsed.data.note ?? null,
  }).eq("id", id);

  await audit(svc, userId, "testimonial.verify", "testimonial", id, {
    consentReference: parsed.data.consentReference,
  }, clientIp(request));

  return ok({
    testimonial: {
      id,
      status: "verified",
      consentReference: parsed.data.consentReference,
      verifiedOn: new Date().toISOString(),
      reviewedBy: userId,
    },
  });
}
