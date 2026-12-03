import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { DEFAULT_INTENSITY, HOVER_LIFT_CLASSES } from "./constants";
import type { MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";

export type HoverLiftProps = ComponentProps<"div"> & {
  intensity?: MotionIntensity;
};

/**
 * Lifts its content a little on hover and while anything inside has focus
 * (cards, tiles). A CSS transform transition only; nothing moves at rest.
 */
export function HoverLift({
  intensity = DEFAULT_INTENSITY,
  className,
  ...props
}: HoverLiftProps) {
  const active = useActiveIntensity(intensity);
  return (
    <div
      data-motion="hover-lift"
      className={cn(
        active === undefined ? undefined : HOVER_LIFT_CLASSES[active],
        className,
      )}
      {...props}
    />
  );
}
