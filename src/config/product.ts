/**
 * Product rules shared by marketing copy, the future generation pipeline
 * (Prompt 3) and billing (Prompt 4). Change values here only.
 */
export const videoSpec = {
  /** xAI model id — verified on docs.x.ai on 30 Nov 2026. Keep configurable. */
  videoModelId: process.env.XAI_VIDEO_MODEL ?? "grok-imagine-video-1.5-lite",
  /** Text model for scripts — verify availability before Prompt 3. */
  textModelId: process.env.XAI_TEXT_MODEL ?? "grok-4.7",
  durationSeconds: 15,
  resolution: "720p",
  aspectRatio: "9:16",
  format: "MP4",
  audio: true,
  creditsPerVideo: 1,
} as const;

export const creatorRoster = {
  /** Contractual roster size: exactly 50 personas in 10 categories × 5. */
  total: 50,
  categories: 10,
  perCategory: 5,
} as const;

/**
 * Credit validity policy. `null` means the owner has not yet approved an
 * expiry policy, so the UI must not claim credits expire or never expire.
 * Set to e.g. { months: 12, approvedOn: "YYYY-MM-DD" } after legal approval.
 */
export const creditValidityPolicy: { months: number; approvedOn: string } | null = null;

/** Tax display. Merchant/tax configuration is not yet confirmed (Dodo). */
export const taxDisclosure =
  "Prices are in Indian Rupees (INR). Any applicable tax, such as GST, is calculated by our payment provider at checkout and shown to you before you pay.";

export const legalReviewDate = "30 November 2026";
