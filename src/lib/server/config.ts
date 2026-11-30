/**
 * Server-only configuration and environment-variable access.
 *
 * Every secret lives here and is read only on the server. Nothing in this
 * module is ever imported by a client component — the `NEXT_PUBLIC_*` vars
 * that the browser may read are exposed separately where needed.
 *
 * Calling `getConfig()` when a required secret is missing throws a
 * descriptive error so the route returns an honest `not_connected` /
 * `server_error` instead of silently degrading.
 */

export type AppConfig = {
  appUrl: string;
  supabase: {
    url: string;
    publishableKey: string;
    serviceRoleKey: string;
  } | null;
  xai: {
    apiKey: string;
    textModel: string;
    videoModel: string;
  } | null;
  dodo: {
    apiKey: string;
    webhookSecret: string;
    environment: "test" | "live";
    productIds: Record<string, string>;
  } | null;
  r2: {
    accountId: string;
    accessKeyId: string;
    secretAccessKey: string;
    bucketPrivate: string;
    bucketPublic: string;
    s3Endpoint: string;
    publicBaseUrl: string;
  } | null;
  resend: {
    apiKey: string;
    fromEmail: string;
  } | null;
  contactInbox: string;
  internalCronSecret: string;
  adminBootstrapEmail: string;
  turnstile: {
    siteKey: string;
  } | null;
};

function env(name: string): string | undefined {
  return process.env[name]?.trim() || undefined;
}

function required(name: string): string {
  const value = env(name);
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optional(name: string): string | undefined {
  return env(name);
}

let cached: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (cached) return cached;

  const supabaseUrl = optional("NEXT_PUBLIC_SUPABASE_URL");
  const supabasePublishableKey = optional("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  const supabaseServiceRoleKey = optional("SUPABASE_SERVICE_ROLE_KEY");

  const xaiApiKey = optional("XAI_API_KEY");

  const dodoApiKey = optional("DODO_API_KEY");

  const r2AccountId = optional("R2_ACCOUNT_ID");

  const resendApiKey = optional("RESEND_API_KEY");

  cached = {
    appUrl: required("NEXT_PUBLIC_APP_URL").replace(/\/$/, ""),
    supabase:
      supabaseUrl && supabasePublishableKey && supabaseServiceRoleKey
        ? {
            url: supabaseUrl,
            publishableKey: supabasePublishableKey,
            serviceRoleKey: supabaseServiceRoleKey,
          }
        : null,
    xai: xaiApiKey
      ? {
          apiKey: xaiApiKey,
          textModel: optional("XAI_TEXT_MODEL") || "grok-4.7",
          videoModel: optional("XAI_VIDEO_MODEL") || "grok-imagine-video-1.5-lite",
        }
      : null,
    dodo: dodoApiKey
      ? {
          apiKey: dodoApiKey,
          webhookSecret: required("DODO_WEBHOOK_SECRET"),
          environment: (optional("DODO_ENVIRONMENT") === "live" ? "live" : "test") as
            | "test"
            | "live",
          productIds: {
            mini: optional("DODO_PRODUCT_ID_MINI") || "",
            creator: optional("DODO_PRODUCT_ID_CREATOR") || "",
            growth: optional("DODO_PRODUCT_ID_GROWTH") || "",
            agency: optional("DODO_PRODUCT_ID_AGENCY") || "",
          },
        }
      : null,
    r2:
      r2AccountId && optional("R2_ACCESS_KEY_ID") && optional("R2_SECRET_ACCESS_KEY")
        ? {
            accountId: r2AccountId,
            accessKeyId: required("R2_ACCESS_KEY_ID"),
            secretAccessKey: required("R2_SECRET_ACCESS_KEY"),
            bucketPrivate: optional("R2_BUCKET_PRIVATE") || "pixelise-private",
            bucketPublic: optional("R2_BUCKET_PUBLIC") || "pixelise-public",
            s3Endpoint: required("R2_S3_ENDPOINT"),
            publicBaseUrl: optional("R2_PUBLIC_BASE_URL") || "",
          }
        : null,
    resend:
      resendApiKey
        ? {
            apiKey: resendApiKey,
            fromEmail: optional("RESEND_FROM_EMAIL") || "onboarding@resend.dev",
          }
        : null,
    contactInbox:
      optional("CONTACT_INBOX_EMAIL") || "tejassutar.business@gmail.com",
    internalCronSecret: required("INTERNAL_CRON_SECRET"),
    adminBootstrapEmail:
      optional("ADMIN_BOOTSTRAP_EMAIL") || "tejassutar.business@gmail.com",
    turnstile: optional("NEXT_PUBLIC_TURNSTILE_SITE_KEY")
      ? { siteKey: optional("NEXT_PUBLIC_TURNSTILE_SITE_KEY")! }
      : null,
  };

  return cached;
}

/**
 * Return a partial config with nulls for any provider that is not configured,
 * without throwing. Used by routes that need to report `not_connected`
 * gracefully rather than crash.
 */
export function getConfigSafe(): AppConfig {
  try {
    return getConfig();
  } catch {
    // Build a best-effort config from whatever env is present.
    const safe = {
      appUrl: optional("NEXT_PUBLIC_APP_URL") || "http://localhost:3000",
      supabase:
        optional("NEXT_PUBLIC_SUPABASE_URL") &&
        optional("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") &&
        optional("SUPABASE_SERVICE_ROLE_KEY")
          ? {
              url: optional("NEXT_PUBLIC_SUPABASE_URL")!,
              publishableKey: optional("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")!,
              serviceRoleKey: optional("SUPABASE_SERVICE_ROLE_KEY")!,
            }
          : null,
      xai: optional("XAI_API_KEY")
        ? {
            apiKey: optional("XAI_API_KEY")!,
            textModel: optional("XAI_TEXT_MODEL") || "grok-4.7",
            videoModel: optional("XAI_VIDEO_MODEL") || "grok-imagine-video-1.5-lite",
          }
        : null,
      dodo: optional("DODO_API_KEY")
        ? {
            apiKey: optional("DODO_API_KEY")!,
            webhookSecret: optional("DODO_WEBHOOK_SECRET") || "",
            environment: (optional("DODO_ENVIRONMENT") === "live" ? "live" : "test") as
              | "test"
              | "live",
            productIds: {
              mini: optional("DODO_PRODUCT_ID_MINI") || "",
              creator: optional("DODO_PRODUCT_ID_CREATOR") || "",
              growth: optional("DODO_PRODUCT_ID_GROWTH") || "",
              agency: optional("DODO_PRODUCT_ID_AGENCY") || "",
            },
          }
        : null,
      r2:
        optional("R2_ACCOUNT_ID") &&
        optional("R2_ACCESS_KEY_ID") &&
        optional("R2_SECRET_ACCESS_KEY")
          ? {
              accountId: optional("R2_ACCOUNT_ID")!,
              accessKeyId: optional("R2_ACCESS_KEY_ID")!,
              secretAccessKey: optional("R2_SECRET_ACCESS_KEY")!,
              bucketPrivate: optional("R2_BUCKET_PRIVATE") || "pixelise-private",
              bucketPublic: optional("R2_BUCKET_PUBLIC") || "pixelise-public",
              s3Endpoint: optional("R2_S3_ENDPOINT") || "",
              publicBaseUrl: optional("R2_PUBLIC_BASE_URL") || "",
            }
          : null,
      resend: optional("RESEND_API_KEY")
        ? {
            apiKey: optional("RESEND_API_KEY")!,
            fromEmail: optional("RESEND_FROM_EMAIL") || "onboarding@resend.dev",
          }
        : null,
      contactInbox:
        optional("CONTACT_INBOX_EMAIL") || "tejassutar.business@gmail.com",
      internalCronSecret: optional("INTERNAL_CRON_SECRET") || "",
      adminBootstrapEmail:
        optional("ADMIN_BOOTSTRAP_EMAIL") || "tejassutar.business@gmail.com",
      turnstile: optional("NEXT_PUBLIC_TURNSTILE_SITE_KEY")
        ? { siteKey: optional("NEXT_PUBLIC_TURNSTILE_SITE_KEY")! }
        : null,
    } as AppConfig;
    cached = safe;
    return safe;
  }
}
