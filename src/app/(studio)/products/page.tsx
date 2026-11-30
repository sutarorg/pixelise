"use client";

/**
 * Product library: search, sort and filter over the user's real products.
 * Add a product via upload, URL import or manual entry. Empty and error states
 * are real — no seeded demo products.
 */

import { useState } from "react";
import Link from "next/link";
import { useResource } from "@/lib/studio/use-resource";
import { studioClient } from "@/lib/studio/client";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import {
  StudioErrorState,
  StudioEmptyState,
  StudioSkeleton,
} from "@/components/studio/studio-states";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, FolderPlus, ArrowUpRight, ImageIcon } from "lucide-react";
import { formatPrice } from "@/config/packages";
import type { Product } from "@/lib/studio/models";

type SortKey = "recent" | "name" | "price";

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("recent");
  const [category, setCategory] = useState<string>("all");

  const products = useResource(
    () =>
      studioClient.products({
        search: search.trim() || undefined,
        sort,
        category: category === "all" ? undefined : category,
      }),
    [search, sort, category],
  );

  return (
    <div className="mx-auto w-full max-w-5xl">
      <StudioPageHeader
        title="Products"
        description="Your product catalogue. Add a product to use it in the create wizard."
        actions={
          <StudioButtonLink href="/products/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add product
          </StudioButtonLink>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Label htmlFor="product-search" className="mb-1.5 block">
            Search
          </Label>
          <Input
            id="product-search"
            type="search"
            placeholder="Search by product name"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="product-sort" className="mb-1.5 block">
            Sort
          </Label>
          <Select value={sort} onValueChange={(value) => setSort(value as SortKey)}>
            <SelectTrigger id="product-sort" className="w-full sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Most recent</SelectItem>
              <SelectItem value="name">Name (A–Z)</SelectItem>
              <SelectItem value="price">Price</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {products.status === "loading" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <StudioSkeleton className="h-36 w-full" />
          <StudioSkeleton className="h-36 w-full" />
        </div>
      ) : products.status === "error" ? (
        <StudioErrorState
          title="Can't load your products"
          message={products.error.userMessage}
          onRetry={products.reload}
        />
      ) : products.data.products.length === 0 ? (
        <StudioEmptyState
          title={search ? "No products match your search" : "No products yet"}
          description={
            search
              ? "Try a different search term or clear the filters."
              : "Add your first product to start creating ads."
          }
          icon={<FolderPlus className="h-7 w-7" aria-hidden="true" />}
          action={
            search ? (
              <StudioButtonLink
                href="/products"
                variant="secondary"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                }}
              >
                Clear filters
              </StudioButtonLink>
            ) : (
              <StudioButtonLink href="/products/new">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add product
              </StudioButtonLink>
            )
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {products.data.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <li>
      <Link
        href={`/products/${product.id}`}
        className="group flex h-full flex-col rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-4 transition-colors hover:bg-px-plum-700/70"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-px-plum-800 text-px-pink">
              {product.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.coverImage}
                  alt=""
                  className="h-11 w-11 rounded-xl object-cover"
                />
              ) : (
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {product.name}
              </p>
              <p className="truncate text-xs text-px-mist">{product.category}</p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-px-mist transition-colors group-hover:text-white" aria-hidden="true" />
        </div>
        <p className="mt-3 line-clamp-2 text-xs text-px-mist">
          {product.description || "No description yet."}
        </p>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="text-px-mist">
            {product.projectCount ?? 0} projects
          </span>
          {product.pricePaise !== null ? (
            <span className="font-medium text-white">
              {formatPrice(product.pricePaise)}
            </span>
          ) : (
            <span className="text-px-mist">No price set</span>
          )}
        </div>
      </Link>
    </li>
  );
}
