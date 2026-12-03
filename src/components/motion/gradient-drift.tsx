import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { animateElement, cancelAll } from "./animate-element";
import {
  DEFAULT_INTENSITY,
  GRADIENT_DRIFT,
  GRADIENT_DRIFT_BLOB_ALPHA_PERCENT,
  GRADIENT_DRIFT_BLOBS,
  GRADIENT_DRIFT_BLUR_PX,
  GRADIENT_DRIFT_DEFAULT_COLORS,
  GRADIENT_DRIFT_SCALE,
} from "./constants";
import type { ActiveIntensity, MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";

export type GradientDriftProps = {
  /** CSS colours for the blobs; theme tokens by default. */
  colors?: readonly string[];
  className?: string;
  intensity?: MotionIntensity;
};

function blobAt(index: number) {
  return (
    GRADIENT_DRIFT_BLOBS[index % GRADIENT_DRIFT_BLOBS.length] ??
    GRADIENT_DRIFT_BLOBS[0]
  );
}

/** One slow loop of a blob: out along its own heading, a little larger, and back. */
export function driftKeyframes(input: {
  intensity: ActiveIntensity;
  index: number;
}): Keyframe[] {
  const { travelPercent } = GRADIENT_DRIFT[input.intensity];
  const { heading } = blobAt(input.index);
  const x = heading.x * travelPercent;
  const y = heading.y * travelPercent;
  return [
    { transform: "translate(0%, 0%) scale(1)" },
    { transform: `translate(${x}%, ${y}%) scale(${GRADIENT_DRIFT_SCALE})` },
    { transform: "translate(0%, 0%) scale(1)" },
  ];
}

/**
 * Soft blurred colour blobs drifting slowly behind content: a background for
 * glass panels and heroes. Put it first inside a parent with
 * `relative isolate` (and usually `overflow-hidden`). Decorative: hidden
 * from assistive tech and the pointer, and holds no text, so it may loop.
 * Still under reduced motion or intensity "none".
 */
export function GradientDrift({
  colors = GRADIENT_DRIFT_DEFAULT_COLORS,
  className,
  intensity = DEFAULT_INTENSITY,
}: GradientDriftProps) {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const active = useActiveIntensity(intensity);
  const blobCount = colors.length;

  useEffect(() => {
    if (element === null || active === undefined) return undefined;
    const { loopMs } = GRADIENT_DRIFT[active];
    const blobs = Array.from(element.querySelectorAll("[data-motion-blob]"));
    const animations = blobs.map((blob, index) =>
      animateElement({
        element: blob,
        keyframes: driftKeyframes({ intensity: active, index }),
        options: {
          duration: loopMs,
          // Spread over the loop so the blobs never move in step.
          delay: -(loopMs * index) / Math.max(1, blobs.length),
          iterations: Number.POSITIVE_INFINITY,
          easing: "ease-in-out",
        },
      }),
    );
    return () => cancelAll(animations);
  }, [element, active, blobCount]);

  return (
    <div
      data-motion="gradient-drift"
      aria-hidden="true"
      ref={setElement}
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        className,
      )}
    >
      {colors.map((color, index) => {
        const blob = blobAt(index);
        return (
          <span
            key={index}
            data-motion-blob=""
            className="absolute aspect-square rounded-full"
            style={{
              top: blob.top,
              left: blob.left,
              width: blob.size,
              background: `color-mix(in oklab, ${color} ${GRADIENT_DRIFT_BLOB_ALPHA_PERCENT}%, transparent)`,
              filter: `blur(${GRADIENT_DRIFT_BLUR_PX}px)`,
            }}
          />
        );
      })}
    </div>
  );
}
