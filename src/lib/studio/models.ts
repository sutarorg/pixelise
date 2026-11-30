/**
 * Pixelise Studio — domain models.
 *
 * These mirror `docs/STUDIO_API_CONTRACT.md` exactly. The Studio never invents
 * records: every type here is produced by a real API response or user input.
 */

import type {
  CreditPackage as ConfigCreditPackage,
} from "@/config/packages";

/** Credit packs are rendered from the server (seeded from config/packages.ts). */
export type CreditPackage = ConfigCreditPackage;

export type CreditLedgerEntry = {
  id: string;
  type: "purchased" | "reserved" | "consumed" | "released" | "adjusted";
  amount: number;
  balanceAfter: number;
  createdAt: string;
  note?: string;
};

export type User = {
  id: string;
  email: string;
  fullName: string | null;
  businessName?: string | null;
  credits: number;
};

export type PurchaseStatus = "pending" | "succeeded" | "failed" | "refunded";

export type Purchase = {
  id: string;
  packageId: string;
  packageName: string;
  amountPaise: number;
  currency: "INR";
  status: PurchaseStatus;
  createdAt: string;
  dodoOrderId?: string;
  invoiceUrl?: string | null;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  pricePaise: number | null;
  currency: "INR";
  benefits: string[];
  targetAudience: string;
  offer: string;
  url: string;
  coverImage: string | null;
  images: string[];
  createdAt: string;
  updatedAt: string;
  projectCount: number | null;
};

export type ProductDraft = {
  name: string;
  category: string;
  description: string;
  pricePaise: number | null;
  currency: "INR";
  benefits: string[];
  targetAudience: string;
  offer: string;
  url: string | null;
  images: string[];
};

/** Reviewable result of a URL import — values may be null. */
export type ProductImportDraft = {
  name: string | null;
  category: string | null;
  description: string | null;
  pricePaise: number | null;
  currency: "INR";
  benefits: string[];
  targetAudience: string | null;
  offer: string | null;
  url: string;
  images: string[];
};

export type Objective = "sales" | "brand" | "demo" | "offer";

export type Style = "friendly" | "energetic" | "informative" | "professional";

export type ScriptWarning = { code: string; detail: string };

export type Script = {
  hook: string;
  spoken: string;
  visualDirection: string;
  productAction: string;
  cta: string;
  warnings: ScriptWarning[];
};

export type ScriptVersion = {
  id: string;
  script: Script;
  version: number;
  label: string;
  approved: boolean;
  createdAt: string;
};

export type JobStatus = "queued" | "running" | "completed" | "failed" | "needs_review";

export type JobStage =
  | "queued"
  | "preparing"
  | "submitted"
  | "generating"
  | "retrieving"
  | "saving"
  | "completed"
  | "failed"
  | "needs_review";

export type Video = {
  id: string;
  jobId: string;
  projectId: string | null;
  status: JobStatus;
  url: string | null;
  posterUrl: string | null;
  durationSeconds: number;
  resolution: string;
  aspectRatio: string;
  format: string;
  createdAt: string;
  creatorId: string | null;
  productId: string | null;
  scriptVersionId: string | null;
};

export type VideoSummary = Omit<Video, "url">;

export type Project = {
  id: string;
  name: string;
  productId: string | null;
  productName: string;
  creatorId: string | null;
  creatorName: string;
  status: "draft" | "generating" | "completed" | "failed";
  generations: number;
  createdAt: string;
  updatedAt: string;
};

export type ProjectSettings = {
  objective: Objective;
  format: string;
  language: string;
  style: Style;
  creatorId: string;
};

export type Job = {
  id: string;
  status: JobStatus;
  stage: JobStage;
  progress: number | null;
  projectId: string | null;
  videoId: string | null;
  error: string | null;
  retryable: boolean;
  createdAt: string;
  updatedAt: string;
};

export type NotificationPreferences = {
  transactional: boolean;
  productNews: boolean;
  updates: boolean;
};

export type CreditPackageKind = CreditPackage["id"];

export const STUDIO_API_BASE = "/api/studio";
