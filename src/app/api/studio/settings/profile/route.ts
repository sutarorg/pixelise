/**
 * /api/studio/settings/profile — get and patch the user's profile.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { mapUser } from "@/lib/server/studio-mappers";
import { z } from "zod";


const patchSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  businessName: z.string().trim().max(100).nullable().optional(),
});

async function loadUser(svc: NonNullable<ReturnType<typeof createServiceClient>>, userId: string, email: string) {
  const [profileRes, walletRes] = await Promise.all([
    svc.from("profiles").select("full_name, business_name").eq("user_id", userId).maybeSingle(),
    svc.from("credit_wallets").select("available").eq("user_id", userId).maybeSingle(),
  ]);
  return mapUser({ id: userId, email }, profileRes.data, walletRes.data);
}

export async function GET() {
  const { client, userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }
  const svc = createServiceClient();
  if (!svc) {
    return fail("not_connected", "The Studio service is not connected on this deployment.");
  }
  const { data: authData } = await client.auth.getUser();
  return ok({ user: await loadUser(svc, userId, authData.user?.email ?? "") });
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

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the profile details.", {
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((i) => [i.path[0] as string, i.message]),
      ),
    });
  }

  const update: Record<string, unknown> = {};
  if (parsed.data.fullName !== undefined) update.full_name = parsed.data.fullName;
  if (parsed.data.businessName !== undefined) update.business_name = parsed.data.businessName;

  await svc.from("profiles").update(update).eq("user_id", userId);

  const { client } = await createAuthedClient();
  const { data: authData } = await client.auth.getUser();
  return ok({ user: await loadUser(svc, userId, authData.user?.email ?? "") });
}
