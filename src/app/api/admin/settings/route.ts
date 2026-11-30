/**
 * GET /api/admin/settings and PATCH /api/admin/settings
 *
 * A safe subset of operational settings. Secrets remain in the hosting
 * environment/Vault and are never returned or rendered. `secretsConfigured`
 * reports presence only — never the secret values.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { audit, clientIp } from "@/lib/server/admin-helpers";
import { z } from "zod";


const patchSchema = z.object({
  publicContent: z
    .object({
      testimonialsPublished: z.boolean().optional(),
      brandStripAuthorized: z.boolean().optional(),
      examplesPublished: z.boolean().optional(),
    })
    .optional(),
  operational: z
    .object({
      generationRetentionDays: z.number().int().min(1).max(365).optional(),
      creditHoldExpiryHours: z.number().int().min(1).max(720).optional(),
      maintenanceMode: z.boolean().optional(),
    })
    .optional(),
});

function loadSettings(svc: NonNullable<ReturnType<typeof createServiceClient>>) {
  return svc.from("system_settings").select("key, value");
}

export async function GET() {
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The admin service is not connected on this deployment.");
  }

  const { data } = await loadSettings(svc);
  const config = getConfigSafe();

  const publicContentRow = (data ?? []).find((r) => r.key === "public_content");
  const operationalRow = (data ?? []).find((r) => r.key === "operational");

  return ok({
    settings: {
      siteName: "Pixelise",
      supportEmail: config.contactInbox,
      publicContent: {
        testimonialsPublished: (publicContentRow?.value as Record<string, boolean>)?.show_testimonials ?? false,
        brandStripAuthorized: (publicContentRow?.value as Record<string, boolean>)?.show_brand_references ?? false,
        examplesPublished: (publicContentRow?.value as Record<string, boolean>)?.show_logo_wall ?? false,
      },
      operational: {
        generationRetentionDays: (operationalRow?.value as Record<string, number>)?.generation_retention_days ?? 30,
        creditHoldExpiryHours: (operationalRow?.value as Record<string, number>)?.credit_hold_expiry_hours ?? 72,
        maintenanceMode: (operationalRow?.value as Record<string, boolean>)?.maintenance_mode ?? false,
      },
      secretsConfigured: {
        supabase: config.supabase !== null,
        dodo: config.dodo !== null,
        xai: config.xai !== null,
        r2: config.r2 !== null,
        resend: config.resend !== null,
      },
    },
  });
}

export async function PATCH(request: Request) {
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

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the settings.");
  }

  const d = parsed.data;
  const updates: { key: string; value: Record<string, unknown> }[] = [];

  if (d.publicContent) {
    updates.push({
      key: "public_content",
      value: {
        show_testimonials: d.publicContent.testimonialsPublished ?? false,
        show_brand_references: d.publicContent.brandStripAuthorized ?? false,
        show_logo_wall: d.publicContent.examplesPublished ?? false,
      },
    });
  }
  if (d.operational) {
    updates.push({
      key: "operational",
      value: {
        generation_retention_days: d.operational.generationRetentionDays ?? 30,
        credit_hold_expiry_hours: d.operational.creditHoldExpiryHours ?? 72,
        maintenance_mode: d.operational.maintenanceMode ?? false,
      },
    });
  }

  for (const u of updates) {
    await svc.from("system_settings").upsert(
      { ...u, updated_by: userId },
      { onConflict: "key" },
    );
  }

  await audit(svc, userId, "settings.update", "settings", null, {
    keys: updates.map((u) => u.key),
  }, clientIp(request));

  return GET();
}
