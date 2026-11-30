"use client";

/**
 * Small async-resource hook for Studio pages. Centralises loading / error /
 * data states so every list and detail page shows the same honest lifecycle:
 * loading skeleton, real data, or a truthful error — never fabricated content.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { StudioError } from "./client";

export type ResourceState<T> =
  | { status: "loading" }
  | { status: "error"; error: StudioError }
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
              cause instanceof StudioError
                ? cause
                : new StudioError({ code: "server_error", message: "Something went wrong." }),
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
