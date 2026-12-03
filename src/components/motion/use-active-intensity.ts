import type { ActiveIntensity, MotionIntensity } from "./types";
import { usePrefersReducedMotion } from "./use-reduced-motion";

/**
 * The intensity a component should animate at, or undefined when it must stay
 * static: the author chose "none", or the visitor asked for reduced motion.
 */
export function useActiveIntensity(
  intensity: MotionIntensity,
): ActiveIntensity | undefined {
  const reduced = usePrefersReducedMotion();
  return intensity === "none" || reduced ? undefined : intensity;
}
