import { useState } from "react";
import { animateElement, cancelAll } from "./animate-element";
import { DEFAULT_INTENSITY, TYPEWRITER } from "./constants";
import type { ActiveIntensity, MotionIntensity } from "./types";
import { useActiveIntensity } from "./use-active-intensity";
import { useApproach } from "./use-approach";

export type TypewriterProps = {
  /** A short line, such as a headline. */
  text: string;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  className?: string;
  intensity?: MotionIntensity;
};

/** The delay between two characters, so the whole line lands within its budget. */
export function typewriterStepMs(input: {
  intensity: ActiveIntensity;
  characters: number;
}): number {
  const { totalMs, charMs, maxStepMs } = TYPEWRITER[input.intensity];
  if (input.characters <= 1) return 0;
  return Math.min(maxStepMs, (totalMs - charMs) / (input.characters - 1));
}

/**
 * Types a short line in, character by character, once: at mount when it is
 * in view, otherwise as it approaches. Every character is fully visible at
 * rest, and assistive tech reads the whole line once (the per-character copy
 * is hidden from it).
 */
export function Typewriter({
  text,
  as: Tag = "span",
  className,
  intensity = DEFAULT_INTENSITY,
}: TypewriterProps) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const active = useActiveIntensity(intensity);
  const characters = Array.from(text);

  useApproach({
    element,
    enabled: active !== undefined,
    playIfVisibleAtMount: true,
    onApproach: () => {
      if (element === null || active === undefined) return undefined;
      const glyphs = Array.from(element.querySelectorAll("[data-motion-char]"));
      const stepMs = typewriterStepMs({
        intensity: active,
        characters: glyphs.length,
      });
      const animations = glyphs.map((glyph, index) =>
        animateElement({
          element: glyph,
          keyframes: [{ opacity: 0 }, { opacity: 1 }],
          options: {
            duration: TYPEWRITER[active].charMs,
            delay: index * stepMs,
            easing: "linear",
            fill: "backwards",
          },
        }),
      );
      return () => cancelAll(animations);
    },
  });

  return (
    <Tag data-motion="typewriter" ref={setElement} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {characters.map((character, index) => (
          <span key={index} data-motion-char="">
            {character}
          </span>
        ))}
      </span>
    </Tag>
  );
}
