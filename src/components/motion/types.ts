/**
 * How much a motion component moves. "none" renders the static version, which
 * is also what a visitor who asks for reduced motion always gets.
 */
export type MotionIntensity = "none" | "subtle" | "expressive";

/** An intensity that actually animates. */
export type ActiveIntensity = Exclude<MotionIntensity, "none">;

/** One value per animating intensity, so "none" never needs a row. */
export type ByIntensity<Value> = Readonly<Record<ActiveIntensity, Value>>;

/**
 * The element a block-level motion wrapper renders as. A wrapper sits between
 * a list and its items, so it must be able to be the list (`ul`, `ol`, `dl`)
 * or the item (`li`) itself: an extra `div` there breaks the list.
 */
export type MotionBlockTag =
  | "div"
  | "section"
  | "article"
  | "figure"
  | "ul"
  | "ol"
  | "li"
  | "dl";
