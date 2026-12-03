import { useSyncExternalStore } from "react";
import { REDUCED_MOTION_QUERY } from "./constants";

function mediaQuery(): MediaQueryList | undefined {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function")
    return undefined;
  return window.matchMedia(REDUCED_MOTION_QUERY);
}

function subscribe(onChange: () => void): () => void {
  const query = mediaQuery();
  if (!query || typeof query.addEventListener !== "function") return () => {};
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function prefersReducedMotion(): boolean {
  return mediaQuery()?.matches ?? false;
}

// The server cannot know; every component is static until an effect runs anyway.
function serverSnapshot(): boolean {
  return false;
}

/** Whether the visitor asked for reduced motion. Follows the setting live. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, serverSnapshot);
}
