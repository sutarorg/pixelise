"use client";

/**
 * Pixelise Admin — typed API client.
 *
 * One client for every admin endpoint. Calls real `/api/admin/*` routes only.
 * Failures are returned as {@link AdminError}; **the admin never treats a
 * failed request as success**, never returns mock data, and never fabricates a
 * record or metric. Errors are mapped by the route's `error` code, never by
 * its message. Authorization is enforced server-side (Prompt 5) — a `forbidden`
 * error renders a 403 state, never a fabricated record.
 */

import { ADMIN_API_BASE } from "./models";
import type {
  AdminCreator,
  AdminCreatorDetail,
  AdminExample,
  AdminGeneration,
  AdminGenerationDetail,
  AdminPayment,
  AdminPaymentDetail,
  AdminProduct,
  AdminProductDetail,
  AdminSession,
  AdminSettings,
  AdminTestimonial,
  AdminUser,
  AdminUserDetail,
  AdminWallet,
  AdminWalletDetail,
  AuditEntry,
  CatalogIntegrity,
  CreditDiscrepancy,
  BrandStrip,
  GenerationTrendPoint,
  OverviewResponse,
  AdminEmail,
  AdminPackage,
  AdminCategory,
} from "./models";

export type AdminErrorCode =
  | "validation"
  | "not_found"
  | "forbidden"
  | "conflict"
  | "not_connected"
  | "server_error"
  | "network";

export class AdminError extends Error {
  readonly code: AdminErrorCode;
  readonly fieldErrors: Record<string, string>;

  constructor(init: {
    code: AdminErrorCode;
    message: string;
    fieldErrors?: Record<string, string>;
  }) {
    super(init.message);
    this.name = "AdminError";
    this.code = init.code;
    this.fieldErrors = init.fieldErrors ?? {};
  }

  /** Honest, user-safe description of what went wrong. */
  get userMessage(): string {
    switch (this.code) {
      case "not_found":
        return "This record isn’t available — it may have been deleted.";
      case "forbidden":
        return "You don’t have access to that. Admin authorization is enforced by the server.";
      case "conflict":
        return "That action can’t be done right now — please refresh and try again.";
      case "not_connected":
        return "This feature isn’t connected yet on this deployment — it will be available once the admin backend is live.";
      case "server_error":
        return "Something went wrong on our side. Try again in a moment.";
      case "network":
        return "Couldn’t reach the server. Check your connection and try again.";
      case "validation":
        return this.message;
      default:
        return "Something went wrong. Try again in a moment.";
    }
  }
}

type ApiBody = {
  ok: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
} & Record<string, unknown>;

function mapNetworkError(cause: unknown): AdminError {
  return new AdminError({
    code: "network",
    message: "Couldn’t reach the server.",
    ...(cause instanceof Error ? { cause } : {}),
  } as ConstructorParameters<typeof AdminError>[0]);
}

async function request<T>(
  path: string,
  init?: {
    method?: RequestInit["method"];
    body?: unknown;
    query?: Record<string, string | number | boolean | undefined>;
  },
): Promise<T> {
  const url = new URL(`${ADMIN_API_BASE}${path}`, window.location.origin);
  for (const [key, value] of Object.entries(init?.query ?? {})) {
    if (value === undefined) continue;
    url.searchParams.set(key, String(value));
  }

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method: init?.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
  } catch (cause) {
    throw mapNetworkError(cause);
  }

  let body: ApiBody | null = null;
  try {
    body = (await response.json()) as ApiBody;
  } catch {
    body = null;
  }

  if (!response.ok || !body?.ok) {
    // A bare 404 with no envelope (e.g. an unimplemented route) means the
    // admin service is not connected on this deployment — never a success.
    if (body === null && response.status === 404) {
      throw new AdminError({
        code: "not_connected",
        message: "This admin service is not connected on this deployment.",
      });
    }
    throw new AdminError({
      code: (body?.error as AdminErrorCode) ?? "server_error",
      message: body?.message ?? "Unexpected failure.",
      fieldErrors: body?.fieldErrors,
    });
  }

  return body as T;
}

/** Envelope-unwrapping helpers for single-object endpoints. */
const unwrap =
  <T>(key: string) =>
  (r: Record<string, T>): T =>
    r[key];

export type AdminClient = {
  session: () => Promise<{ authenticated: boolean; admin: AdminSession | null }>;

  overview: () => Promise<OverviewResponse>;
  generationsTrend: (range: string) => Promise<{ points: GenerationTrendPoint[] }>;

  users: (query?: ListQuery) => Promise<{ users: AdminUser[]; total: number; page: number; pageSize: number }>;
  user: (id: string) => Promise<AdminUserDetail>;
  suspendUser: (id: string) => Promise<AdminUser>;
  unsuspendUser: (id: string) => Promise<AdminUser>;

  creators: (query?: ListQuery) => Promise<{ creators: AdminCreator[]; total: number; page: number; pageSize: number }>;
  catalogIntegrity: () => Promise<CatalogIntegrity>;
  creator: (id: string) => Promise<AdminCreatorDetail>;
  updateCreator: (id: string, patch: Partial<AdminCreatorDetail>) => Promise<AdminCreatorDetail>;
  activateCreator: (id: string) => Promise<AdminCreatorDetail>;
  deactivateCreator: (id: string) => Promise<AdminCreatorDetail>;
  replaceCreatorPortrait: (id: string, file: { name: string; type: string; size: number }) => Promise<AdminCreatorDetail>;
  categories: () => Promise<{ categories: AdminCategory[] }>;

  products: (query?: ListQuery) => Promise<{ products: AdminProduct[]; total: number; page: number; pageSize: number }>;
  product: (id: string) => Promise<AdminProductDetail>;
  approveProduct: (id: string, note?: string) => Promise<AdminProduct>;
  rejectProduct: (id: string, note: string) => Promise<AdminProduct>;
  deleteProduct: (id: string, reason: string) => Promise<void>;

  examples: () => Promise<{ examples: AdminExample[] }>;
  updateExample: (id: string, patch: Partial<AdminExample>) => Promise<AdminExample>;

  generations: (query?: ListQuery) => Promise<{ generations: AdminGeneration[]; total: number; page: number; pageSize: number }>;
  generation: (id: string) => Promise<AdminGenerationDetail>;
  retryGeneration: (id: string) => Promise<AdminGeneration>;
  adjustGenerationCredits: (id: string, input: { action: "release" | "adjust"; amount?: number; reason: string }) => Promise<AdminGeneration>;

  payments: (query?: ListQuery) => Promise<{ payments: AdminPayment[]; total: number; page: number; pageSize: number }>;
  payment: (id: string) => Promise<AdminPaymentDetail>;
  refundPayment: (id: string) => Promise<AdminPayment>;

  credits: (search?: string) => Promise<{ wallets: AdminWallet[] }>;
  wallet: (userId: string) => Promise<AdminWalletDetail>;
  adjustCredits: (userId: string, input: { delta: number; reason: string; confirmation: boolean }) => Promise<AdminWallet>;
  reconcileCredits: () => Promise<{ discrepancies: CreditDiscrepancy[] }>;

  packages: () => Promise<{ packages: AdminPackage[] }>;
  updatePackage: (id: string, patch: Partial<AdminPackage>) => Promise<AdminPackage>;

  testimonials: (query?: ListQuery) => Promise<{ testimonials: AdminTestimonial[]; total: number; page: number; pageSize: number }>;
  verifyTestimonial: (id: string, input: { consentReference: string; note?: string }) => Promise<AdminTestimonial>;
  rejectTestimonial: (id: string, note: string) => Promise<AdminTestimonial>;
  brandStrip: () => Promise<BrandStrip>;
  authorizeBrandStrip: (attestation: string) => Promise<{ authorized: boolean }>;

  emails: (query?: ListQuery) => Promise<{ emails: AdminEmail[]; total: number; page: number; pageSize: number }>;
  retryEmail: (id: string) => Promise<AdminEmail>;

  settings: () => Promise<AdminSettings>;
  updateSettings: (patch: Partial<AdminSettings>) => Promise<AdminSettings>;

  audit: (query?: ListQuery) => Promise<{ entries: AuditEntry[]; total: number; page: number; pageSize: number }>;
};

export type ListQuery = {
  search?: string;
  status?: string;
  sort?: string;
  order?: "asc" | "desc";
  page?: number;
  pageSize?: number;
  category?: string;
  active?: boolean;
  range?: string;
};

export const adminClient: AdminClient = {
  session: () => request<{ authenticated: boolean; admin: AdminSession | null }>("/session"),

  overview: () => request<OverviewResponse>("/overview"),
  generationsTrend: (range) =>
    request<{ points: GenerationTrendPoint[] }>(
      `/overview/generations-trend`,
      { query: { range } },
    ),

  users: (query) => request<{ users: AdminUser[]; total: number; page: number; pageSize: number }>("/users", { query }),
  user: (id) => request<{ user: AdminUserDetail }>(`/users/${id}`).then(unwrap("user")),
  suspendUser: (id) => request<{ user: AdminUser }>(`/users/${id}/suspend`, { method: "POST" }).then(unwrap("user")),
  unsuspendUser: (id) => request<{ user: AdminUser }>(`/users/${id}/unsuspend`, { method: "POST" }).then(unwrap("user")),

  creators: (query) => request<{ creators: AdminCreator[]; total: number; page: number; pageSize: number }>("/creators", { query }),
  catalogIntegrity: () => request<CatalogIntegrity>("/creators/catalog-integrity"),
  creator: (id) => request<{ creator: AdminCreatorDetail }>(`/creators/${id}`).then(unwrap("creator")),
  updateCreator: (id, patch) => request<{ creator: AdminCreatorDetail }>(`/creators/${id}`, { method: "PATCH", body: patch }).then(unwrap("creator")),
  activateCreator: (id) => request<{ creator: AdminCreatorDetail }>(`/creators/${id}/activate`, { method: "POST" }).then(unwrap("creator")),
  deactivateCreator: (id) => request<{ creator: AdminCreatorDetail }>(`/creators/${id}/deactivate`, { method: "POST" }).then(unwrap("creator")),
  replaceCreatorPortrait: (id, file) =>
    request<{ creator: AdminCreatorDetail }>(`/creators/${id}/portrait`, { method: "POST", body: { file } }).then(unwrap("creator")),
  categories: () => request<{ categories: AdminCategory[] }>("/categories"),

  products: (query) => request<{ products: AdminProduct[]; total: number; page: number; pageSize: number }>("/products", { query }),
  product: (id) => request<{ product: AdminProductDetail }>(`/products/${id}`).then(unwrap("product")),
  approveProduct: (id, note) => request<{ product: AdminProduct }>(`/products/${id}/approve`, { method: "POST", body: { note } }).then(unwrap("product")),
  rejectProduct: (id, note) => request<{ product: AdminProduct }>(`/products/${id}/reject`, { method: "POST", body: { note } }).then(unwrap("product")),
  deleteProduct: (id, reason) => request<void>(`/products/${id}`, { method: "DELETE", body: { reason } }).then(() => undefined),

  examples: () => request<{ examples: AdminExample[] }>("/examples"),
  updateExample: (id, patch) => request<{ example: AdminExample }>(`/examples/${id}`, { method: "PATCH", body: patch }).then(unwrap("example")),

  generations: (query) => request<{ generations: AdminGeneration[]; total: number; page: number; pageSize: number }>("/generations", { query }),
  generation: (id) => request<{ generation: AdminGenerationDetail }>(`/generations/${id}`).then(unwrap("generation")),
  retryGeneration: (id) => request<{ generation: AdminGeneration }>(`/generations/${id}/retry`, { method: "POST" }).then(unwrap("generation")),
  adjustGenerationCredits: (id, input) =>
    request<{ generation: AdminGeneration }>(`/generations/${id}/credits/adjust`, { method: "POST", body: input }).then(unwrap("generation")),

  payments: (query) => request<{ payments: AdminPayment[]; total: number; page: number; pageSize: number }>("/payments", { query }),
  payment: (id) => request<{ payment: AdminPaymentDetail }>(`/payments/${id}`).then(unwrap("payment")),
  refundPayment: (id) => request<{ payment: AdminPayment }>(`/payments/${id}/refund`, { method: "POST" }).then(unwrap("payment")),

  credits: (search) => request<{ wallets: AdminWallet[] }>("/credits", { query: { search } }),
  wallet: (userId) => request<{ wallet: AdminWalletDetail }>(`/credits/${userId}`).then(unwrap("wallet")),
  adjustCredits: (userId, input) => request<{ wallet: AdminWallet }>(`/credits/${userId}/adjust`, { method: "POST", body: input }).then(unwrap("wallet")),
  reconcileCredits: () => request<{ discrepancies: CreditDiscrepancy[] }>("/credits/reconcile", { method: "POST" }),

  packages: () => request<{ packages: AdminPackage[] }>("/packages"),
  updatePackage: (id, patch) => request<{ package: AdminPackage }>(`/packages/${id}`, { method: "PATCH", body: patch }).then(unwrap("package")),

  testimonials: (query) => request<{ testimonials: AdminTestimonial[]; total: number; page: number; pageSize: number }>("/testimonials", { query }),
  verifyTestimonial: (id, input) => request<{ testimonial: AdminTestimonial }>(`/testimonials/${id}/verify`, { method: "POST", body: input }).then(unwrap("testimonial")),
  rejectTestimonial: (id, note) => request<{ testimonial: AdminTestimonial }>(`/testimonials/${id}/reject`, { method: "POST", body: { note } }).then(unwrap("testimonial")),
  brandStrip: () => request<BrandStrip>("/brand-strip"),
  authorizeBrandStrip: (attestation) => request<{ authorized: boolean }>("/brand-strip/authorize", { method: "POST", body: { attestation } }),

  emails: (query) => request<{ emails: AdminEmail[]; total: number; page: number; pageSize: number }>("/emails", { query }),
  retryEmail: (id) => request<{ email: AdminEmail }>(`/emails/${id}/retry`, { method: "POST" }).then(unwrap("email")),

  settings: () => request<AdminSettings>("/settings"),
  updateSettings: (patch) => request<{ settings: AdminSettings }>("/settings", { method: "PATCH", body: patch }).then(unwrap("settings")),

  audit: (query) => request<{ entries: AuditEntry[]; total: number; page: number; pageSize: number }>("/audit", { query }),
};
