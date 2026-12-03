import { useId } from "react";
import { cn } from "@/lib/utils";
import type { PresetId } from "@/lib/booth";

const TONES: Record<PresetId, { a: string; b: string; c: string }> = {
  natural: { a: "#4a78d8", b: "#1d3a7a", c: "#cfe0ff" },
  vintage: { a: "#b58a5a", b: "#5b3d22", c: "#f0dcc0" },
  sunset: { a: "#f28c4b", b: "#8a3a2a", c: "#ffe2b8" },
  rose: { a: "#e58aa8", b: "#8a3a5c", c: "#ffe0ea" },
  fresh: { a: "#5fb89a", b: "#1f6a5a", c: "#dcfff2" },
  vhs: { a: "#d04a8a", b: "#2a1a6a", c: "#9ff0ff" },
  pop: { a: "#ff4fa0", b: "#6a2bd0", c: "#fff35c" },
  fade: { a: "#a8b4c8", b: "#6a7488", c: "#eef1f6" },
  dream: { a: "#f2b8e0", b: "#8a7ad0", c: "#ffffff" },
  bluehour: { a: "#2b5cff", b: "#122a6b", c: "#9fb6ff" },
  cyanotype: { a: "#1b3f84", b: "#0a1c3d", c: "#bcd0ee" },
  glacier: { a: "#9dc0f5", b: "#5b8dd9", c: "#f2f6ff" },
  noir: { a: "#3a3a3a", b: "#0a0a0a", c: "#c8c8c8" },
  polaroid: { a: "#c9a778", b: "#6b5233", c: "#f3e6cf" },
  highkey: { a: "#cfdcf7", b: "#a9bce4", c: "#ffffff" },
};

/**
 * The frame drawn when no camera is running: a lit studio wall with a mark,
 * drawn in SVG so it is sharp at any size and follows the chosen preset. It is
 * labelled as a demo, so nobody mistakes it for their own photograph.
 */
export function DemoFrame({
  presetId,
  className,
}: {
  presetId: PresetId;
  className?: string;
}) {
  const tone = TONES[presetId];
  const id = useId().replace(/:/g, "");
  return (
    <div className={cn("relative overflow-hidden bg-ink", className)}>
      <svg
        viewBox="0 0 400 500"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
        role="img"
        aria-label="Demo frame: a blue studio wall with the booth's mark, shown because no camera is running"
      >
        <defs>
          <linearGradient id={`demo-${id}`} x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor={tone.a} />
            <stop offset="60%" stopColor={tone.b} />
            <stop offset="100%" stopColor="#050b1c" />
          </linearGradient>
          <radialGradient id={`glow-${id}`} cx="50%" cy="28%" r="60%">
            <stop offset="0%" stopColor={tone.c} stopOpacity="0.55" />
            <stop offset="100%" stopColor={tone.c} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="500" fill={`url(#demo-${id})`} />
        <rect width="400" height="500" fill={`url(#glow-${id})`} />
        <g stroke={tone.c} strokeOpacity="0.35" fill="none" strokeWidth="1">
          <path d="M0 372 H400" />
          <path d="M62 372 V500" />
          <path d="M338 372 V500" />
        </g>
        <g stroke={tone.c} strokeWidth="2" fill="none" strokeOpacity="0.9">
          <rect x="150" y="176" width="24" height="148" />
          <rect x="182" y="176" width="24" height="148" />
          <rect x="214" y="176" width="24" height="148" />
          <rect x="246" y="176" width="24" height="148" />
        </g>
        <circle cx="200" cy="92" r="26" fill="none" stroke={tone.c} strokeOpacity="0.5" />
      </svg>
      <span className="absolute bottom-3 left-3 bg-ink/80 px-2 py-1 font-mono text-[10px] uppercase tracking-label text-ink-foreground">
        Demo frame
      </span>
    </div>
  );
}

/** The same tone as a filter chain on a real frame, for the editor's preview. */
export function demoFrameDataUrl(presetId: PresetId): string {
  const tone = TONES[presetId];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0%" stop-color="${tone.a}"/><stop offset="60%" stop-color="${tone.b}"/><stop offset="100%" stop-color="#050b1c"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><g stroke="${tone.c}" stroke-width="2" fill="none" stroke-opacity="0.9"><rect x="150" y="176" width="24" height="148"/><rect x="182" y="176" width="24" height="148"/><rect x="214" y="176" width="24" height="148"/><rect x="246" y="176" width="24" height="148"/></g><circle cx="200" cy="92" r="26" fill="none" stroke="${tone.c}" stroke-opacity="0.5"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
