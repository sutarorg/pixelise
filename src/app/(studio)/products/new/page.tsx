"use client";

/**
 * Add a product. Three real input methods, all converging on a create call:
 * - Manual: fill every field.
 * - Import from URL: the backend fetches a reviewable draft (values may be
 *   null — the user fills what's missing; nothing is invented).
 * - Upload images: choose image files; their R2 keys are attached.
 *
 * No fake product is created; the product is only saved when the server
 * confirms it, and validation errors come back inline.
 */

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { studioClient, StudioError } from "@/lib/studio/client";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ArrowLeft, Loader2, Upload, Link2, Type, Plus, X, ImageIcon, AlertCircle } from "lucide-react";
import type { ProductDraft } from "@/lib/studio/models";

type Method = "manual" | "import" | "upload";

const METHODS: { id: Method; label: string; icon: typeof Type; description: string }[] = [
  { id: "manual", label: "Manual", icon: Type, description: "Enter product details yourself." },
  { id: "import", label: "Import from URL", icon: Link2, description: "Fetch details from a product page URL." },
  { id: "upload", label: "Upload images", icon: Upload, description: "Add product images first." },
];

const EMPTY_DRAFT: ProductDraft = {
  name: "",
  category: "",
  description: "",
  pricePaise: null,
  currency: "INR",
  benefits: [],
  targetAudience: "",
  offer: "",
  url: null,
  images: [],
};

export default function NewProductPage() {
  const router = useRouter();
  const [method, setMethod] = useState<Method>("manual");
  const [draft, setDraft] = useState<ProductDraft>(EMPTY_DRAFT);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});
    try {
      const product = await studioClient.createProduct(draft);
      router.push(`/products/${product.id}`);
    } catch (cause) {
      setSubmitting(false);
      if (cause instanceof StudioError) {
        setFieldErrors(cause.fieldErrors);
        setSubmitError(cause.userMessage);
      } else {
        setSubmitError("Couldn't save the product. Try again.");
      }
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <StudioPageHeader
        title="Add a product"
        description="Add a product to use it in the create wizard."
        actions={
          <StudioButtonLink href="/products" variant="ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Cancel
          </StudioButtonLink>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div role="radiogroup" aria-label="Product input method" className="grid gap-2 sm:grid-cols-3">
          {METHODS.map((m) => {
            const Icon = m.icon;
            const selected = method === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setMethod(m.id)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors",
                  selected
                    ? "border-px-pink/60 bg-px-pink/10"
                    : "border-px-plum-700/60 bg-px-plum-700/40 hover:bg-px-plum-700/70",
                )}
              >
                <Icon className={cn("h-4 w-4", selected ? "text-px-pink" : "text-px-mist")} aria-hidden="true" />
                <span className="text-sm font-medium text-white">{m.label}</span>
                <span className="text-xs text-px-mist">{m.description}</span>
              </button>
            );
          })}
        </div>

        {method === "import" ? (
          <ImportPanel
            draft={draft}
            setDraft={setDraft}
            setFieldErrors={setFieldErrors}
          />
        ) : null}

        {method === "upload" ? (
          <UploadPanel
            draft={draft}
            setDraft={setDraft}
            setFieldErrors={setFieldErrors}
          />
        ) : null}

        <div className="space-y-4 rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
          <h2 className="font-display text-sm font-semibold text-white">
            Product details
          </h2>
          <Field label="Product name" id="product-name" error={fieldErrors.name} required>
            <Input
              id="product-name"
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              aria-invalid={Boolean(fieldErrors.name)}
              placeholder="e.g. Organic Cold-Pressed Coconut Oil"
            />
          </Field>
          <Field label="Category" id="product-category" error={fieldErrors.category} required>
            <Input
              id="product-category"
              value={draft.category}
              onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
              aria-invalid={Boolean(fieldErrors.category)}
              placeholder="e.g. Beauty & personal care"
            />
          </Field>
          <Field label="Description" id="product-description" error={fieldErrors.description}>
            <Textarea
              id="product-description"
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              aria-invalid={Boolean(fieldErrors.description)}
              placeholder="What is this product and what makes it stand out?"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price (₹)" id="product-price" error={fieldErrors.pricePaise}>
              <Input
                id="product-price"
                type="number"
                min={0}
                value={draft.pricePaise ?? ""}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    pricePaise: e.target.value === "" ? null : Math.round(Number(e.target.value) * 100),
                  }))
                }
                aria-invalid={Boolean(fieldErrors.pricePaise)}
                placeholder="Optional"
              />
            </Field>
            <Field label="Offer" id="product-offer" error={fieldErrors.offer}>
              <Input
                id="product-offer"
                value={draft.offer}
                onChange={(e) => setDraft((d) => ({ ...d, offer: e.target.value }))}
                aria-invalid={Boolean(fieldErrors.offer)}
                placeholder="e.g. 20% off this week"
              />
            </Field>
          </div>
          <Field label="Target audience" id="product-audience" error={fieldErrors.targetAudience}>
            <Input
              id="product-audience"
              value={draft.targetAudience}
              onChange={(e) => setDraft((d) => ({ ...d, targetAudience: e.target.value }))}
              aria-invalid={Boolean(fieldErrors.targetAudience)}
              placeholder="Optional"
            />
          </Field>
          <BenefitsField
            benefits={draft.benefits}
            error={fieldErrors.benefits}
            onChange={(benefits) => setDraft((d) => ({ ...d, benefits }))}
          />
        </div>

        {submitError ? (
          <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {submitError}
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-2">
          <StudioButtonLink href="/products" variant="secondary">
            Cancel
          </StudioButtonLink>
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Saving…
              </>
            ) : (
              "Save product"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ import */

function ImportPanel({
  draft,
  setDraft,
  setFieldErrors,
}: {
  draft: ProductDraft;
  setDraft: (draft: ProductDraft | ((prev: ProductDraft) => ProductDraft)) => void;
  setFieldErrors: (errors: Record<string, string>) => void;
}) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imported, setImported] = useState(false);

  async function handleImport(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});
    try {
      const { draft: imported } = await studioClient.importProduct(url);
      setDraft({
        name: imported.name ?? "",
        category: imported.category ?? "",
        description: imported.description ?? "",
        pricePaise: imported.pricePaise,
        currency: "INR",
        benefits: imported.benefits,
        targetAudience: imported.targetAudience ?? "",
        offer: imported.offer ?? "",
        url: imported.url,
        images: imported.images,
      });
      setImported(true);
    } catch (cause) {
      setLoading(false);
      setError(
        cause instanceof StudioError ? cause.userMessage : "Couldn't import from this URL.",
      );
    }
  }

  return (
    <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
      <h2 className="font-display text-sm font-semibold text-white">
        Import from a URL
      </h2>
      <p className="mt-1 text-xs text-px-mist">
        We&apos;ll fetch the product details for your review. Fields we couldn&apos;t
        find will be left blank for you to fill in.
      </p>
      <form onSubmit={handleImport} className="mt-4 flex gap-2">
        <Input
          id="import-url"
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/product"
          aria-invalid={Boolean(error)}
        />
        <Button type="submit" disabled={loading}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            "Import"
          )}
        </Button>
      </form>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {imported ? (
        <p className="mt-2 text-sm text-emerald-400">
          Imported. Review the details below and fill in anything missing.
        </p>
      ) : null}
      {draft.url ? (
        <p className="mt-2 truncate text-xs text-px-mist">
          Source: {draft.url}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------- upload */

function UploadPanel({
  draft,
  setDraft,
  setFieldErrors,
}: {
  draft: ProductDraft;
  setDraft: (draft: ProductDraft | ((prev: ProductDraft) => ProductDraft)) => void;
  setFieldErrors: (errors: Record<string, string>) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    setFieldErrors({});
    try {
      const metas = Array.from(files).map((file) => ({
        name: file.name,
        type: file.type,
        size: file.size,
      }));
      const { images } = await studioClient.uploadProductImages(metas);
      setDraft((d) => ({ ...d, images: [...d.images, ...images] }));
    } catch (cause) {
      setUploading(false);
      setError(
        cause instanceof StudioError ? cause.userMessage : "Couldn't upload the images.",
      );
    }
  }

  return (
    <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
      <h2 className="font-display text-sm font-semibold text-white">
        Upload product images
      </h2>
      <p className="mt-1 text-xs text-px-mist">
        Add the product&apos;s lead image. Images are uploaded to secure storage.
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(e) => {
          void handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="secondary"
        className="mt-4"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Upload className="h-4 w-4" aria-hidden="true" />
        )}
        {uploading ? "Uploading…" : "Choose images"}
      </Button>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {draft.images.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {draft.images.map((key, index) => (
            <li
              key={`${key}-${index}`}
              className="flex items-center gap-2 rounded-lg border border-px-plum-700/60 bg-px-plum-800/60 px-3 py-2"
            >
              <ImageIcon className="h-4 w-4 text-px-pink" aria-hidden="true" />
              <span className="truncate text-xs text-px-mist">
                {key.slice(0, 48)}
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft((d) => ({ ...d, images: d.images.filter((_, i) => i !== index) }))
                }
                className="ml-auto rounded-md p-1 text-px-mist hover:bg-px-plum-700 hover:text-white"
                aria-label={`Remove image ${index + 1}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------- fields */

function Field({
  label,
  id,
  error,
  required,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block">
        {label}
        {required ? <span className="text-px-pink"> *</span> : null}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1 text-xs text-destructive">
          <AlertCircle className="h-3 w-3" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

function BenefitsField({
  benefits,
  error,
  onChange,
}: {
  benefits: string[];
  error?: string;
  onChange: (benefits: string[]) => void;
}) {
  const [value, setValue] = useState("");
  return (
    <div>
      <Label htmlFor="product-benefits" className="mb-1.5 block">
        Benefits
      </Label>
      <div className="flex gap-2">
        <Input
          id="product-benefits"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              const trimmed = value.trim();
              if (trimmed) onChange([...benefits, trimmed]);
              setValue("");
            }
          }}
          placeholder="Add a benefit and press Enter"
        />
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            const trimmed = value.trim();
            if (trimmed) onChange([...benefits, trimmed]);
            setValue("");
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
      {benefits.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {benefits.map((benefit, index) => (
            <li
              key={index}
              className="inline-flex items-center gap-1 rounded-full border border-px-plum-700/60 bg-px-plum-800/60 px-3 py-1 text-xs text-white"
            >
              {benefit}
              <button
                type="button"
                onClick={() => onChange(benefits.filter((_, i) => i !== index))}
                className="rounded-full hover:text-destructive"
                aria-label={`Remove benefit ${benefit}`}
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? (
        <p className="mt-1.5 text-xs text-destructive">{error}</p>
      ) : null}
    </div>
  );
}
