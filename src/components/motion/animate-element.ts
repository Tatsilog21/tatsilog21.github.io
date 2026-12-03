/** Whether this browser can run Web Animations on an element. */
export function canAnimate(element: Element): boolean {
  return typeof element.animate === "function";
}

/**
 * Starts a Web Animation, or does nothing where the API is missing (the
 * element then simply stays as it is: visible and in place).
 */
export function animateElement(input: {
  element: Element;
  keyframes: Keyframe[];
  options: KeyframeAnimationOptions;
}): Animation | undefined {
  if (!canAnimate(input.element)) return undefined;
  return input.element.animate(input.keyframes, input.options);
}

/** Cancels every animation in the list; safe on an already finished one. */
export function cancelAll(
  animations: readonly (Animation | undefined)[],
): void {
  for (const animation of animations) animation?.cancel();
}
