import { useEffect, useLayoutEffect, useRef } from "react";
import { APPROACH_MARGIN_PX } from "./constants";

/** What to do when the observer first reports the element intersecting. */
export function approachDecision(input: {
  /** The element's top edge, relative to the viewport. */
  top: number;
  viewportHeight: number;
  /** The observer's first report describes the page as it was at mount. */
  isFirstReport: boolean;
  playIfVisibleAtMount: boolean;
}): "play" | "skip" {
  // Still below the fold, inside the approach margin: nobody has seen it yet.
  if (input.top >= input.viewportHeight) return "play";
  // Visible at mount: it is already at rest where the visitor is looking.
  if (input.isFirstReport) return input.playIfVisibleAtMount ? "play" : "skip";
  // Reached in one fast scroll from below plays; entering from above does not.
  return input.top >= 0 ? "play" : "skip";
}

/**
 * Calls `onApproach` once, as the element approaches the viewport from below
 * (or at mount when it is already visible and `playIfVisibleAtMount` is set).
 * Without IntersectionObserver it never fires, so the element stays static.
 * `onApproach` may return a cleanup, run on unmount.
 */
export function useApproach(input: {
  element: Element | null;
  enabled: boolean;
  playIfVisibleAtMount: boolean;
  onApproach: () => (() => void) | void;
}): void {
  const { element, enabled, playIfVisibleAtMount } = input;
  const onApproachRef = useRef(input.onApproach);
  useLayoutEffect(() => {
    onApproachRef.current = input.onApproach;
  });

  useEffect(() => {
    if (
      !enabled ||
      element === null ||
      typeof window === "undefined" ||
      !("IntersectionObserver" in window)
    )
      return undefined;
    let isFirstReport = true;
    let cleanup: (() => void) | void = undefined;
    const observer = new window.IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const wasFirst = isFirstReport;
          isFirstReport = false;
          if (!entry.isIntersecting) continue;
          observer.disconnect();
          const decision = approachDecision({
            top: entry.boundingClientRect.top,
            viewportHeight: window.innerHeight,
            isFirstReport: wasFirst,
            playIfVisibleAtMount,
          });
          if (decision === "play") cleanup = onApproachRef.current();
          return;
        }
      },
      { rootMargin: `0px 0px ${APPROACH_MARGIN_PX}px 0px` },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (typeof cleanup === "function") cleanup();
    };
  }, [element, enabled, playIfVisibleAtMount]);
}
