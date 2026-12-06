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
export type BorderPattern = "none" | "film" | "dots" | "hearts" | "stars";

/** One border: the colour a strip is printed on and what is printed on it. */
export type FrameStyle = {
  id: FrameStyleId;
  name: string;
  /** The strip's colour; with `bg2` it fades top to bottom. */
  bg: string;
  bg2?: string;
  /** The ink for the title, date and frame numbers. */
  ink: string;
  /** The thin line round each photo. */
  line: string;
  pattern: BorderPattern;
  patternColor: string;
};

export const frameStyles: readonly FrameStyle[] = [
  { id: "classic", name: "Navy", bg: "#070d1f", ink: "#a3b1cf", line: "#24345a", pattern: "none", patternColor: "#ffffff" },
  { id: "paper", name: "White", bg: "#ffffff", ink: "#566485", line: "#c9d5e8", pattern: "none", patternColor: "#ffffff" },
  { id: "cream", name: "Cream", bg: "#f4ead6", ink: "#7a6240", line: "#d9c9a6", pattern: "none", patternColor: "#ffffff" },
  { id: "blush", name: "Blush", bg: "#ffd6e3", ink: "#9b3a5a", line: "#f2a9c2", pattern: "none", patternColor: "#ffffff" },
  { id: "sky", name: "Sky", bg: "#cfe3ff", ink: "#1f3f8a", line: "#9cc0f5", pattern: "none", patternColor: "#ffffff" },
  { id: "mint", name: "Mint", bg: "#d3f1e2", ink: "#1d6a4b", line: "#9bd8bb", pattern: "none", patternColor: "#ffffff" },
  { id: "lemon", name: "Lemon", bg: "#fff1a8", ink: "#7a5d00", line: "#ecd460", pattern: "none", patternColor: "#ffffff" },
  { id: "lilac", name: "Lilac", bg: "#e4dbff", ink: "#5a3fa0", line: "#c3b0f2", pattern: "none", patternColor: "#ffffff" },
  { id: "sunset", name: "Sunset", bg: "#ff8a8a", bg2: "#ffd37a", ink: "#6b2437", line: "#ffffffaa", pattern: "none", patternColor: "#ffffff" },
  { id: "ocean", name: "Ocean", bg: "#4facfe", bg2: "#8ff0ff", ink: "#0b2a5b", line: "#ffffffaa", pattern: "none", patternColor: "#ffffff" },
  { id: "film", name: "Film", bg: "#111111", ink: "#f2c94c", line: "#3a3a3a", pattern: "film", patternColor: "#f2f2f2" },
  { id: "dots", name: "Polka", bg: "#fff0f5", ink: "#b0456b", line: "#f6c1d3", pattern: "dots", patternColor: "#ffc2d6" },
  { id: "hearts", name: "Hearts", bg: "#ff7aa8", ink: "#ffffff", line: "#ffc0d6", pattern: "hearts", patternColor: "#ffffff66" },
  { id: "stars", name: "Stars", bg: "#0b1533", ink: "#ffe27a", line: "#2c3f75", pattern: "stars", patternColor: "#ffe27a66" },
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
