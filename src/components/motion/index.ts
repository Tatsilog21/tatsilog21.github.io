// The motion kit. Place these components instead of writing animation code:
// each respects reduced motion, is fully visible at rest, and moves only
// transform and opacity.
export { BlinkCursor } from "./blink-cursor";
export type { BlinkCursorProps } from "./blink-cursor";
export { CountUp } from "./count-up";
export type { CountUpProps } from "./count-up";
export { GlitchText } from "./glitch-text";
export type { GlitchTextProps } from "./glitch-text";
export { GradientDrift } from "./gradient-drift";
export type { GradientDriftProps } from "./gradient-drift";
export { HoverLift } from "./hover-lift";
export type { HoverLiftProps } from "./hover-lift";
export { Marquee } from "./marquee";
export type { MarqueeProps } from "./marquee";
export { Parallax } from "./parallax";
export type { ParallaxProps } from "./parallax";
export { Reveal } from "./reveal";
export type { RevealProps } from "./reveal";
export { Scanlines } from "./scanlines";
export type { ScanlinesProps } from "./scanlines";
export { Stagger } from "./stagger";
export type { StaggerProps } from "./stagger";
export { Typewriter } from "./typewriter";
export type { TypewriterProps } from "./typewriter";
export type { MotionBlockTag, MotionIntensity } from "./types";
export { usePrefersReducedMotion } from "./use-reduced-motion";
