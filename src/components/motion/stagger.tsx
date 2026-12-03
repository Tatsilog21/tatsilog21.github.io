import { useState } from "react";
import type { HTMLAttributes } from "react";
import { animateElement, cancelAll } from "./animate-element";
import { DEFAULT_INTENSITY, ENTER_EASING, STAGGER } from "./constants";
import type { MotionBlockTag, MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";
import { useApproach } from "./use-approach";

export type StaggerProps = HTMLAttributes<HTMLElement> & {
  /** The element to render: `ul`/`ol`/`dl` to animate a list, `li` for one item. Default `div`. */
  as?: MotionBlockTag;
  intensity?: MotionIntensity;
};

/**
 * Like Reveal, but each direct child enters a little after the one before it
 * (the last never waits longer than a capped delay). Put the grid or flex
 * classes on Stagger itself so its children are the items.
 */
export function Stagger({
  as: Tag = "div",
  intensity = DEFAULT_INTENSITY,
  ...props
}: StaggerProps) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const active = useActiveIntensity(intensity);

  useApproach({
    element,
    enabled: active !== undefined,
    playIfVisibleAtMount: false,
    onApproach: () => {
      if (element === null || active === undefined) return undefined;
      const { distancePx, durationMs, stepMs, maxDelayMs } = STAGGER[active];
      const animations = Array.from(element.children).map((child, index) =>
        animateElement({
          element: child,
          keyframes: [
            { opacity: 0, transform: `translateY(${distancePx}px)` },
            { opacity: 1, transform: "none" },
          ],
          options: {
            duration: durationMs,
            delay: Math.min(index * stepMs, maxDelayMs),
            easing: ENTER_EASING,
            fill: "backwards",
          },
        }),
      );
      return () => cancelAll(animations);
    },
  });

  return <Tag data-motion="stagger" ref={setElement} {...props} />;
}
