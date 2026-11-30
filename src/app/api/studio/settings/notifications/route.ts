/**
 * /api/studio/settings/notifications — get and patch notification preferences.
 *
 * Transactional messages are required and locked: they cannot be disabled
 * because they carry security and transaction-critical information.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { z } from "zod";


const preferencesSchema = z.object({
  transactional: z.literal(true, {
    message: "Transactional messages cannot be turned off.",
  }),
  productNews: z.boolean(),
  updates: z.boolean(),
});

export async function GET() {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { data } = await svc
    .from("user_settings")
    .select("email_notifications, profile_defaults")
    .eq("user_id", userId)
    .maybeSingle();

  const defaults = (data?.profile_defaults as Record<string, unknown> | null) ?? {};
  return ok({
    preferences: {
      transactional: true,
      productNews: (defaults.productNews as boolean) ?? data?.email_notifications ?? true,
      updates: (defaults.updates as boolean) ?? data?.email_notifications ?? true,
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
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = preferencesSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Transactional messages cannot be turned off.");
  }

  const d = parsed.data;
  await svc.from("user_settings").upsert(
    {
      user_id: userId,
      email_notifications: d.productNews || d.updates,
      profile_defaults: { productNews: d.productNews, updates: d.updates },
    },
    { onConflict: "user_id" },
  );

  return ok({
    preferences: {
      transactional: true,
      productNews: d.productNews,
      updates: d.updates,
    },
  });
}
