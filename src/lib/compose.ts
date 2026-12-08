/* Turning camera frames into pictures: a single frame for solo mode, half a
   frame for pair mode (two halves are stacked into one), and the downloadable
   strip. Pure canvas work, no React. */
import type { Session, Sticker } from "./booth";
import { formatTaken } from "./booth";
import { demoFrameDataUrl } from "@/components/booth/DemoFrame";
import {
  PATTERN_TILE,
  canvasFont,
  finalCols,
  findFont,
  findFrameStyle,
  frameFilter,
} from "./looks";
import type { FrameStyle } from "@/content/business";

/** The strip's cells are 4:5. */
export const FRAME_W = 480;
export const FRAME_H = 600;
const HALF_H = FRAME_H / 2;
/** The pair booth's horizontal layout makes a landscape 8:5 frame: each partner gets a 4:5 half. */
export const WIDE_W = 600;
export const WIDE_H = 375;

/** The pixel size of a frame, portrait or wide. */
export function frameSize(wide: boolean): { w: number; h: number } {
  return wide ? { w: WIDE_W, h: WIDE_H } : { w: FRAME_W, h: FRAME_H };
}

/** How two partners share a frame: one above the other, or side by side. */
export type PairLayout = "stack" | "side";
/** A half-frame travels over a data channel, so it is kept small. */
const MAX_HALF_CHARS = 60_000;

/** True once the video has real pixels to draw. Drawing earlier gives a black frame. */
export function videoReady(video: HTMLVideoElement | null): video is HTMLVideoElement {
  return (
    video !== null && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0
  );
}

/** The largest centred rectangle of the source that has the target's shape. */
function coverCrop(sourceW: number, sourceH: number, ratio: number) {
  let sw = sourceW;
  let sh = Math.round(sourceW / ratio);
  if (sh > sourceH) {
    sh = sourceH;
    sw = Math.round(sourceH * ratio);
  }
  return {
    sx: Math.round((sourceW - sw) / 2),
    sy: Math.round((sourceH - sh) / 2),
    sw,
    sh,
  };
}

/** Mirrored, like the preview. The look is NOT baked in: the strip applies it when it draws. */
function drawMirrored(video: HTMLVideoElement, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context === null) return null;
  const { sx, sy, sw, sh } = coverCrop(video.videoWidth, video.videoHeight, width / height);
  context.translate(width, 0);
  context.scale(-1, 1);
  context.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);
  return canvas;
}

/** A whole 4:5 frame from the live stream, or null if the video isn't ready. */
export function grabFrame(video: HTMLVideoElement | null): string | null {
  if (!videoReady(video)) return null;
  const canvas = drawMirrored(video, FRAME_W, FRAME_H);
  return canvas === null ? null : canvas.toDataURL("image/jpeg", 0.85);
}

/** One half of a pair frame (8:5 when stacked, 4:5 side by side), small enough to send to a partner. */
export function grabHalf(video: HTMLVideoElement | null, layout: PairLayout = "stack"): string | null {
  if (!videoReady(video)) return null;
  const canvas =
    layout === "side"
      ? drawMirrored(video, WIDE_W / 2, WIDE_H)
      : drawMirrored(video, FRAME_W, HALF_H);
  if (canvas === null) return null;
  let url = "";
  for (const quality of [0.78, 0.6, 0.45, 0.3]) {
    url = canvas.toDataURL("image/jpeg", quality);
    if (url.length <= MAX_HALF_CHARS) break;
  }
  return url;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The image could not be read."));
    image.src = src;
  });
}

/** Joins two halves into one pair frame (4:5 stacked, 8:5 side by side): the host on top (or on the left), the guest below (or on the right). */
export async function composePair(
  first: string,
  second: string,
  layout: PairLayout = "stack",
): Promise<string | null> {
  try {
    const [a, b] = await Promise.all([loadImage(first), loadImage(second)]);
    const { w, h } = frameSize(layout === "side");
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext("2d");
    if (context === null) return null;
    context.fillStyle = "#070d1f";
    context.fillRect(0, 0, w, h);
    if (layout === "side") {
      context.drawImage(a, 0, 0, w / 2, h);
      context.drawImage(b, w / 2, 0, w / 2, h);
    } else {
      context.drawImage(a, 0, 0, FRAME_W, HALF_H);
      context.drawImage(b, 0, HALF_H, FRAME_W, HALF_H);
    }
    return canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    return null;
  }
}

type Ctx = CanvasRenderingContext2D;

function roundedRect(context: Ctx, x: number, y: number, w: number, h: number, r: number) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

/** The border's colour or gradient, then its dots, hearts or stars. */
function paintPlate(context: Ctx, style: FrameStyle, width: number, height: number) {
  if (style.bg2 !== undefined) {
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, style.bg);
    gradient.addColorStop(1, style.bg2);
    context.fillStyle = gradient;
  } else {
    context.fillStyle = style.bg;
  }
  context.fillRect(0, 0, width, height);

  if (style.pattern === "none" || style.pattern === "film") return;
  /* The tile is 30 CSS px on screen; the picture is about twice that, so double it. */
  const tile = PATTERN_TILE * 2;
  context.fillStyle = style.patternColor;
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  for (let y = 0; y < height + tile; y += tile) {
    for (let x = 0; x < width + tile; x += tile) {
      if (style.pattern === "dots") {
        context.beginPath();
        context.arc(x + 16, y + 16, 5.2, 0, Math.PI * 2);
        context.arc(x + 46, y + 46, 5.2, 0, Math.PI * 2);
        context.fill();
      } else {
        const glyph = style.pattern === "hearts" ? "\u2665" : "\u2605";
        context.font = "26px sans-serif";
        context.fillText(glyph, x + 6, y + 28);
        context.font = "22px sans-serif";
        context.fillText(glyph, x + 34, y + 56);
      }
    }
  }
}

/** The sprocket holes down both edges of a film border. */
function paintSprockets(context: Ctx, style: FrameStyle, width: number, height: number, edge: number) {
  context.fillStyle = style.patternColor;
  const holeW = 20;
  const holeH = 28;
  for (let y = 14; y < height - 10; y += 52) {
    roundedRect(context, (edge - holeW) / 2, y, holeW, holeH, 5);
    context.fill();
    roundedRect(context, width - edge + (edge - holeW) / 2, y, holeW, holeH, 5);
    context.fill();
  }
}

function drawStickers(context: Ctx, stickers: readonly Sticker[], x: number, y: number, w: number, h: number) {
  for (const sticker of stickers) {
    context.save();
    context.translate(x + sticker.x * w, y + sticker.y * h);
    context.rotate((sticker.rotate * Math.PI) / 180);
    context.textAlign = "center";
    context.textBaseline = "middle";
    const px = sticker.size * w;
    if (sticker.kind === "text") {
      context.font = canvasFont(findFont(sticker.font), px);
      context.fillStyle = sticker.color ?? "#ffffff";
      context.shadowColor = "rgba(0,0,0,0.45)";
      context.shadowBlur = px * 0.14;
      context.shadowOffsetY = px * 0.04;
    } else {
      context.font = `${Math.round(px)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    }
    context.fillText(sticker.value, 0, 0);
    context.restore();
  }
}

/**
 * Safari has no canvas `filter`. There the picture is wrapped in an SVG whose
 * <image> carries the CSS filter, and that SVG is drawn instead.
 */
async function filteredViaSvg(
  src: string,
  filter: string,
  w: number,
  h: number,
): Promise<HTMLImageElement | null> {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}">` +
    `<image width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" href="${src}" xlink:href="${src}" style="filter:${filter}"/></svg>`;
  try {
    return await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  } catch {
    return null;
  }
}

async function ensureFonts(): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load('700 24px "Inter Tight"'),
      document.fonts.load("500 16px Inter"),
    ]);
  } catch {
    // The system fallback is fine.
  }
}

/**
 * The finished picture as a PNG: every frame with its look, brightness,
 * contrast and stickers, on the chosen border. Up to four frames make one tall
 * strip; six and eight make two columns.
 */
export async function renderStripPng(session: Session): Promise<Blob | null> {
  const frames = session.frames;
  if (frames.length === 0) return null;
  const { w: FW, h: FH } = frameSize(frames.some((frame) => frame.wide === true));

  const style = findFrameStyle(session.styleId);
  const showFooter = session.footer !== false;
  const cols = finalCols(frames.length);
  const rows = Math.ceil(frames.length / cols);
  const edge = style.pattern === "film" ? 40 : 0;
  const pad = 28;
  const gap = 16;
  const footer = showFooter ? 84 : pad;
  const width = edge * 2 + pad * 2 + cols * FW + (cols - 1) * gap;
  const height = pad + rows * FH + (rows - 1) * gap + footer;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context === null) return null;

  await ensureFonts();
  paintPlate(context, style, width, height);
  if (style.pattern === "film") paintSprockets(context, style, width, height, edge);

  /* Safari has no canvas `filter` (see filteredViaSvg). */
  const canFilter = typeof (context as { filter?: unknown }).filter === "string";

  for (const [index, frame] of frames.entries()) {
    const x = edge + pad + (index % cols) * (FW + gap);
    const y = pad + Math.floor(index / cols) * (FH + gap);
    const src = frame.src ?? demoFrameDataUrl(frame.presetId);
    const filter = frameFilter(frame);

    context.save();
    context.beginPath();
    context.rect(x, y, FW, FH);
    context.clip();
    try {
      const image = await loadImage(src);
      if (filter === "none") {
        context.drawImage(image, x, y, FW, FH);
      } else if (canFilter) {
        context.filter = filter;
        context.drawImage(image, x, y, FW, FH);
        context.filter = "none";
      } else {
        const filtered = await filteredViaSvg(src, filter, FW, FH);
        context.drawImage(filtered ?? image, x, y, FW, FH);
      }
      drawStickers(context, frame.stickers ?? [], x, y, FW, FH);
    } catch {
      context.fillStyle = style.line;
      context.fillRect(x, y, FW, FH);
    }
    context.restore();

    context.strokeStyle = style.line;
    context.lineWidth = 2;
    context.strokeRect(x - 1, y - 1, FW + 2, FH + 2);
  }

  if (showFooter) {
    context.fillStyle = style.ink;
    context.textAlign = "left";
    context.textBaseline = "alphabetic";
    context.font = "600 18px Inter, system-ui, sans-serif";
    context.fillText(
      `${session.title.toUpperCase()} \u00b7 ${formatTaken(session.takenAt)}`,
      edge + pad,
      height - 32,
      width - (edge + pad) * 2,
    );
  }

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}

/** A readable file name for a downloaded strip. */
export function stripFileName(session: Session): string {
  const slug = session.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${slug === "" ? "strip" : slug}-${session.id}.png`;
}

/** Like downloadStrip, but also returns a picture URL to show off the result (the caller revokes it). Null if it couldn't be drawn. */
export async function downloadStripWithPreview(session: Session): Promise<string | null> {
  const blob = await renderStripPng(session);
  if (blob === null) return null;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = stripFileName(session);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return URL.createObjectURL(blob);
}

/** Renders the strip and hands it to the browser as a download. False if it couldn't be drawn. */
export async function downloadStrip(session: Session): Promise<boolean> {
  const blob = await renderStripPng(session);
  if (blob === null) return false;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = stripFileName(session);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
