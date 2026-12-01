import { PASSWORD_MAX, PASSWORD_MIN } from "./schemas";

/**
 * Client-side password guidance.
 *
 * This is **advice, not the rule**: the authoritative check is Supabase's
 * `weak_password` error, which also screens breached passwords. The client
 * list only exists so the user gets immediate feedback instead of a round trip.
 *
 * NIST SP 800-63B-4: length beats composition. There are no character-type
 * requirements, and the indicator must not claim "strong" from length alone.
 */

/** Count Unicode code points, not UTF-16 units, so emoji and accents count as one. */
export function passwordLength(password: string): number {
  return [...password].length;
}

/**
 * A deliberately short list of the passwords that show up in almost every
 * breach dump. The server-side breached-password check is Supabase's.
 */
const COMMON_PASSWORDS = new Set([
  "password", "password1", "password123", "passw0rd", "p@ssword",
  "123456", "1234567", "12345678", "123456789", "1234567890",
  "qwerty", "qwertyuiop", "qwerty123", "abc123", "abcdef", "abcdefg",
  "letmein", "welcome", "welcome1", "admin", "admin123", "administrator",
  "login", "princess", "football", "iloveyou", "monkey", "dragon",
  "sunshine", "master", "shadow", "superman", "trustno1", "hello", "test",
  "test123", "asdfgh", "asdfghjkl", "zxcvbnm", "1q2w3e4r", "1qaz2wsx",
  "pixelise", "pixelise1", "changeme", "secret", "default", "user",
  "pass123", "pass1234", "aaaaaa", "aaaaaaaa", "111111", "000000",
  "passwordpassword", "passwordpassword1", "iloveyouiloveyou", "qwertyqwerty",
]);

export type PasswordState =
  | { kind: "empty" }
  | { kind: "too-short"; length: number }
  | { kind: "too-common" }
  | { kind: "meets-minimum"; length: number }
  | { kind: "good-length"; length: number };

/** Assess a password for the inline guidance and the strength indicator. */
export function assessPassword(password: string): PasswordState {
  const length = passwordLength(password);
  if (length === 0) return { kind: "empty" };
  if (length < PASSWORD_MIN) return { kind: "too-short", length };
  if (COMMON_PASSWORDS.has(password.trim().toLowerCase())) return { kind: "too-common" };
  if (length >= 20) return { kind: "good-length", length };
  return { kind: "meets-minimum", length };
}

/** One-line guidance shown under the password field. */
export function passwordGuidance(password: string): string {
  switch (assessPassword(password).kind) {
    case "empty":
      return `Use at least ${PASSWORD_MIN} characters. Longer is better — no symbols or capital letters are required.`;
    case "too-short":
      return `${PASSWORD_MIN - passwordLength(password)} more character${
        passwordLength(password) === PASSWORD_MIN - 1 ? "" : "s"
      } to reach the ${PASSWORD_MIN}-character minimum.`;
    case "too-common":
      return "This is one of the most commonly used passwords. Choose something longer and less predictable.";
    case "meets-minimum":
      return `Meets the ${PASSWORD_MIN}-character minimum. Length is what protects you — add more if you can.`;
    case "good-length":
      return "Good length. This is what protects the account.";
  }
}

/** Summary for the `role="status"` strength element (announced to screen readers). */
export function passwordStatusText(password: string): string {
  const state = assessPassword(password);
  switch (state.kind) {
    case "empty":
      return "";
    case "too-short":
      return `Password is ${state.length} of ${PASSWORD_MIN} characters.`;
    case "too-common":
      return "Password is too common. Choose a longer one.";
    case "meets-minimum":
      return `Password is ${state.length} characters, which meets the ${PASSWORD_MIN}-character minimum.`;
    case "good-length":
      return `Password is ${state.length} characters.`;
  }
}

/** A small filled/total meter for the visual indicator. */
export function passwordMeter(password: string): { filled: number; total: number } {
  const length = passwordLength(password);
  if (length === 0) return { filled: 0, total: 3 };
  // Length-based only: one block per ~43 characters, never "strong" from length alone.
  const per = Math.ceil(PASSWORD_MAX / 3);
  return { filled: Math.min(3, Math.ceil(length / per)), total: 3 };
}

export const passwordLimits = { min: PASSWORD_MIN, max: PASSWORD_MAX } as const;
