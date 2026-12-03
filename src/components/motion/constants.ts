import type { ActiveIntensity, ByIntensity, MotionIntensity } from "./types";

// Every tunable of the motion kit. Change a feel here, not in a component.

// -- Shared --

export const DEFAULT_INTENSITY: MotionIntensity = "subtle";
/** The look a decorative component keeps when its motion is off. */
export const DEFAULT_STATIC_INTENSITY: ActiveIntensity = "subtle";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** How far below the fold an element starts its enter, so it plays just before it is seen. */
export const APPROACH_MARGIN_PX = 96;
/** A soft ease-out: quick start, long settle. */
export const ENTER_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

// -- Reveal --

export const REVEAL: ByIntensity<{ distancePx: number; durationMs: number }> = {
  subtle: { distancePx: 16, durationMs: 520 },
  expressive: { distancePx: 40, durationMs: 760 },
};

// -- Stagger --

export const STAGGER: ByIntensity<{
  distancePx: number;
  durationMs: number;
  stepMs: number;
  /** The last child never waits longer than this, however many there are. */
  maxDelayMs: number;
}> = {
  subtle: { distancePx: 12, durationMs: 480, stepMs: 70, maxDelayMs: 420 },
  expressive: { distancePx: 32, durationMs: 680, stepMs: 110, maxDelayMs: 660 },
};

// -- Marquee --

export const MARQUEE: ByIntensity<{ loopSeconds: number }> = {
  subtle: { loopSeconds: 40 },
  expressive: { loopSeconds: 22 },
};

// -- Typewriter --

export const TYPEWRITER: ByIntensity<{
  /** The whole line has appeared by then, however long it is. */
  totalMs: number;
  charMs: number;
  maxStepMs: number;
}> = {
  subtle: { totalMs: 900, charMs: 180, maxStepMs: 45 },
  expressive: { totalMs: 1200, charMs: 60, maxStepMs: 70 },
};

// -- CountUp --

export const COUNT_UP: ByIntensity<{ durationMs: number }> = {
  subtle: { durationMs: 1200 },
  expressive: { durationMs: 1800 },
};
/** Fixed so a prerendered number matches the hydrated one; pass `locale` to change it. */
export const COUNT_UP_DEFAULT_LOCALE = "en-US";

// -- HoverLift --

/**
 * Tailwind classes, written out whole so the class scanner sees them. The
 * lift is a transform transition on hover and on focus-within; the
 * `motion-reduce:` variants switch it off before any script runs.
 */
export const HOVER_LIFT_CLASSES: ByIntensity<string> = {
  subtle:
    "transition-[transform] duration-200 ease-out hover:[transform:translateY(-4px)] focus-within:[transform:translateY(-4px)] motion-reduce:transition-none motion-reduce:hover:[transform:none] motion-reduce:focus-within:[transform:none]",
  expressive:
    "transition-[transform] duration-[260ms] ease-out hover:[transform:translateY(-8px)_scale(1.02)] focus-within:[transform:translateY(-8px)_scale(1.02)] motion-reduce:transition-none motion-reduce:hover:[transform:none] motion-reduce:focus-within:[transform:none]",
};

// -- Parallax --

export const PARALLAX: ByIntensity<{
  /** Pixels of offset per pixel the element sits away from the viewport's centre. */
  rate: number;
  maxOffsetPx: number;
}> = {
  subtle: { rate: 0.08, maxOffsetPx: 24 },
  expressive: { rate: 0.16, maxOffsetPx: 56 },
};

// -- Scanlines --

export const SCANLINES: ByIntensity<{
  periodPx: number;
  /** How much of the foreground colour each line carries. */
  strengthPercent: number;
  drift: boolean;
}> = {
  subtle: { periodPx: 4, strengthPercent: 6, drift: false },
  expressive: { periodPx: 3, strengthPercent: 10, drift: true },
};
/** How long the drift takes to travel one line. */
export const SCANLINES_DRIFT_MS = 1000;

// -- GlitchText --

export const GLITCH: ByIntensity<{
  offsetPx: number;
  /** Bounded on purpose: a glitch that never stops is noise. */
  iterations: number;
  burstMs: number;
}> = {
  subtle: { offsetPx: 2, iterations: 2, burstMs: 320 },
  expressive: { offsetPx: 5, iterations: 4, burstMs: 360 },
};
export const GLITCH_LAYER_OPACITY = 0.8;

// -- BlinkCursor --

export const BLINK_CURSOR: ByIntensity<{ periodMs: number }> = {
  subtle: { periodMs: 1100 },
  expressive: { periodMs: 800 },
};

// -- GradientDrift --

export const GRADIENT_DRIFT: ByIntensity<{
  loopMs: number;
  /** How far a blob wanders, as a share of its own size. */
  travelPercent: number;
}> = {
  subtle: { loopMs: 32_000, travelPercent: 8 },
  expressive: { loopMs: 22_000, travelPercent: 18 },
};
export const GRADIENT_DRIFT_DEFAULT_COLORS: readonly string[] = [
  "var(--primary)",
  "var(--accent)",
  "var(--secondary)",
];
export const GRADIENT_DRIFT_BLUR_PX = 72;
/** How much of each colour a blob shows; the rest is transparent. */
export const GRADIENT_DRIFT_BLOB_ALPHA_PERCENT = 55;
/** A blob swells to this at the far end of its loop. */
export const GRADIENT_DRIFT_SCALE = 1.12;
/**
 * Where each blob sits and which way it wanders; colours beyond this list
 * reuse it from the start.
 */
export const GRADIENT_DRIFT_BLOBS = [
  { top: "-15%", left: "-10%", size: "55%", heading: { x: 1, y: 0.6 } },
  { top: "35%", left: "50%", size: "50%", heading: { x: -0.8, y: -1 } },
  { top: "60%", left: "5%", size: "40%", heading: { x: 0.6, y: -0.8 } },
] as const;
