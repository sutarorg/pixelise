"use client";

/**
 * Small async-resource hook for admin pages. Centralises loading / error /
 * data states so every list and detail page shows the same honest lifecycle:
 * loading skeleton, real data, or a truthful error — never fabricated content
 * or invented metrics.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AdminError } from "./client";

export type ResourceState<T> =
  | { status: "loading" }
  | { status: "error"; error: AdminError }
  | { status: "success"; data: T };

export function useResource<T>(
  loader: () => Promise<T>,
  deps: readonly unknown[],
) {
  const [state, setState] = useState<ResourceState<T>>({ status: "loading" });
  const [tick, setTick] = useState(0);
  // Keep the latest loader without accessing the ref during render.
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  }, [loader]);

  const reload = useCallback(() => setTick((prev) => prev + 1), []);

  useEffect(() => {
    let active = true;
    setState({ status: "loading" });
    void (async () => {
      try {
        const data = await loaderRef.current();
        if (active) setState({ status: "success", data });
      } catch (cause) {
        if (active) {
          setState({
            status: "error",
            error:
              cause instanceof AdminError
                ? cause
                : new AdminError({ code: "server_error", message: "Something went wrong." }),
          });
        }
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { ...state, reload };
}
