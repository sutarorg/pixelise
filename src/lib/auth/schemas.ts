import { z } from "zod";

/**
 * Contract for the `/api/auth/*` routes (implemented in Prompt 5).
 *
 * The client validates with these schemas before submitting; the server MUST
 * re-validate with the same schemas. Nothing here accepts a password that
 * Supabase would reject, so the user gets field errors from the form rather
 * than a round trip.
 *
 * See docs/AUTH_CONTRACT.md §3 and §11.
 */

/** Password policy — NIST SP 800-63B-4, not the old complexity rules. */
export const PASSWORD_MIN = 15;
export const PASSWORD_MAX = 128;

const trimmed = (max: number) => z.string().trim().max(max);

/** Sign-up payload. */
export const signupSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(80, "Name is too long (80 characters max)."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(254),
  password: z
    .string()
    .min(PASSWORD_MIN, `Your password must be at least ${PASSWORD_MIN} characters long.`)
    .max(PASSWORD_MAX, `Your password can be up to ${PASSWORD_MAX} characters.`),
  confirmPassword: z.string().optional().or(z.literal("")),
  businessName: trimmed(100).optional().or(z.literal("")),
  businessType: trimmed(60).optional().or(z.literal("")),
  termsAccepted: z.literal(true, { message: "Please accept the terms to continue." }),
  captchaToken: trimmed(2048).optional().or(z.literal("")),
});

/** Sign-in payload. The password is checked for presence only — no length or
 * character rules at sign-in, so accounts created under other rules still work. */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(254),
  password: z.string().min(1, "Please enter your password.").max(PASSWORD_MAX),
  captchaToken: trimmed(2048).optional().or(z.literal("")),
});

/** Resend a verification email. */
export const resendSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(254),
  captchaToken: trimmed(2048).optional().or(z.literal("")),
});

/** Request a password reset. */
export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(254),
  captchaToken: trimmed(2048).optional().or(z.literal("")),
});

/** Set a new password from a recovery link. */
export const resetPasswordSchema = z.object({
  token: trimmed(4096).optional().or(z.literal("")),
  password: z
    .string()
    .min(PASSWORD_MIN, `Your password must be at least ${PASSWORD_MIN} characters long.`)
    .max(PASSWORD_MAX, `Your password can be up to ${PASSWORD_MAX} characters.`),
  confirmPassword: z.string().optional().or(z.literal("")),
  captchaToken: trimmed(2048).optional().or(z.literal("")),
});

/** Log out. */
export const logoutSchema = z.object({});

export type SignupPayload = z.infer<typeof signupSchema>;
export type LoginPayload = z.infer<typeof loginSchema>;
export type ResendPayload = z.infer<typeof resendSchema>;
export type ForgotPasswordPayload = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordPayload = z.infer<typeof resetPasswordSchema>;

/** Field-level errors, keyed by the form field name. */
export type FieldErrors = Partial<Record<string, string>>;

/**
 * Turn a failed parse into a field-error map. Later issues on the same field
 * do not overwrite an earlier one, so the first message shown is the first
 * problem the user ran into.
 */
export function fieldErrorsFrom(error: z.ZodError): FieldErrors {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0]);
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Business types offered on the sign-up form (optional, never blocking). */
export const businessTypes = [
  { value: "brand", label: "Brand or product" },
  { value: "agency", label: "Marketing agency" },
  { value: "creator", label: "Creator or influencer" },
  { value: "individual", label: "Just exploring" },
] as const;
