/**
 * Create-ad wizard: step definitions and the draft state model.
 *
 * This module is intentionally shared (no "use client") so server components
 * can read the step list. The draft is a reversible, non-financial
 * client-side object persisted to sessionStorage (see `wizard-storage.ts`).
 * It is never used to grant credits or mark a video successful — those wait
 * for the server.
 */

import type { Objective, Style } from "./models";

export type WizardStepId =
  | "product"
  | "objective"
  | "format"
  | "creator"
  | "language"
  | "script"
  | "preview"
  | "generating";

export const WIZARD_STEPS: {
  id: WizardStepId;
  label: string;
  hint: string;
}[] = [
  { id: "product", label: "Product", hint: "What are we advertising?" },
  { id: "objective", label: "Objective", hint: "What should the ad achieve?" },
  { id: "format", label: "Format", hint: "Your fixed output spec" },
  { id: "creator", label: "Creator", hint: "Who presents the ad?" },
  { id: "language", label: "Language", hint: "Spoken language and tone" },
  { id: "script", label: "Script", hint: "Generate and approve" },
  { id: "preview", label: "Preview", hint: "Review and generate" },
  { id: "generating", label: "Generating", hint: "Your video is being made" },
];

export type WizardDraft = {
  productId: string | null;
  objective: Objective | null;
  format: string;
  creatorId: string | null;
  language: string | null;
  style: Style | null;
  scriptVersionId: string | null;
  script: import("./models").Script | null;
  /** Approved script version id, locked before generation. */
  approvedScriptVersionId: string | null;
  /** The generation job id, set when generation starts. */
  jobId: string | null;
  startedAt: string | null;
};

export const DEFAULT_FORMAT = "15s · 720p · 9:16 · MP4 · audio";

/** The three languages supported until end-to-end testing completes. */
export const SUPPORTED_LANGUAGES = ["Hindi", "Hinglish", "English"] as const;

export const SUPPORTED_STYLES: { id: Style; label: string; description: string }[] = [
  { id: "friendly", label: "Friendly", description: "Warm, conversational, reassuring." },
  { id: "energetic", label: "Energetic", description: "Upbeat, fast, high-energy hooks." },
  { id: "informative", label: "Informative", description: "Clear, factual, product-led." },
  { id: "professional", label: "Professional", description: "Calm, credible, polished." },
];

export const OBJECTIVES: { id: Objective; label: string; description: string }[] = [
  { id: "sales", label: "Drive sales", description: "Convince viewers to buy or try the product." },
  { id: "brand", label: "Build brand", description: "Introduce the brand and its promise." },
  { id: "demo", label: "Show a demo", description: "Demonstrate how the product works." },
  { id: "offer", label: "Promote an offer", description: "Highlight a limited-time offer or deal." },
];

export function createEmptyDraft(): WizardDraft {
  return {
    productId: null,
    objective: null,
    format: DEFAULT_FORMAT,
    creatorId: null,
    language: null,
    style: null,
    scriptVersionId: null,
    script: null,
    approvedScriptVersionId: null,
    jobId: null,
    startedAt: null,
  };
}

export function stepIndex(id: WizardStepId): number {
  return WIZARD_STEPS.findIndex((step) => step.id === id);
}
