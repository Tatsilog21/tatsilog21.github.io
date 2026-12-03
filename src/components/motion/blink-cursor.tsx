import { cn } from "@/lib/utils";
import { BLINK_CURSOR, DEFAULT_INTENSITY } from "./constants";
import type { MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";
import "./motion.css";

export type BlinkCursorProps = {
  className?: string;
  intensity?: MotionIntensity;
};

/**
 * A blinking text caret, to sit after a Typewriter or a terminal-style line.
 * Decorative and empty (it holds no text, so it may loop); steady under
 * reduced motion or intensity "none". It takes the text colour; size it with
 * classes (`w-2`, `h-[0.9em]`).
 */
export function BlinkCursor({
  className,
  intensity = DEFAULT_INTENSITY,
}: BlinkCursorProps) {
  const active = useActiveIntensity(intensity);
  return (
    <span
      data-motion="blink-cursor"
      aria-hidden="true"
      className={cn(
        "ml-[0.08em] inline-block h-[1em] w-[0.08em] bg-current align-[-0.12em]",
        active !== undefined && "giga-blink-cursor",
        className,
      )}
      style={
        active === undefined
          ? undefined
          : { animationDuration: `${BLINK_CURSOR[active].periodMs}ms` }
      }
    />
  );
}
