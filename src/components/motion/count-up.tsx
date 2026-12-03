import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  COUNT_UP,
  COUNT_UP_DEFAULT_LOCALE,
  DEFAULT_INTENSITY,
} from "./constants";
import type { MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";
import { useApproach } from "./use-approach";

export type CountUpProps = {
  /** The number shown at rest, and the one the count lands on. */
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** A BCP 47 locale for grouping and the decimal mark. */
  locale?: string;
  /** Thousands separators. `false` for a number that is a label, such as a year. */
  grouping?: boolean;
  className?: string;
  intensity?: MotionIntensity;
};

/** The value with a fixed number of decimals, grouped for the locale. */
export function formatCount(input: {
  value: number;
  decimals: number;
  locale: string;
  grouping?: boolean;
}): string {
  return new Intl.NumberFormat(input.locale, {
    useGrouping: input.grouping ?? true,
    minimumFractionDigits: input.decimals,
    maximumFractionDigits: input.decimals,
  }).format(input.value);
}

/** Fast at first, settling onto the final value. */
function easeOutCubic(progress: number): number {
  return 1 - (1 - progress) ** 3;
}

/**
 * A number that counts up from 0 as it approaches the viewport. The first
 * render (and a page without JavaScript, or under reduced motion) shows the
 * final value. Only the text changes; `tabular-nums` keeps its width steady,
 * and assistive tech always reads the final value.
 */
export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  locale = COUNT_UP_DEFAULT_LOCALE,
  grouping = true,
  className,
  intensity = DEFAULT_INTENSITY,
}: CountUpProps) {
  const [element, setElement] = useState<HTMLSpanElement | null>(null);
  // 1 is at rest: the final value. The count runs it from 0 to 1.
  const [progress, setProgress] = useState(1);
  const active = useActiveIntensity(intensity);
  const final = `${prefix}${formatCount({ value, decimals, locale, grouping })}${suffix}`;

  useApproach({
    element,
    enabled: active !== undefined,
    playIfVisibleAtMount: false,
    onApproach: () => {
      if (
        active === undefined ||
        typeof window.requestAnimationFrame !== "function"
      )
        return undefined;
      const { durationMs } = COUNT_UP[active];
      let frame = 0;
      let startedAt: number | undefined;
      const tick = (now: number) => {
        startedAt ??= now;
        const elapsed = Math.min(1, (now - startedAt) / durationMs);
        setProgress(elapsed);
        if (elapsed < 1) frame = window.requestAnimationFrame(tick);
      };
      setProgress(0);
      frame = window.requestAnimationFrame(tick);
      return () => {
        window.cancelAnimationFrame(frame);
        setProgress(1);
      };
    },
  });

  // A count that is not running always shows the real value.
  const display =
    active === undefined || progress >= 1
      ? final
      : `${prefix}${formatCount({ value: value * easeOutCubic(progress), decimals, locale, grouping })}${suffix}`;

  return (
    <span
      data-motion="count-up"
      ref={setElement}
      className={cn("tabular-nums", className)}
    >
      <span className="sr-only">{final}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
