"use client";

/**
 * List-query state for admin list pages. Centralises search, status filter,
 * sort, order and pagination so every list page drives the same server-side
 * query shape. The query object is the dependency for `useResource`, so any
 * change refetches from the server.
 */

import { useCallback, useMemo, useState } from "react";
import { useResource } from "./use-resource";
import type { ListQuery } from "./client";

export const DEFAULT_PAGE_SIZE = 10;

export function useAdminList<T>(
  fetcher: (query: ListQuery) => Promise<{
    items: T[];
    total: number;
    page: number;
    pageSize: number;
  }>,
  options?: {
    initialStatus?: string;
    initialSort?: string;
    initialOrder?: "asc" | "desc";
    pageSize?: number;
    initialSearch?: string;
  },
) {
  const [search, setSearch] = useState(options?.initialSearch ?? "");
  // `statusFilter` keeps the filter value separate from the resource `status`
  // (loading | error | success) so they never collide.
  const [statusFilter, setStatusFilter] = useState(options?.initialStatus ?? "");
  const [sort, setSort] = useState(options?.initialSort ?? "");
  const [order, setOrder] = useState<"asc" | "desc">(
    options?.initialOrder ?? "desc",
  );
  const [page, setPage] = useState(1);
  const pageSize = options?.pageSize ?? DEFAULT_PAGE_SIZE;

  const query = useMemo<ListQuery>(
    () => ({
      search: search || undefined,
      status: statusFilter || undefined,
      sort: sort || undefined,
      order,
      page,
      pageSize,
    }),
    [search, statusFilter, sort, order, page, pageSize],
  );

  const resource = useResource(() => fetcher(query), [query]);

  const onSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const onStatus = useCallback((value: string) => {
    setStatusFilter(value);
    setPage(1);
  }, []);

  const onSort = useCallback((field: string) => {
    setSort((current) => {
      if (current === field) {
        setOrder((o) => (o === "asc" ? "desc" : "asc"));
      } else {
        setOrder("asc");
        setPage(1);
      }
      return field;
    });
  }, []);

  return {
    ...resource,
    search,
    onSearch,
    statusFilter,
    onStatus,
    sort,
    order,
    onSort,
    page,
    setPage,
    pageSize,
  };
}
