/**
 * GET /api/health
 *
 * Liveness probe. Reports whether each provider is configured. Never exposes
 * secrets or internal details — only a boolean per provider.
 */

import { ok } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";


export async function GET() {
  const config = getConfigSafe();
  return ok({
    status: "ok",
    providers: {
      supabase: config.supabase !== null,
      xai: config.xai !== null,
      dodo: config.dodo !== null,
      r2: config.r2 !== null,
      resend: config.resend !== null,
    },
  });
}
