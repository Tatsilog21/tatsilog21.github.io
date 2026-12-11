/*
  The booth's facts, in one place. Every page imports what it shows from here —
  a preset and what it does, the mode names, the saved-session counts, the
  studio's address and email — and no page types one of them itself.
*/
import type { FrameStyleId, PresetId } from "@/lib/booth";

/** One aesthetic preset the booth applies to the frames. */
export type Preset = {
  id: PresetId;
  /** The name as the pages show it. Unique. */
  name: string;
  /** The three-letter code printed in a frame's margin. */
  code: string;
  /** One sentence on what the look does. */
  description: string;
  /** The CSS filter chain that realises it, shared by the swatch and the export. */
  filter: string;
  /** True for the cool blue looks, which are this studio's own. */
  house: boolean;
};

export const presets: readonly Preset[] = [
  {
    id: "natural",
    name: "Natural",
    code: "NAT",
    description: "No filter at all. Just you, as the camera sees it.",
    filter: "none",
    house: false,
  },
  {
    id: "bluehour",
    name: "Blue Hour",
    code: "BLU",
    description: "Cool shadows, warm highlights. The look the booth is named for.",
    filter: "saturate(1.05) hue-rotate(-6deg) brightness(1.04) contrast(1.05)",
    house: true,
  },
  {
    id: "cyanotype",
    name: "Cyanotype",
    code: "CYA",
    description: "Prussian blue and paper white, like a photographic print from 1842.",
    filter: "grayscale(1) sepia(1) hue-rotate(175deg) saturate(2.2) brightness(0.98) contrast(1.1)",
    house: true,
  },
  {
    id: "glacier",
    name: "Glacier",
    code: "GLA",
    description: "Pale and airy, with blues pushed high and the noise pulled down.",
    filter: "saturate(0.82) hue-rotate(8deg) brightness(1.09) contrast(0.92)",
    house: true,
  },
  {
    id: "noir",
    name: "Noir",
    code: "NOR",
    description: "Hard black and white, deep blacks, no detail lost in the middle.",
    filter: "grayscale(1) contrast(1.25) brightness(0.98)",
    house: false,
  },
  {
    id: "polaroid",
    name: "Instant",
    code: "INS",
    description: "A little warm and a little soft, the way a peel-apart print went.",
    filter: "sepia(0.35) saturate(1.2) contrast(0.9) brightness(1.06)",
    house: false,
  },
  {
    id: "highkey",
    name: "High Key",
    code: "HIK",
    description: "Lifted and clean: the look for a bright room and two smiling faces.",
    filter: "brightness(1.14) contrast(0.9) saturate(1.02)",
    house: false,
  },
  {
    id: "vintage",
    name: "Vintage",
    code: "VIN",
    description: "Brown-toned and a little worn, like a print from a family album.",
    filter: "sepia(0.55) contrast(1.1) brightness(0.96) saturate(1.1)",
    house: false,
  },
  {
    id: "sunset",
    name: "Golden Hour",
    code: "SUN",
    description: "Warm amber light, as if the sun were just behind the photographer.",
    filter: "sepia(0.25) saturate(1.45) hue-rotate(-14deg) brightness(1.05) contrast(1.05)",
    house: false,
  },
  {
    id: "rose",
    name: "Rosé",
    code: "ROS",
    description: "Soft pink skin tones and a glow, bright and a bit sweet.",
    filter: "sepia(0.2) saturate(1.35) hue-rotate(-24deg) brightness(1.08) contrast(0.95)",
    house: false,
  },
  {
    id: "fresh",
    name: "Fresh",
    code: "FRS",
    description: "Clean, green-leaning and bright. Good for daytime and plants.",
    filter: "saturate(1.2) hue-rotate(12deg) brightness(1.07) contrast(0.96)",
    house: false,
  },
  {
    id: "vhs",
    name: "Retro VHS",
    code: "VHS",
    description: "Punchy colour and hard contrast, like a tape you found in a drawer.",
    filter: "saturate(1.7) contrast(1.2) hue-rotate(-8deg) brightness(0.96)",
    house: false,
  },
  {
    id: "pop",
    name: "Pop",
    code: "POP",
    description: "Colour turned all the way up. Loud, glossy and fun.",
    filter: "saturate(2) contrast(1.15) brightness(1.04)",
    house: false,
  },
  {
    id: "fade",
    name: "Matte Fade",
    code: "FAD",
    description: "Lifted blacks and muted colour, the soft look of a faded print.",
    filter: "saturate(0.6) contrast(0.85) brightness(1.1) sepia(0.15)",
    house: false,
  },
  {
    id: "dream",
    name: "Dreamy",
    code: "DRM",
    description: "Hazy, bright and slightly pink, with the edges softened.",
    filter: "saturate(1.25) brightness(1.12) contrast(0.88) hue-rotate(-10deg) blur(0.5px)",
    house: false,
  },
];

/** How the strip's border pattern is drawn. */
export type BorderPattern =
  | "none"
  | "film"
  | "dots"
  | "hearts"
  | "stars"
  | "grid"
  | "checker"
  | "sparkle"
  | "waves"
  | "confetti";

/** The shelf a border sits on in the editor's gallery. */
export type BorderGroup = "Classic" | "Pastel" | "Pattern" | "Glow";

/** One border: the colour a strip is printed on and what is printed on it. */
export type FrameStyle = {
  id: FrameStyleId;
  name: string;
  group: BorderGroup;
  /** The strip's colour; with `bg2` it fades top to bottom. */
  bg: string;
  bg2?: string;
  /** The ink for the title, date and frame numbers. */
  ink: string;
  /** The thin line round each photo. */
  line: string;
  /** The line's thickness in picture pixels (2 if unset). */
  lineWidth?: number;
  pattern: BorderPattern;
  patternColor: string;
  /** Rounded photo corners, in picture pixels. */
  radius?: number;
  /** A mat round each photo, and extra room under it for a caption (polaroid style). */
  matte?: number;
  matteBottom?: number;
  matteColor?: string;
  /** A soft shadow under each photo (or its mat). */
  shadow?: boolean;
  /** A glowing outline round each photo. */
  glow?: string;
};

export const frameStyles: readonly FrameStyle[] = [
  { id: "classic", name: "Navy", group: "Classic", bg: "#070d1f", ink: "#a3b1cf", line: "#24345a", pattern: "none", patternColor: "#ffffff", radius: 14 },
  { id: "paper", name: "White", group: "Classic", bg: "#ffffff", ink: "#566485", line: "#c9d5e8", pattern: "none", patternColor: "#ffffff", radius: 14 },
  { id: "polaroid", name: "Polaroid", group: "Classic", bg: "#e4e9f4", bg2: "#cdd6ea", ink: "#5b6685", line: "#e3e6ee", pattern: "none", patternColor: "#ffffff", radius: 4, matte: 16, matteBottom: 34, matteColor: "#fdfdfb", shadow: true },
  { id: "noir", name: "Noir", group: "Classic", bg: "#050505", ink: "#d9b45a", line: "#d9b45a", lineWidth: 3, pattern: "none", patternColor: "#ffffff", radius: 6 },
  { id: "editorial", name: "Editorial", group: "Classic", bg: "#ffffff", ink: "#0b0b0b", line: "#0b0b0b", lineWidth: 6, pattern: "none", patternColor: "#ffffff", radius: 0 },
  { id: "film", name: "Film", group: "Classic", bg: "#111111", ink: "#f2c94c", line: "#3a3a3a", pattern: "film", patternColor: "#f2f2f2" },
  { id: "cream", name: "Cream", group: "Pastel", bg: "#f4ead6", ink: "#7a6240", line: "#d9c9a6", pattern: "none", patternColor: "#ffffff", radius: 16 },
  { id: "blush", name: "Blush", group: "Pastel", bg: "#ffd6e3", ink: "#9b3a5a", line: "#f2a9c2", pattern: "none", patternColor: "#ffffff", radius: 16 },
  { id: "cherry", name: "Cherry", group: "Pastel", bg: "#ffe0ec", bg2: "#fff1f6", ink: "#b0456b", line: "#ffffff", pattern: "sparkle", patternColor: "#ffffffd9", radius: 16, matte: 6, matteColor: "#ffffff", shadow: true },
  { id: "sky", name: "Sky", group: "Pastel", bg: "#cfe3ff", ink: "#1f3f8a", line: "#9cc0f5", pattern: "none", patternColor: "#ffffff", radius: 16 },
  { id: "mint", name: "Mint", group: "Pastel", bg: "#d3f1e2", ink: "#1d6a4b", line: "#9bd8bb", pattern: "none", patternColor: "#ffffff", radius: 16 },
  { id: "lemon", name: "Lemon", group: "Pastel", bg: "#fff1a8", ink: "#7a5d00", line: "#ecd460", pattern: "none", patternColor: "#ffffff", radius: 16 },
  { id: "lilac", name: "Lilac", group: "Pastel", bg: "#e4dbff", ink: "#5a3fa0", line: "#c3b0f2", pattern: "none", patternColor: "#ffffff", radius: 16 },
  { id: "sunset", name: "Sunset", group: "Pastel", bg: "#ff8a8a", bg2: "#ffd37a", ink: "#6b2437", line: "#ffffffaa", pattern: "none", patternColor: "#ffffff", radius: 16 },
  { id: "ocean", name: "Ocean", group: "Pastel", bg: "#4facfe", bg2: "#8ff0ff", ink: "#0b2a5b", line: "#ffffffaa", pattern: "none", patternColor: "#ffffff", radius: 16 },
  { id: "dots", name: "Polka", group: "Pattern", bg: "#fff0f5", ink: "#b0456b", line: "#f6c1d3", pattern: "dots", patternColor: "#ffc2d6", radius: 12 },
  { id: "hearts", name: "Hearts", group: "Pattern", bg: "#ff7aa8", ink: "#ffffff", line: "#ffc0d6", pattern: "hearts", patternColor: "#ffffff66", radius: 12 },
  { id: "stars", name: "Stars", group: "Pattern", bg: "#0b1533", ink: "#ffe27a", line: "#2c3f75", pattern: "stars", patternColor: "#ffe27a66", radius: 12 },
  { id: "y2k", name: "Y2K", group: "Pattern", bg: "#e9e4ff", bg2: "#cfe0ff", ink: "#4b3fa0", line: "#ffffff", pattern: "sparkle", patternColor: "#ffffffe6", radius: 18, matte: 8, matteColor: "#ffffff", shadow: true },
  { id: "retro", name: "Retro", group: "Pattern", bg: "#fff3d1", ink: "#1b2a6b", line: "#1b2a6b", lineWidth: 3, pattern: "checker", patternColor: "#f0dca0", radius: 4 },
  { id: "confetti", name: "Confetti", group: "Pattern", bg: "#fff8ee", ink: "#7a3b5a", line: "#ffd9e6", pattern: "confetti", patternColor: "#ff6b9a", radius: 14 },
  { id: "waves", name: "Waves", group: "Pattern", bg: "#d7ecff", bg2: "#b4d9ff", ink: "#1f4f9a", line: "#ffffff", pattern: "waves", patternColor: "#ffffffd9", radius: 16 },
  { id: "notebook", name: "Notebook", group: "Pattern", bg: "#f4f7ff", ink: "#2a3f8f", line: "#2a3f8f", pattern: "grid", patternColor: "#a9bdf066", radius: 0 },
  { id: "neon", name: "Neon", group: "Glow", bg: "#060a20", bg2: "#150b3d", ink: "#8fe9ff", line: "#4cc9ff", pattern: "grid", patternColor: "#3a55ff40", radius: 14, glow: "#4cc9ff" },
  { id: "aurora", name: "Aurora", group: "Glow", bg: "#2f6bff", bg2: "#8a5bff", ink: "#ffffff", line: "#ffffff99", pattern: "sparkle", patternColor: "#ffffff55", radius: 18, glow: "#c4d2ff" },
  { id: "galaxy", name: "Galaxy", group: "Glow", bg: "#050a1f", bg2: "#1a2a6e", ink: "#c9d7ff", line: "#6f96ff", pattern: "sparkle", patternColor: "#ffffff88", radius: 14, glow: "#6f96ff" },
];

/** The pose prompts the booth counts down with. */
export const poses: readonly string[] = [
  "Close in",
  "Forehead to forehead",
  "Look at each other",
  "Break, then grin at the lens",
  "Make your silliest face",
  "Back to back, look over your shoulder",
  "Blow a kiss",
  "Big laugh",
];

/** The strip sizes a visitor can choose between. */
export const stripSizes: readonly number[] = [2, 4, 6, 8];
/** The size a strip has until the visitor picks another. */
export const framesPerStrip = 4;
/** How long the booth counts down before each frame, in seconds. */
export const countdownSeconds = 3;

/** The other sessions this browser already holds, offered in pair mode. */
export const pairCandidates: readonly {
  id: string;
  name: string;
  frames: number;
}[] = [];

export const business = {
  name: "Blue Hour",
  /** The line under the wordmark and the title of the home page. */
  tagline: "A photo booth for one or two",
  email: "test@gmail.com",
  phone: "+44 20 7946 0388",
  address: "Test,adress,",
  /** Where the booth is. */
  studioHours: [
    { days: "Thursday to Friday", hours: "17:00 – 22:00" },
    { days: "Saturday", hours: "12:00 – 22:00" },
    { days: "Sunday", hours: "12:00 – 18:00" },
  ],
  /** What the booth itself asks of a visitor, printed on the booth pages. */
  boothNotes: [
    { days: "A strip", hours: `2, 4, 6 or 8 photos, about ${countdownSeconds} s each` },
    { days: "Nothing uploaded", hours: "Sessions stay in this browser" },
  ],
  /** The two modes the booth runs in. */
  modes: [
    {
      id: "solo" as const,
      name: "Solo",
      summary: "One person, one strip.",
    },
    {
      id: "pair" as const,
      name: "Pair",
      summary: "Two people, anywhere: pair with a partner and take every frame together.",
    },
  ],
  /** The sample session the gallery opens with until the visitor saves one. */
  sampleSession: {
    label: "Sample strip",
    taken: "Taken on this device",
  },
};

export type Business = typeof business;

/** A figure a page states, with its label. Used by the gallery's stat band. */
export type Detail = { label: string; value: string };
