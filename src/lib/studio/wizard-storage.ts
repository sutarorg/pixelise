"use client";

/**
 * Client-only draft persistence for the create wizard. Kept separate from
 * `wizard.ts` (which is shared with server components) so the step list stays
 * importable on the server.
 *
 * The draft is a reversible, non-financial object — the only thing we persist.
 * It is never used to grant credits or mark a video successful.
 */

import { createEmptyDraft, type WizardDraft } from "./wizard";

export const WIZARD_STORAGE_KEY = "pixelise-studio:create-draft";
export const WIZARD_REACHED_KEY = "pixelise-studio:create-reached";

/** Load the persisted draft, or a fresh one. Safe to call on the client. */
export function loadDraft(): WizardDraft {
  if (typeof window === "undefined") return createEmptyDraft();
  try {
    const raw = window.sessionStorage.getItem(WIZARD_STORAGE_KEY);
    if (!raw) return createEmptyDraft();
    const parsed = JSON.parse(raw) as Partial<WizardDraft>;
    return { ...createEmptyDraft(), ...parsed };
  } catch {
    return createEmptyDraft();
  }
}

/** Persist the draft. Reversible, non-financial — the only thing we persist. */
export function saveDraft(draft: WizardDraft): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(WIZARD_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // sessionStorage may be unavailable (private mode); the draft still works
    // for this session in memory.
  }
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(WIZARD_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** The highest step index the user has reached (for enabling earlier steps). */
export function loadReached(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.sessionStorage.getItem(WIZARD_REACHED_KEY);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

export function saveReached(index: number): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(WIZARD_REACHED_KEY, String(index));
  } catch {
    // ignore
  }
}
