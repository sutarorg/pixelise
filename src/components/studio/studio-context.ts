"use client";

/**
 * Studio shell context: exposes the live credit balance and a refresh hook so
 * pages (purchases, create wizard, credits) can re-sync the header balance
 * after a server-confirmed change. The balance is always the server's value.
 */

import { createContext, useContext } from "react";

export type StudioContextValue = {
  credits: number;
  refreshCredits: () => Promise<void>;
};

export const StudioContext = createContext<StudioContextValue | null>(null);

export function useStudioContext(): StudioContextValue | null {
  return useContext(StudioContext);
}
