/* How a frame, a sticker and a strip are drawn. Both the on-screen components
   and the canvas export read from here, so a look is defined once. */
import type { CSSProperties } from "react";
import { frameStyles, presets } from "@/content/business";
import type { FrameStyle, Preset } from "@/content/business";
import type { Frame, FrameStyleId, PresetId, Sticker, TextFontId } from "./booth";

export function findPreset(id: PresetId): Preset {
  return presets.find((preset) => preset.id === id) ?? presets[0];
}

export function findFrameStyle(id: FrameStyleId | undefined): FrameStyle {
  return frameStyles.find((style) => style.id === id) ?? frameStyles[0];
}

/** The CSS filter for one frame: its look, then the brightness and contrast the visitor set. */
export function frameFilter(frame: Pick<Frame, "presetId" | "brightness" | "contrast">): string {
  const parts: string[] = [];
  const preset = findPreset(frame.presetId);
  if (preset.filter !== "none") parts.push(preset.filter);
  const brightness = frame.brightness ?? 0;
  const contrast = frame.contrast ?? 0;
  if (brightness !== 0) parts.push(`brightness(${(1 + brightness * 0.5).toFixed(3)})`);
  if (contrast !== 0) parts.push(`contrast(${(1 + contrast * 0.5).toFixed(3)})`);
  return parts.length > 0 ? parts.join(" ") : "none";
}

/** Columns of the on-screen contact sheet: one row up to four frames, then two rows. */
export function sheetCols(count: number): number {
  const n = Math.max(1, count);
  return n <= 4 ? n : Math.ceil(n / 2);
}

/** Columns of the finished picture: a single tall strip up to four frames, then two columns. */
export function finalCols(count: number): number {
  return count <= 4 ? 1 : 2;
}

/** True when the editor changed anything on this frame. */
export function isEdited(frame: Frame): boolean {
  return (
    (frame.stickers?.length ?? 0) > 0 ||
    (frame.brightness ?? 0) !== 0 ||
    (frame.contrast ?? 0) !== 0
  );
}

// -- Text faces --------------------------------------------------------------

export type TextFont = {
  id: TextFontId;
  name: string;
  family: string;
  weight: number;
  italic: boolean;
};

export const textFonts: readonly TextFont[] = [
  { id: "bold", name: "Bold", family: '"Inter Tight", Inter, system-ui, sans-serif', weight: 700, italic: false },
  { id: "serif", name: "Serif", family: 'Georgia, "Times New Roman", serif', weight: 600, italic: true },
  { id: "mono", name: "Type", family: 'ui-monospace, SFMono-Regular, Menlo, monospace', weight: 600, italic: false },
  { id: "hand", name: "Hand", family: '"Marker Felt", "Bradley Hand", "Comic Sans MS", cursive', weight: 700, italic: false },
];

export function findFont(id: TextFontId | undefined): TextFont {
  return textFonts.find((font) => font.id === id) ?? textFonts[0];
}

/** The same face as a canvas `font` string, at a size in pixels. */
export function canvasFont(font: TextFont, px: number): string {
  return `${font.italic ? "italic " : ""}${font.weight} ${Math.round(px)}px ${font.family}`;
}

/**
 * A sticker's place on its frame. Its size is in `cqw`, so it scales with the
 * frame it sits on: the frame must be a `@container`.
 */
export function stickerStyle(sticker: Sticker): CSSProperties {
  const font = findFont(sticker.font);
  const isText = sticker.kind === "text";
  return {
    position: "absolute",
    left: `${sticker.x * 100}%`,
    top: `${sticker.y * 100}%`,
    transform: `translate(-50%, -50%) rotate(${sticker.rotate}deg)`,
    fontSize: `${sticker.size * 100}cqw`,
    lineHeight: 1,
    whiteSpace: "nowrap",
    color: isText ? (sticker.color ?? "#ffffff") : undefined,
    fontFamily: isText ? font.family : undefined,
    fontWeight: isText ? font.weight : undefined,
    fontStyle: isText && font.italic ? "italic" : "normal",
    textShadow: isText ? "0 0.04em 0.14em rgba(0,0,0,0.45)" : undefined,
  };
}

// -- Border drawing ------------------------------------------------------------

/** The repeating tile (in CSS pixels) of a dotted, heart or star border. */
export const PATTERN_TILE = 30;

function patternSvg(style: FrameStyle): string | null {
  const c = style.patternColor;
  const size = PATTERN_TILE;
  let body: string;
  switch (style.pattern) {
    case "dots":
      body = `<circle cx="8" cy="8" r="2.6" fill="${c}"/><circle cx="23" cy="23" r="2.6" fill="${c}"/>`;
      break;
    case "hearts":
      body = `<text x="3" y="14" font-size="13" fill="${c}" font-family="sans-serif">&#9829;</text><text x="17" y="28" font-size="13" fill="${c}" font-family="sans-serif">&#9829;</text>`;
      break;
    case "stars":
      body = `<text x="3" y="14" font-size="13" fill="${c}" font-family="sans-serif">&#9733;</text><text x="17" y="28" font-size="11" fill="${c}" font-family="sans-serif">&#9733;</text>`;
      break;
    default:
      return null;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** The sprocket-hole column of a film border, as a tiling image. */
export function sprocketTile(style: FrameStyle): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="26" viewBox="0 0 16 26"><rect x="3" y="6" width="10" height="14" rx="2.5" fill="${style.patternColor}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** The colour, gradient and pattern a strip is printed on, as inline CSS. */
export function plateStyle(style: FrameStyle): CSSProperties {
  const layers: string[] = [];
  const sizes: string[] = [];
  const tile = patternSvg(style);
  if (tile !== null) {
    layers.push(`url("${tile}")`);
    sizes.push(`${PATTERN_TILE}px ${PATTERN_TILE}px`);
  }
  if (style.bg2 !== undefined) {
    layers.push(`linear-gradient(180deg, ${style.bg}, ${style.bg2})`);
    sizes.push("100% 100%");
  }
  return {
    backgroundColor: style.bg,
    backgroundImage: layers.length > 0 ? layers.join(", ") : undefined,
    backgroundSize: sizes.length > 0 ? sizes.join(", ") : undefined,
  };
}

/** A short, unique id for a sticker. */
export function stickerId(): string {
  return `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
