"use client";

/**
 * Admin shell context: exposes the current admin identity and the server-
 * provided environment indicator so every page (and the header) can show
 * who is operating and which environment they are in. The environment is the
 * server's value — never inferred client-side — so nobody mistakes staging
 * test data for production.
 */

import { createContext, useContext } from "react";
import type { AdminSession, Environment } from "@/lib/admin/models";

export type AdminContextValue = {
  admin: AdminSession;
  environment: Environment;
};

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdminContext(): AdminContextValue | null {
  return useContext(AdminContext);
}
