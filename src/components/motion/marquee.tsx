import { useState } from "react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { DEFAULT_INTENSITY, MARQUEE } from "./constants";
import type { MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";
import { useApproach } from "./use-approach";
import "./motion.css";

export type MarqueeProps = ComponentProps<"div"> & {
  intensity?: MotionIntensity;
  /** Scroll left to right instead of right to left. */
  reverse?: boolean;
};

/**
 * A strip that scrolls sideways in a loop (logos, short phrases). The content
 * is rendered twice for a seamless loop; the copy is hidden from assistive
 * tech and cannot take focus. It pauses on hover and while anything inside
 * has focus. Under reduced motion or intensity "none" it is one static row
 * that wraps. Set the space between items with `[--marquee-gap:3rem]` on it.
 *
 * At rest the strip starts at its first item, flush with its left edge: the
 * loop waits until the strip approaches the viewport (or runs at once when it
 * is on the first screen), so a visitor never arrives mid-word, and a
 * centring class on the strip cannot shift its start (motion.css).
 */
export function Marquee({
  intensity = DEFAULT_INTENSITY,
  reverse = false,
  className,
  children,
  ...props
}: MarqueeProps) {
  const active = useActiveIntensity(intensity);
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const [running, setRunning] = useState(false);

  useApproach({
    element,
    enabled: active !== undefined,
    playIfVisibleAtMount: true,
    onApproach: () => {
      setRunning(true);
    },
  });

  if (active === undefined) {
    return (
      <div
        data-motion="marquee"
        className={cn("giga-marquee-static", className)}
        {...props}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      data-motion="marquee"
      ref={setElement}
      className={cn("giga-marquee", className)}
      {...props}
    >
      <div
        className="giga-marquee-track"
        data-direction={reverse ? "reverse" : "forward"}
        data-state={running ? "running" : "rest"}
        style={{ animationDuration: `${MARQUEE[active].loopSeconds}s` }}
      >
        <div className="giga-marquee-copy">{children}</div>
        <div className="giga-marquee-copy" aria-hidden="true" inert>
          {children}
        </div>
      </div>
    </div>
  );
}
