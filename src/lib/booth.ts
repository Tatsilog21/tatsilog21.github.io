/* The booth's shared vocabulary: look, frame and session shapes, which both the
   live session pages and the saved-session pages read. No JSX here. */

export type PresetId =
  | "natural"
  | "bluehour"
  | "cyanotype"
  | "glacier"
  | "noir"
  | "polaroid"
  | "highkey"
  | "vintage"
  | "sunset"
  | "rose"
  | "fresh"
  | "vhs"
  | "pop"
  | "fade"
  | "dream";

/** The strip's border: its colour, its pattern and the ink its labels are printed in. */
export type FrameStyleId =
  | "classic"
  | "paper"
  | "cream"
  | "blush"
  | "sky"
  | "mint"
  | "lemon"
  | "lilac"
  | "sunset"
  | "ocean"
  | "film"
  | "dots"
  | "hearts"
  | "stars"
  | "polaroid"
  | "noir"
  | "editorial"
  | "cherry"
  | "y2k"
  | "retro"
  | "confetti"
  | "waves"
  | "notebook"
  | "neon"
  | "aurora"
  | "galaxy";

export type TextFontId = "bold" | "serif" | "mono" | "hand";

/** An emoji or a line of text laid over one frame, placed and sized relative to it. */
export type Sticker = {
  id: string;
  kind: "emoji" | "text";
  value: string;
  /** Centre of the sticker, 0 to 1 across and down the frame. */
  x: number;
  y: number;
  /** Font size as a fraction of the frame's width. */
  size: number;
  /** Degrees. */
  rotate: number;
  /** Text only. */
  color?: string;
  font?: TextFontId;
};

export type Frame = {
  id: string;
  /** The preset the frame was taken with; it can differ frame to frame. */
  presetId: PresetId;
  /** Null when the frame came from the sample strip, not this camera. */
  src: string | null;
  /** The adjustment the visitor made in the editor, -1 to 1. */
  brightness?: number;
  contrast?: number;
  caption?: string;
  /** Emoji and text the visitor added in the editor. */
  stickers?: Sticker[];
  /** A landscape (8:5) frame, from the pair booth's horizontal layout. Absent means the usual 4:5 portrait. */
  wide?: boolean;
};

export type SessionMode = "solo" | "pair";

export type Session = {
  id: string;
  /** "Ada & Ben", "Ada", or the sample's own label. */
  title: string;
  mode: SessionMode;
  takenAt: number;
  frames: Frame[];
  /** How many frames were opened in the editor. */
  edited: number;
  /** The border the strip is drawn on. Older sessions have none: they get the classic navy. */
  styleId?: FrameStyleId;
  /** Print the title and date under the strip. On unless it is false. */
  footer?: boolean;
  /** Marks the strip the gallery shows before the visitor has saved one. */
  sample?: boolean;
};

/** A short, readable session id used in the editor's URL. */
export function sessionId(): string {
  const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

/** "18 Mar 2026, 19:42" — a date as the timeline prints it. */
export function formatTaken(takenAt: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(takenAt));
}
