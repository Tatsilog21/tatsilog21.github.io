import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { animateElement, canAnimate, cancelAll } from "./animate-element";
import { DEFAULT_INTENSITY, GLITCH, GLITCH_LAYER_OPACITY } from "./constants";
import type { ActiveIntensity, MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";
import { useApproach } from "./use-approach";
import "./motion.css";

export type GlitchTextProps = {
  text: string;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  className?: string;
  intensity?: MotionIntensity;
};

/** One burst of a ghost layer: jumps sideways and back, invisible at both ends. */
export function glitchKeyframes(input: {
  intensity: ActiveIntensity;
  /** 1 or -1, so the two layers split in opposite directions. */
  direction: number;
}): Keyframe[] {
  const offset = GLITCH[input.intensity].offsetPx * input.direction;
  const half = offset / 2;
  return [
    { opacity: 0, transform: "translate(0px, 0px)" },
    {
      opacity: GLITCH_LAYER_OPACITY,
      transform: `translate(${-offset}px, ${half}px)`,
    },
    {
      opacity: GLITCH_LAYER_OPACITY,
      transform: `translate(${offset}px, ${-half}px)`,
    },
    { opacity: GLITCH_LAYER_OPACITY, transform: `translate(${-half}px, 0px)` },
    { opacity: 0, transform: "translate(0px, 0px)" },
  ];
}

const LAYER_DIRECTIONS = [1, -1] as const;

/**
 * Text that glitches briefly: two coloured ghost copies jitter around it a
 * fixed number of times, at mount (or as it approaches) and again on hover.
 * The real text never moves or fades, and the ghosts exist only while a burst
 * runs, hidden from assistive tech. Ghost colours: `--glitch-a` and
 * `--glitch-b` (default: the primary and destructive tokens).
 */
export function GlitchText({
  text,
  as: Tag = "span",
  className,
  intensity = DEFAULT_INTENSITY,
}: GlitchTextProps) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [glitching, setGlitching] = useState(false);
  const layers = useRef<(HTMLSpanElement | null)[]>([]);
  const active = useActiveIntensity(intensity);

  const play = () => {
    if (active !== undefined && element !== null && canAnimate(element))
      setGlitching(true);
  };

  useApproach({
    element,
    enabled: active !== undefined,
    playIfVisibleAtMount: true,
    onApproach: () => {
      play();
      return undefined;
    },
  });

  // Layout effect: the ghosts start invisible in the same frame they mount.
  useLayoutEffect(() => {
    if (!glitching || active === undefined) return undefined;
    const { burstMs, iterations } = GLITCH[active];
    let live = true;
    const animations = LAYER_DIRECTIONS.map((direction, index) => {
      const layer = layers.current[index];
      return layer
        ? animateElement({
            element: layer,
            keyframes: glitchKeyframes({ intensity: active, direction }),
            options: { duration: burstMs, iterations, easing: "linear" },
          })
        : undefined;
    });
    Promise.all(animations.map((animation) => animation?.finished)).then(
      () => {
        if (live) setGlitching(false);
      },
      // Cancelled: unmounted or replaced, nothing left to tidy.
      () => undefined,
    );
    return () => {
      live = false;
      cancelAll(animations);
    };
  }, [glitching, active]);

  return (
    <Tag
      data-motion="glitch-text"
      ref={setElement}
      className={cn("relative", Tag === "span" && "inline-block", className)}
      onPointerEnter={play}
    >
      {text}
      {glitching && active !== undefined
        ? LAYER_DIRECTIONS.map((direction, index) => (
            <span
              key={direction}
              ref={(node) => {
                layers.current[index] = node;
              }}
              aria-hidden="true"
              className={cn(
                "giga-glitch-layer",
                index === 0 ? "giga-glitch-layer-a" : "giga-glitch-layer-b",
              )}
            >
              {text}
            </span>
          ))
        : null}
    </Tag>
  );
}
