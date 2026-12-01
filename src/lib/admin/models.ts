/**
 * Pixelise Admin — domain models.
 *
 * These mirror `docs/ADMIN_API_CONTRACT.md` exactly. The admin never invents
 * records: every type here is produced by a real API response. No passwords,
 * auth tokens, card data or provider secrets appear in any model — only the
 * fields an operator legitimately needs.
 */

export const ADMIN_API_BASE = "/api/admin";

export type Environment = "development" | "staging" | "production";

export type AdminRole = "owner" | "operator" | "support";

export type AdminSession = {
  id: string;
  email: string;
  fullName: string | null;
  role: AdminRole;
  environment: Environment;
};

/* ------------------------------------------------------------ overview */

export type AdminAlertLevel = "info" | "warning" | "danger";

export type AdminActivity = {
  id: string;
  type: string;
  actor: string;
  summary: string;
  createdAt: string;
  href?: string;
};

export type AdminAlert = {
  id: string;
  level: AdminAlertLevel;
  title: string;
  detail: string;
  createdAt: string;
  href?: string;
};

export type OverviewMetrics = {
  registeredUsers: number | null;
  purchases: number | null;
  revenuePaise: number | null;
  generatedVideos: number | null;
  generationSucceeded: number | null;
  generationFailed: number | null;
  averageGenerationSeconds: number | null;
  unresolvedJobs: number | null;
  outstandingReservations: number | null;
  xaiCostPaise: number | null;
  r2StorageBytes: number | null;
  emailFailures: number | null;
};

export type OverviewResponse = {
  metrics: OverviewMetrics;
  recentActivity: AdminActivity[];
  alerts: AdminAlert[];
};

export type GenerationTrendPoint = {
  date: string;
  succeeded: number;
  failed: number;
};

/* --------------------------------------------------------------- users */

export type UserStatus = "active" | "suspended";

export type AdminUser = {
  id: string;
  fullName: string | null;
  email: string;
  emailVerified: boolean;
  status: UserStatus;
  credits: number;
  lastActivityAt: string | null;
  createdAt: string;
};

export type SupportNote = {
  id: string;
  author: string;
  body: string;
  createdAt: string;
};

export type ProjectSummary = {
  id: string;
  name: string;
  productName: string;
  status: string;
};

export type VideoSummary = {
  id: string;
  resolution: string;
  aspectRatio: string;
  status: string;
  createdAt: string;
};

export type AdminUserDetail = AdminUser & {
  businessName: string | null;
  products: AdminProduct[];
  projects: ProjectSummary[];
  videos: VideoSummary[];
  purchases: AdminPayment[];
  ledger: CreditLedgerEntry[];
  supportNotes?: SupportNote[];
};

/* -------------------------------------------------------------- creators */

export type CreatorAssetHealth = "ready" | "portrait_pending" | "asset_missing";

export type AdminCreator = {
  id: string;
  code: string;
  name: string;
  categorySlug: string;
  category: string;
  portraitUrl: string | null;
  testedLanguages: string[];
  active: boolean;
  assetHealth: CreatorAssetHealth;
  isDefault: true;
};

export type AdminCreatorDetail = AdminCreator & {
  description: string;
  presentation: "feminine" | "masculine";
  visualDescription: string;
  setting: string;
};

export type CatalogCategoryCount = {
  slug: string;
  label: string;
  expected: number;
  actual: number;
};

export type CatalogIntegrity = {
  expected: number;
  actual: number;
  perCategory: CatalogCategoryCount[];
};

export type AdminCategory = {
  slug: string;
  label: string;
  creatorCount: number;
};

/* -------------------------------------------------------------- products */

export type ProductStatus = "approved" | "pending" | "rejected";

export type AdminProduct = {
  id: string;
  name: string;
  category: string;
  ownerId: string;
  ownerName: string | null;
  status: ProductStatus;
  moderationNote: string | null;
  assetHealth: "complete" | "missing_images" | "invalid_url";
  createdAt: string;
  updatedAt: string;
  projectCount: number | null;
};

export type AdminProductDetail = AdminProduct & {
  description: string;
  benefits: string[];
  targetAudience: string;
  offer: string;
  url: string | null;
  images: string[];
  ownerEmail: string;
};

/* -------------------------------------------------------------- examples */

export type ExamplePublicStatus = "published" | "unpublished" | "draft";

export type AdminExample = {
  id: string;
  title: string;
  category: string;
  description: string;
  posterUrl: string | null;
  srcUrl: string | null;
  durationSeconds: number | null;
  publicStatus: ExamplePublicStatus;
  rightsToPublish: boolean;
  rightsEvidence: string | null;
  altText: string;
  updatedAt: string;
};

/* ----------------------------------------------------------- generations */

export type GenerationStatus =
  | "queued"
  | "submitting"
  | "submitted"
  | "processing"
  | "downloading"
  | "storing"
  | "completed"
  | "failed"
  | "submission_unknown"
  | "needs_review";

export type CreditState = "none" | "reserved" | "captured" | "released";

export type AdminGeneration = {
  id: string;
  userId: string;
  userName: string | null;
  projectId: string | null;
  providerRequestId: string | null;
  status: GenerationStatus;
  stage: string;
  resolution: string;
  model: string;
  attemptCount: number;
  creditState: CreditState;
  durationSeconds: number | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
};

export type GenerationEvent = {
  id: string;
  at: string;
  stage: string;
  detail: string;
  status: GenerationStatus;
};

export type CreditHoldEntry = {
  at: string;
  action: "reserved" | "captured" | "released" | "adjusted";
  amount: number;
  note?: string;
};

export type StorageStatus = "pending" | "stored" | "failed";

export type AdminGenerationDetail = AdminGeneration & {
  timeline: GenerationEvent[];
  prompt: string | null;
  scriptVersionLabel: string | null;
  scriptSpoken: string | null;
  retryState: "idle" | "retrying" | "blocked";
  nextPollAt: string | null;
  storage: { status: StorageStatus; url: string | null; bytes: number | null };
  creditHistory: CreditHoldEntry[];
  errorCode: string | null;
  errorDetail: string | null;
  retryable: boolean;
};

/* --------------------------------------------------------------- payments */

export type PaymentStatus =
  | "pending"
  | "succeeded"
  | "failed"
  | "refunded"
  | "disputed";

export type RefundState = "none" | "pending" | "refunded" | "partial";
export type ChargebackState = "none" | "open" | "lost" | "won";
export type FulfillmentStatus = "pending" | "fulfilled" | "failed";

export type AdminPayment = {
  id: string;
  dodoOrderId: string | null;
  userId: string;
  userName: string | null;
  packageId: string;
  packageName: string;
  amountPaise: number;
  currency: "INR";
  status: PaymentStatus;
  webhookVerified: boolean;
  webhookEventId: string | null;
  fulfillmentStatus: FulfillmentStatus;
  refundState: RefundState;
  chargebackState: ChargebackState;
  createdAt: string;
  updatedAt: string;
};

export type AdminPaymentDetail = AdminPayment & {
  invoiceUrl: string | null;
  metadata: Record<string, string> | null;
};

/* --------------------------------------------------------------- credits */

export type CreditLedgerEntry = {
  id: string;
  type: "purchased" | "reserved" | "consumed" | "released" | "adjusted";
  amount: number;
  balanceAfter: number;
  createdAt: string;
  note?: string;
};

export type AdminWallet = {
  userId: string;
  userName: string;
  email: string;
  credits: number;
  holds: number;
  updatedAt: string;
};

export type AdminWalletDetail = AdminWallet & {
  ledger: CreditLedgerEntry[];
  holds: CreditHoldEntry[];
  discrepancy: number | null;
};

export type CreditDiscrepancy = {
  userId: string;
  expected: number;
  actual: number;
  difference: number;
};

/* --------------------------------------------------------------- packages */

export type AdminPackage = {
  id: "mini" | "creator" | "growth" | "agency";
  name: string;
  credits: number;
  pricePaise: number;
  currency: "INR";
  dodoProductId: string | null;
  dodoPriceId: string | null;
  active: boolean;
};

/* ----------------------------------------------------------- testimonials */

export type TestimonialStatus = "pending_verification" | "verified" | "rejected";

export type AdminTestimonial = {
  id: string;
  name: string;
  quote: string;
  rating: number | null;
  status: TestimonialStatus;
  consentReference: string | null;
  verifiedOn: string | null;
  reviewedBy: string | null;
  reviewNote: string | null;
};

export type BrandStrip = {
  authorized: boolean;
  names: string[];
  disclaimer: string | null;
};

/* ---------------------------------------------------------------- emails */

export type EmailStatus = "queued" | "sent" | "failed";

export type AdminEmail = {
  id: string;
  template: string;
  recipient: string;
  eventId: string | null;
  providerId: string | null;
  status: EmailStatus;
  attemptCount: number;
  error: string | null;
  createdAt: string;
  updatedAt: string;
};

/* -------------------------------------------------------------- settings */

export type SecretsConfigured = {
  supabase: boolean;
  dodo: boolean;
  xai: boolean;
  r2: boolean;
  resend: boolean;
};

export type AdminSettings = {
  siteName: string;
  supportEmail: string | null;
  publicContent: {
    testimonialsPublished: boolean;
    brandStripAuthorized: boolean;
    examplesPublished: boolean;
  };
  operational: {
    generationRetentionDays: number;
    creditHoldExpiryHours: number;
    maintenanceMode: boolean;
  };
  secretsConfigured: SecretsConfigured;
};

/* ----------------------------------------------------------------- audit */

export type AuditEntry = {
  id: string;
  actor: string;
  action: string;
  resource: string;
  resourceId: string;
  detail: string;
  ip: string;
  createdAt: string;
};
