import { useEffect, useState } from "react";
import type { ComponentProps } from "react";
import { DEFAULT_INTENSITY, PARALLAX } from "./constants";
import type { ActiveIntensity, MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";

export type ParallaxProps = Omit<ComponentProps<"div">, "ref"> & {
  intensity?: MotionIntensity;
};

/**
 * The vertical offset for an element whose centre sits `distance` pixels below
 * the viewport's centre (negative: above). Clamped to a small maximum.
 */
export function parallaxOffset(input: {
  intensity: ActiveIntensity;
  distance: number;
}): number {
  const { rate, maxOffsetPx } = PARALLAX[input.intensity];
  const offset = -input.distance * rate;
  return Math.max(-maxOffsetPx, Math.min(maxOffsetPx, offset));
}

/**
 * Drifts decorative content (a picture, a shape) a few pixels against the
 * scroll, for depth. Untouched until the first scroll, and off under reduced
 * motion or intensity "none". Never wrap text a visitor has to read in it.
 */
export function Parallax({
  intensity = DEFAULT_INTENSITY,
  ...props
}: ParallaxProps) {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const active = useActiveIntensity(intensity);

  useEffect(() => {
    if (
      element === null ||
      active === undefined ||
      typeof window === "undefined" ||
      typeof window.requestAnimationFrame !== "function"
    )
      return undefined;
    let frame: number | undefined;
    const update = () => {
      frame = undefined;
      const rect = element.getBoundingClientRect();
      const distance = rect.top + rect.height / 2 - window.innerHeight / 2;
      const offset = parallaxOffset({ intensity: active, distance });
      element.style.transform = `translateY(${offset}px)`;
    };
    const onScroll = () => {
      frame ??= window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      element.style.transform = "";
    };
  }, [element, active]);

  return <div data-motion="parallax" ref={setElement} {...props} />;
}
