import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { animateElement } from "./animate-element";
import {
  DEFAULT_INTENSITY,
  DEFAULT_STATIC_INTENSITY,
  SCANLINES,
  SCANLINES_DRIFT_MS,
} from "./constants";
import type { ActiveIntensity, MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";

export type ScanlinesProps = {
  className?: string;
  intensity?: MotionIntensity;
};

/** Thin horizontal lines in the foreground colour, repeating every `periodPx`. */
export function scanlinesBackground(input: {
  intensity: ActiveIntensity;
}): string {
  const { periodPx, strengthPercent } = SCANLINES[input.intensity];
  const line = `color-mix(in oklab, var(--foreground) ${strengthPercent}%, transparent)`;
  return `repeating-linear-gradient(to bottom, ${line} 0 1px, transparent 1px ${periodPx}px)`;
}

/**
 * A CRT-style overlay of thin lines over its positioned parent (give the
 * parent `relative`). Decorative: hidden from assistive tech and from the
 * pointer. "expressive" lets the lines crawl slowly downwards (a loop, which
 * is fine: the overlay holds no text). "none" and reduced motion keep the
 * lines and drop the crawl.
 */
export function Scanlines({
  className,
  intensity = DEFAULT_INTENSITY,
}: ScanlinesProps) {
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  const active = useActiveIntensity(intensity);
  // The lines keep the author's look under reduced motion; only the crawl stops.
  const lines = intensity === "none" ? DEFAULT_STATIC_INTENSITY : intensity;
  const drift = active !== undefined && SCANLINES[active].drift;
  const { periodPx } = SCANLINES[lines];

  useEffect(() => {
    if (layer === null || !drift) return undefined;
    const animation = animateElement({
      element: layer,
      keyframes: [
        { transform: "translateY(0)" },
        { transform: `translateY(${periodPx}px)` },
      ],
      options: {
        duration: SCANLINES_DRIFT_MS,
        iterations: Number.POSITIVE_INFINITY,
        easing: "linear",
      },
    });
    return () => animation?.cancel();
  }, [layer, drift, periodPx]);

  return (
    <div
      data-motion="scanlines"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
    >
      <div
        ref={setLayer}
        className="absolute inset-x-0 bottom-0"
        style={{
          top: `-${periodPx}px`,
          backgroundImage: scanlinesBackground({ intensity: lines }),
        }}
      />
    </div>
  );
}
