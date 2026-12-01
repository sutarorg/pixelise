"use client";

/**
 * Step 1 — Product: pick one of the user's real products, or add a new one.
 * Next is enabled only when a product is selected.
 */

import { useResource } from "@/lib/studio/use-resource";
import { studioClient } from "@/lib/studio/client";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import { Button } from "@/components/ui/button";
import {
  StudioLoading,
  StudioErrorState,
  StudioEmptyState,
} from "@/components/studio/studio-states";
import { formatPrice } from "@/config/packages";
import { Plus, ArrowRight, ImageIcon, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/studio/models";
import type { WizardDraft } from "@/lib/studio/wizard";

export function ProductStep({
  draft,
  updateDraft,
  onNext,
}: {
  draft: WizardDraft;
  updateDraft: (patch: Partial<WizardDraft>) => void;
  onNext: () => void;
}) {
  const products = useResource(() => studioClient.products(), []);
  const selected = draft.productId;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <StudioButtonLink href="/products/new" variant="secondary">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add product
        </StudioButtonLink>
      </div>

      {products.status === "loading" ? (
        <StudioLoading label="Loading your products…" lines={3} />
      ) : products.status === "error" ? (
        <StudioErrorState
          title="Can't load your products"
          message={products.error.userMessage}
          onRetry={products.reload}
        />
      ) : products.data.products.length === 0 ? (
        <StudioEmptyState
          title="No products yet"
          description="Add a product first — you'll pick it here to build your ad."
          icon={<Plus className="h-7 w-7" aria-hidden="true" />}
          action={
            <StudioButtonLink href="/products/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add a product
            </StudioButtonLink>
          }
        />
      ) : (
        <ul className="space-y-2">
          {products.data.products.map((product) => (
            <ProductOption
              key={product.id}
              product={product}
              selected={selected === product.id}
              onSelect={() => updateDraft({ productId: product.id })}
            />
          ))}
        </ul>
      )}

      <div className="flex justify-end">
        <Button onClick={onNext} disabled={!selected}>
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function ProductOption({
  product,
  selected,
  onSelect,
}: {
  product: Product;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={cn(
          "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors",
          selected
            ? "border-px-pink/60 bg-px-pink/10"
            : "border-px-plum-700/60 bg-px-plum-700/40 hover:bg-px-plum-700/70",
        )}
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-px-plum-800 text-px-pink">
          {product.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.coverImage} alt="" className="h-11 w-11 rounded-xl object-cover" />
          ) : (
            <ImageIcon className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">{product.name}</p>
          <p className="truncate text-xs text-px-mist">
            {product.category}
            {product.pricePaise !== null ? ` · ${formatPrice(product.pricePaise)}` : ""}
          </p>
        </div>
        {selected ? (
          <Check className="h-5 w-5 shrink-0 text-px-pink" aria-hidden="true" />
        ) : null}
      </button>
    </li>
  );
}
