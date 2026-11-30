"use client";

/**
 * Product detail: full product information, edit, and delete (with
 * confirmation). Loading, error, and 403/404 states are real — a product the
 * user can't access renders a not-found/permission state, never a fabricated
 * record.
 */

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useResource } from "@/lib/studio/use-resource";
import { studioClient, StudioError } from "@/lib/studio/client";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import {
  StudioErrorState,
  StudioSkeleton,
} from "@/components/studio/studio-states";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { formatPrice } from "@/config/packages";
import type { Product } from "@/lib/studio/models";
import {
  ArrowLeft,
  Trash2,
  ImageIcon,
  ExternalLink,
  Loader2,
} from "lucide-react";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();

  const product = useResource(() => studioClient.product(id), [id]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await studioClient.deleteProduct(id);
      router.push("/products");
    } catch (cause) {
      setDeleting(false);
      setDeleteError(
        cause instanceof StudioError ? cause.userMessage : "Couldn't delete the product.",
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <StudioPageHeader
        title="Product"
        actions={
          <>
            <StudioButtonLink href="/products" variant="ghost">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </StudioButtonLink>
            <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete
            </Button>
          </>
        }
      />

      {product.status === "loading" ? (
        <StudioSkeleton className="h-48 w-full" />
      ) : product.status === "error" ? (
        <StudioErrorState
          title={
            product.error.code === "not_found" || product.error.code === "forbidden"
              ? "Product not available"
              : "Can't load this product"
          }
          message={product.error.userMessage}
          onRetry={product.reload}
          action={
            <StudioButtonLink href="/products" variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to products
            </StudioButtonLink>
          }
        />
      ) : (
        <ProductDetail product={product.data} />
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this product?</DialogTitle>
            <DialogDescription>
              This will permanently remove the product from your catalogue. This
              can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          {deleteError ? (
            <p role="alert" className="text-sm text-destructive">
              {deleteError}
            </p>
          ) : null}
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Deleting…
                </>
              ) : (
                "Delete product"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProductDetail({ product }: { product: Product }) {
  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40">
        {product.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.coverImage}
            alt=""
            className="h-52 w-full object-cover"
          />
        ) : (
          <div className="flex h-52 w-full items-center justify-center bg-px-plum-800">
            <ImageIcon className="h-8 w-8 text-px-mist" aria-hidden="true" />
          </div>
        )}
        <div className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-xl font-semibold text-white">
                {product.name}
              </h1>
              <p className="mt-0.5 text-sm text-px-mist">{product.category}</p>
            </div>
            {product.url ? (
              <a
                href={product.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-px-pink underline-offset-4 hover:underline"
              >
                View source
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            ) : null}
          </div>
          {product.description ? (
            <p className="mt-3 text-sm text-px-mist">{product.description}</p>
          ) : null}
        </div>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2">
        <Field label="Price">
          {product.pricePaise !== null ? (
            <span className="text-white">{formatPrice(product.pricePaise)}</span>
          ) : (
            <span className="text-px-mist">Not set</span>
          )}
        </Field>
        <Field label="Target audience">
          {product.targetAudience ? (
            <span className="text-white">{product.targetAudience}</span>
          ) : (
            <span className="text-px-mist">Not set</span>
          )}
        </Field>
        <Field label="Offer">
          {product.offer ? (
            <span className="text-white">{product.offer}</span>
          ) : (
            <span className="text-px-mist">Not set</span>
          )}
        </Field>
        <Field label="Projects">
          <span className="text-white">{product.projectCount ?? 0}</span>
        </Field>
      </dl>

      {product.benefits.length > 0 ? (
        <div>
          <h2 className="mb-2 text-sm font-semibold text-white">Benefits</h2>
          <ul className="space-y-1.5">
            {product.benefits.map((benefit, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-sm text-px-mist"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-px-pink" aria-hidden="true" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-px-plum-700/60 bg-px-plum-700/40 p-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-px-mist">
        {label}
      </dt>
      <dd className="mt-1 text-sm">{children}</dd>
    </div>
  );
}
