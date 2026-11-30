/**
 * POST /api/admin/brand-strip/authorize
 *
 * Records owner authorization for the brand strip. Requires an attestation.
 * The admin can record authorization but never labels a brand as a Pixelise
 * customer without evidence. Audited.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { z } from "zod";


const authorizeSchema = z.object({
  attestation: z.string().min(1, "An attestation is required.").max(2000),
});

export async function POST(request: Request) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = authorizeSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "An attestation is required to authorize the brand strip.");
  }

  // Authorize all pending brand references with the attestation.
  await svc.from("brand_references").update({
    authorized: true,
    authorized_at: new Date().toISOString(),
    authorized_by: userId,
    status: "authorized",
  }).eq("status", "pending");

  await svc.from("system_settings").upsert(
    {
      key: "brand_strip",
      value: {
        authorized: true,
        attestation: parsed.data.attestation,
        authorizedBy: userId,
        authorizedAt: new Date().toISOString(),
      },
      updated_by: userId,
    },
    { onConflict: "key" },
  );

  await audit(svc, userId, "brand_strip.authorize", "brand_strip", null, {
    attestation: parsed.data.attestation,
  }, clientIp(request));

  return ok({ authorized: true });
}
