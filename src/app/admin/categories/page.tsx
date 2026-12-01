"use client";

/**
 * Admin categories. The 10 creator categories with their database-computed
 * creator counts. Read-only overview of the catalog structure.
 */

import { Library } from "lucide-react";
import { adminClient } from "@/lib/admin/client";
import { useResource } from "@/lib/admin/use-resource";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminLoading, AdminErrorState } from "@/components/admin/admin-states";
import Link from "next/link";

export default function AdminCategoriesPage() {
  const state = useResource(() => adminClient.categories(), []);

  return (
    <div className="mx-auto w-full max-w-4xl">
      <AdminPageHeader
        title="Categories"
        description="The 10 creator categories. Counts are computed from the database."
      />

      {state.status === "loading" ? (
        <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
          <AdminLoading label="Loading categories…" lines={4} />
        </div>
      ) : state.status === "error" ? (
        <AdminErrorState
          title="Can’t load categories"
          message={state.error.userMessage}
          onRetry={state.reload}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {state.data.categories.map((category) => (
            <Link
              key={category.slug}
              href={`/admin/creators`}
              className="flex items-center justify-between rounded-xl border border-px-plum-700/10 bg-white p-4 transition-colors hover:bg-px-plum-700/5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-px-plum-700/10 text-px-magenta">
                  <Library className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium text-px-ink">{category.label}</p>
                  <p className="text-xs text-px-mist">{category.slug}</p>
                </div>
              </div>
              <span className="rounded-full border border-px-plum-700/15 bg-px-plum-700/5 px-3 py-1 text-sm font-semibold tabular-nums text-px-ink">
                {category.creatorCount}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
