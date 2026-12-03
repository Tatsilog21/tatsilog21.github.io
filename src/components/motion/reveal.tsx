import { useState } from "react";
import type { HTMLAttributes } from "react";
import { animateElement } from "./animate-element";
import { DEFAULT_INTENSITY, ENTER_EASING, REVEAL } from "./constants";
import type { MotionBlockTag, MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";
import { useApproach } from "./use-approach";

export type RevealProps = HTMLAttributes<HTMLElement> & {
  /** The element to render: `ul`/`ol`/`dl` to animate a list, `li` for one item. Default `div`. */
  as?: MotionBlockTag;
  intensity?: MotionIntensity;
  /** Milliseconds to wait before the enter starts. */
  delay?: number;
};

/**
 * Fades and lifts its content in as it approaches the viewport from below,
 * once. Content already in view at mount stays put, and everything is
 * visible before (and without) JavaScript.
 */
export function Reveal({
  as: Tag = "div",
  intensity = DEFAULT_INTENSITY,
  delay = 0,
  ...props
}: RevealProps) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const active = useActiveIntensity(intensity);

  useApproach({
    element,
    enabled: active !== undefined,
    playIfVisibleAtMount: false,
    onApproach: () => {
      if (element === null || active === undefined) return undefined;
      const { distancePx, durationMs } = REVEAL[active];
      const animation = animateElement({
        element,
        keyframes: [
          { opacity: 0, transform: `translateY(${distancePx}px)` },
          { opacity: 1, transform: "none" },
        ],
        options: {
          duration: durationMs,
          delay,
          easing: ENTER_EASING,
          fill: "backwards",
        },
      });
      return () => animation?.cancel();
    },
  });

  return <Tag data-motion="reveal" ref={setElement} {...props} />;
}
