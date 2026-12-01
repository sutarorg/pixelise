import { z } from "zod";

/**
 * Contract for POST /api/contact (implemented in Prompt 5, delivered via Resend).
 * The client validates with this schema; the server MUST re-validate with it.
 * See docs/FRONTEND_API_CONTRACTS.md.
 */
export const contactTopics = [
  { value: "sales", label: "Sales & pricing" },
  { value: "support", label: "Product support" },
  { value: "billing", label: "Billing & refunds" },
  { value: "partnership", label: "Agency or partnership" },
  { value: "privacy", label: "Privacy or data request" },
  { value: "other", label: "Something else" },
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  company: z.string().trim().max(120, "Company name is too long.").optional().or(z.literal("")),
  topic: z.enum(contactTopics.map((t) => t.value) as [string, ...string[]], {
    message: "Please choose a topic.",
  }),
  message: z.string().trim().min(20, "Please write at least 20 characters.").max(4000, "Message is too long (4,000 characters max)."),
  consent: z.literal(true, { message: "Please agree so we can reply to you." }),
  /** Honeypot: must stay empty. */
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactPayload = z.infer<typeof contactSchema>;

/** Expected response shapes from /api/contact. */
export type ContactResponse =
  | { ok: true; id: string }
  | { ok: false; error: "validation"; fieldErrors: Partial<Record<keyof ContactPayload, string>> }
  | { ok: false; error: "rate_limited" | "unavailable" | "server_error"; message?: string };

/** Turn a failed parse into a field-error map. */
export function fieldErrorsFrom(error: z.ZodError): Partial<Record<keyof ContactPayload, string>> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0]);
    if (!out[key]) out[key] = issue.message;
  }
  return out as Partial<Record<keyof ContactPayload, string>>;
}
