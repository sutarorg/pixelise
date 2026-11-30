"use client";

/**
 * Pixelise Studio — typed API client.
 *
 * One client for every Studio endpoint. Calls real `/api/studio/*` routes only.
 * Failures are returned as {@link StudioError}; **the Studio never treats a
 * failed request as success**, never returns mock data, and never fabricates a
 * record. Errors are mapped by the route's `error` code, never by its message.
 */

import type {
  CreditLedgerEntry,
  CreditPackage,
  Job,
  NotificationPreferences,
  Objective,
  Product,
  ProductDraft,
  ProductImportDraft,
  Project,
  ProjectSettings,
  Purchase,
  Script,
  ScriptVersion,
  Style,
  User,
  Video,
} from "./models";
import { STUDIO_API_BASE } from "./models";

export type StudioErrorCode =
  | "validation"
  | "not_found"
  | "forbidden"
  | "conflict"
  | "insufficient_credits"
  | "rate_limited"
  | "not_connected"
  | "server_error"
  | "network";

export class StudioError extends Error {
  readonly code: StudioErrorCode;
  readonly fieldErrors: Record<string, string>;
  readonly retryAfterSeconds: number | null;
  readonly details: unknown;

  constructor(init: {
    code: StudioErrorCode;
    message: string;
    fieldErrors?: Record<string, string>;
    retryAfterSeconds?: number | null;
    details?: unknown;
  }) {
    super(init.message);
    this.name = "StudioError";
    this.code = init.code;
    this.fieldErrors = init.fieldErrors ?? {};
    this.retryAfterSeconds = init.retryAfterSeconds ?? null;
    this.details = init.details;
  }

  /** Honest, user-safe description of what went wrong. */
  get userMessage(): string {
    switch (this.code) {
      case "not_found":
        return "This record isn’t available — it may have been deleted or belong to someone else.";
      case "forbidden":
        return "You don’t have access to that.";
      case "conflict":
        return "That action can’t be done right now — please refresh and try again.";
      case "insufficient_credits":
        return "Your balance is too low for this action. Add credits to continue.";
      case "rate_limited":
        return this.retryAfterSeconds
          ? `You’ve made too many requests. Try again in ${this.retryAfterSeconds}s.`
          : "You’ve made too many requests. Please wait a moment and try again.";
      case "not_connected":
        return "This feature isn’t connected yet on this deployment — it will be available once the Studio backend is live.";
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
  retryAfterSeconds?: number;
} & Record<string, unknown>;

function mapNetworkError(cause: unknown): StudioError {
  return new StudioError({
    code: "network",
    message: "Couldn’t reach the server.",
    details: cause,
  });
}

async function request<T>(
  path: string,
  init?: {
    method?: RequestInit["method"];
    body?: unknown;
    query?: Record<string, string | number | boolean | undefined>;
    signal?: AbortSignal;
  },
): Promise<T> {
  const url = new URL(`${STUDIO_API_BASE}${path}`, window.location.origin);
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
      signal: init?.signal,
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
    // Studio service is not connected on this deployment — never a success.
    if (body === null && response.status === 404) {
      throw new StudioError({
        code: "not_connected",
        message: "This Studio service is not connected on this deployment.",
      });
    }
    throw new StudioError({
      code: (body?.error as StudioErrorCode) ?? "server_error",
      message: body?.message ?? "Unexpected failure.",
      fieldErrors: body?.fieldErrors,
      retryAfterSeconds: body?.retryAfterSeconds ?? null,
    });
  }

  return body as T;
}

export type StudioClient = {
  session: () => Promise<{
    authenticated: boolean;
    user: User | null;
  }>;
  me: () => Promise<User>;
  credits: () => Promise<{ credits: number; packages: CreditPackage[]; ledger: CreditLedgerEntry[] }>;
  checkout: (packageId: string) => Promise<{ checkoutUrl: string }>;
  purchases: () => Promise<{ purchases: Purchase[] }>;
  products: (query?: { search?: string; sort?: string; category?: string }) => Promise<{ products: Product[] }>;
  product: (id: string) => Promise<Product>;
  createProduct: (draft: ProductDraft) => Promise<Product>;
  updateProduct: (id: string, patch: Partial<ProductDraft>) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  importProduct: (url: string) => Promise<{ draft: ProductImportDraft }>;
  uploadProductImages: (images: { name: string; type: string; size: number }[]) => Promise<{ images: string[] }>;
  generateScript: (input: {
    product: Pick<ProductDraft, "name" | "description" | "benefits" | "offer" | "pricePaise" | "url">;
    objective: Objective;
    format: string;
    creatorId: string;
    language: string;
    style: Style;
    hook?: string;
  }) => Promise<{ script: Script }>;
  saveScriptVersion: (script: Script, label?: string) => Promise<{
    versionId: string;
    version: number;
    label: string;
    createdAt: string;
  }>;
  createJob: (input: {
    productId: string;
    projectId?: string | null;
    objective: Objective;
    format: string;
    creatorId: string;
    language: string;
    style: Style;
    scriptVersionId: string;
  }) => Promise<{ jobId: string; status: Job["status"] }>;
  job: (id: string) => Promise<Job>;
  retryJob: (id: string) => Promise<{ jobId: string; status: Job["status"] }>;
  video: (id: string) => Promise<Video>;
  projects: (query?: { search?: string; status?: string }) => Promise<{ projects: Project[] }>;
  project: (id: string) => Promise<{
    project: Project & {
      scripts: ScriptVersion[];
      generations: Video[];
      settings: ProjectSettings;
    };
  }>;
  videos: (query?: { search?: string; sort?: string; projectId?: string }) => Promise<{ videos: Video[] }>;
  variation: (videoId: string, scriptVersionId: string) => Promise<{ jobId: string; status: Job["status"] }>;
  getProfile: () => Promise<User>;
  updateProfile: (patch: { fullName?: string; businessName?: string }) => Promise<User>;
  getNotifications: () => Promise<{ preferences: NotificationPreferences }>;
  updateNotifications: (preferences: NotificationPreferences) => Promise<{ preferences: NotificationPreferences }>;
};

const pathOf = (id: string) => `/${encodeURIComponent(id)}`;

export const studioClient: StudioClient = {
  session: () =>
    request<{ authenticated: boolean; user: User | null }>("/session"),

  me: () => request<{ user: User }>("/me").then((r) => r.user),

  credits: () =>
    request<{ credits: number; packages: CreditPackage[]; ledger: CreditLedgerEntry[] }>("/credits"),

  checkout: (packageId) =>
    request<{ checkoutUrl: string }>("/checkout", { method: "POST", body: { packageId } }),

  purchases: () => request<{ purchases: Purchase[] }>("/purchases"),

  products: (query) =>
    request<{ products: Product[] }>("/products", { query: query as Record<string, string | undefined> }),

  product: (id) =>
    request<{ product: Product }>(`/products/${pathOf(id)}`).then((r) => r.product),

  createProduct: (draft) =>
    request<{ product: Product }>("/products", { method: "POST", body: draft })
      .then((r) => r.product),

  updateProduct: (id, patch) =>
    request<{ product: Product }>(`/products/${pathOf(id)}`, { method: "PATCH", body: patch })
      .then((r) => r.product),

  deleteProduct: (id) =>
    request<void>(`/products/${pathOf(id)}`, { method: "DELETE" }).then(() => undefined),

  importProduct: (url) =>
    request<{ draft: ProductImportDraft }>("/products/import", { method: "POST", body: { url } }),

  uploadProductImages: (images) =>
    request<{ images: string[] }>("/products/upload", { method: "POST", body: { images } }),

  generateScript: (input) =>
    request<{ script: Script }>("/script/generate", { method: "POST", body: input }),

  saveScriptVersion: (script, label) =>
    request<{ versionId: string; version: number; label: string; createdAt: string }>(
      "/script/versions",
      {
        method: "POST",
        body: { script, label },
      },
    ),

  createJob: (input) =>
    request<{ jobId: string; status: Job["status"] }>("/jobs", { method: "POST", body: input }),

  job: (id) =>
    request<{ job: Job }>(`/jobs/${pathOf(id)}`).then((r) => r.job),

  retryJob: (id) =>
    request<{ jobId: string; status: Job["status"] }>(`/jobs/${pathOf(id)}/retry`, {
      method: "POST",
    }),

  video: (id) =>
    request<{ video: Video }>(`/videos/${pathOf(id)}`).then((r) => r.video),

  projects: (query) =>
    request<{ projects: Project[] }>("/projects", {
      query: query as Record<string, string | undefined>,
    }),

  project: (id) =>
    request<{
      project: Project & {
        scripts: ScriptVersion[];
        generations: Video[];
        settings: ProjectSettings;
      };
    }>(`/projects/${pathOf(id)}`),

  videos: (query) =>
    request<{ videos: Video[] }>("/videos", {
      query: query as Record<string, string | undefined>,
    }),

  variation: (videoId, scriptVersionId) =>
    request<{ jobId: string; status: Job["status"] }>(
      `/videos/${pathOf(videoId)}/variation`,
      { method: "POST", body: { scriptVersionId } },
    ),

  getProfile: () =>
    request<{ user: User }>("/settings/profile").then((r) => r.user),

  updateProfile: (patch) =>
    request<{ user: User }>("/settings/profile", { method: "PATCH", body: patch })
      .then((r) => r.user),

  getNotifications: () =>
    request<{ preferences: NotificationPreferences }>("/settings/notifications"),

  updateNotifications: (preferences) =>
    request<{ preferences: NotificationPreferences }>("/settings/notifications", {
      method: "PATCH",
      body: { preferences },
    }),
};
