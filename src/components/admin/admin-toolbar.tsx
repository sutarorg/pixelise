"use client";

/**
 * Toolbar for admin list pages: a search input (de-bounced by the caller via
 * the query state) plus optional filter controls and right-aligned actions.
 * Filters sit at the top of every table, not in a separate settings menu.
 */

import type { ReactNode } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

export function AdminToolbar({
  search,
  onSearch,
  searchPlaceholder = "Search…",
  filters,
  actions,
}: {
  search: string;
  onSearch: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-px-mist" aria-hidden="true" />
        <Input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="pl-8 pr-8"
        />
        {search ? (
          <button
            type="button"
            onClick={() => onSearch("")}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-px-mist hover:text-px-ink"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {filters ? (
        <div className="flex flex-wrap items-center gap-2">{filters}</div>
      ) : null}
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

/** A compact labelled select filter wrapper. */
export function AdminFilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex items-center gap-1.5 text-xs font-medium text-px-mist">
      <span className="hidden sm:inline">{label}:</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 rounded-lg border border-px-plum-700/15 bg-white px-2.5 text-sm text-px-ink outline-none focus-visible:border-px-magenta focus-visible:ring-2 focus-visible:ring-px-magenta/20"
      >
        {children}
      </select>
    </label>
  );
}
