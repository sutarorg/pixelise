"use client";

import { useState } from "react";

/**
 * Admin creator catalog. Exactly 50 default avatars (10 categories × 5).
 * Shows stable creator code, name, portrait, category, tested languages, active
 * state and asset health. Search + category filter. The catalog integrity
 * status (expected vs actual, per-category counts) is **computed from the
 * database** via `/creators/catalog-integrity` — never hardcoded.
 *
 * Custom/private creators (if later supported) are stored separately from the
 * protected default 50; the admin never renumbers avatars or creates a 51st.
 */

import { UserCircle } from "lucide-react";
import { adminClient } from "@/lib/admin/client";
import { useResource } from "@/lib/admin/use-resource";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminToolbar, AdminFilterSelect } from "@/components/admin/admin-toolbar";
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableTh,
  AdminTableCell,
} from "@/components/admin/admin-table";
import {
  AdminLoading,
  AdminErrorState,
  AdminEmptyState,
  StatusPill,
} from "@/components/admin/admin-states";
import { CatalogIntegrityBar } from "@/components/admin/admin-catalog-integrity";

export default function AdminCreatorsPage() {
  const integrity = useResource(() => adminClient.catalogIntegrity(), []);
  const categories = useResource(() => adminClient.categories(), []);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  // Refetch when search/category change (client-side filter of the loaded set
  // is not used — the backend applies search/filter server-side).
  const filtered = useResource(
    () =>
      adminClient.creators({
        search: search || undefined,
        category: category || undefined,
        pageSize: 100,
      }).then((r) => r),
    [search, category],
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <AdminPageHeader
        title="Creators"
        description="The 50 default AI creator avatars across 10 categories. Edit metadata and manage asset health."
      />

      <CatalogIntegrityBar state={integrity} />

      <AdminToolbar
        search={search}
        onSearch={setSearch}
        searchPlaceholder="Search by name or code…"
        filters={
          categories.status === "success" ? (
            <AdminFilterSelect
              label="Category"
              value={category}
              onChange={setCategory}
            >
              <option value="">All categories</option>
              {categories.data.categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label} ({c.creatorCount})
                </option>
              ))}
            </AdminFilterSelect>
          ) : null
        }
      />

      <CreatorsTable state={filtered} />
    </div>
  );
}

function CreatorsTable({
  state,
}: {
  state: ReturnType<
    typeof useResource<
      Awaited<ReturnType<typeof adminClient.creators>>
    >
  >;
}) {
  if (state.status === "loading") {
    return (
      <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
        <AdminLoading label="Loading creators…" lines={8} />
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <AdminErrorState
        title="Can’t load creators"
        message={state.error.userMessage}
        onRetry={state.reload}
      />
    );
  }
  if (state.data.creators.length === 0) {
    return (
      <AdminEmptyState
        title="No creators found"
        description="No creators match the current search and filters."
        icon={<UserCircle className="h-6 w-6" aria-hidden="true" />}
      />
    );
  }

  return (
    <AdminTable ariaLabel="Creators">
      <AdminTableHead>
        <AdminTableTh>Code</AdminTableTh>
        <AdminTableTh>Creator</AdminTableTh>
        <AdminTableTh>Category</AdminTableTh>
        <AdminTableTh>Languages</AdminTableTh>
        <AdminTableTh>Asset health</AdminTableTh>
        <AdminTableTh>Status</AdminTableTh>
      </AdminTableHead>
      <AdminTableBody>
        {state.data.creators.map((creator) => (
          <AdminTableRow key={creator.id} href={`/admin/creators/${creator.id}`}>
            <AdminTableCell>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-px-plum-700/10 font-mono text-xs font-semibold text-px-ink">
                {creator.code}
              </span>
            </AdminTableCell>
            <AdminTableCell>
              <div className="flex items-center gap-3">
                <CreatorPortrait creator={creator} />
                <div className="min-w-0">
                  <p className="truncate font-medium text-px-ink">{creator.name}</p>
                  <p className="truncate text-[11px] text-px-mist">{creator.id}</p>
                </div>
              </div>
            </AdminTableCell>
            <AdminTableCell className="text-px-mist">{creator.category}</AdminTableCell>
            <AdminTableCell>
              {creator.testedLanguages.length > 0 ? (
                <span className="text-xs text-px-ink">
                  {creator.testedLanguages.join(", ")}
                </span>
              ) : (
                <span className="text-xs text-px-mist">Not tested</span>
              )}
            </AdminTableCell>
            <AdminTableCell>
              <StatusPill status={creator.assetHealth} />
            </AdminTableCell>
            <AdminTableCell>
              <StatusPill status={creator.active ? "active" : "draft"} />
            </AdminTableCell>
          </AdminTableRow>
        ))}
      </AdminTableBody>
    </AdminTable>
  );
}

export function CreatorPortrait({
  creator,
}: {
  creator: { portraitUrl: string | null; name: string };
}) {
  if (creator.portraitUrl) {
    // Signed R2 URL — admin-only view.
    return (
      <span
        className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-px-plum-700/10"
        role="img"
        aria-label={`${creator.name} portrait`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- signed R2 URL, admin console */}
        <img
          src={creator.portraitUrl}
          alt=""
          className="h-full w-full object-cover"
        />
      </span>
    );
  }
  return (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-px-plum-700/10 text-xs font-semibold text-px-mist"
      aria-label="Portrait pending"
    >
      {creator.name.slice(0, 1)}
    </span>
  );
}
