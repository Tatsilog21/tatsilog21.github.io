import { frameStyles, presets } from "@/content/business";
import type { FrameStyle } from "@/content/business";
import type { Frame } from "@/lib/booth";
import { demoFrameDataUrl } from "./DemoFrame";
import { finalCols, frameFilter, plateStyle, sheetCols, sprocketTile, stickerStyle } from "@/lib/looks";
import { cn } from "@/lib/utils";

/**
 * The strip, drawn in code. Two layouts share one component:
 *  - `sheet` is the compact contact sheet the booth and the gallery use: one
 *    row up to four frames, two rows for six and eight, with frame numbers and
 *    look codes printed in the margin like film edge markings.
 *  - `final` is the picture a visitor will download: one tall strip up to four
 *    frames, two columns beyond that, on its border, with the title underneath.
 * Frames are stored un-filtered; the look, the adjustments and the stickers are
 * applied here, and the same way in the canvas export.
 */
export function Strip({
  frames,
  count,
  frameStyle = frameStyles[0],
  layout = "sheet",
  size = "md",
  numbered = true,
  selected,
  onSelect,
  footer,
  className,
  label,
  wide,
}: {
  frames: readonly (Frame | null)[];
  /** Landscape (8:5) cells. Defaults to whatever the frames are. */
  wide?: boolean;
  /** How many cells the strip has. Defaults to the frames given. */
  count?: number;
  frameStyle?: FrameStyle;
  layout?: "sheet" | "final";
  /** `sm` for gallery tiles and thumbnails, `md` for the booth and the editor. */
  size?: "sm" | "md" | "lg";
  /** Prints each frame's number and look code in the margin (sheet only). */
  numbered?: boolean;
  /** The frame the editor is on; with `onSelect`, each frame becomes a button. */
  selected?: number;
  onSelect?: (index: number) => void;
  /** A line printed under the frames (final only). */
  footer?: string;
  className?: string;
  /** An accessible summary of what the strip holds. */
  label?: string;
}) {
  const total = Math.max(1, count ?? frames.length);
  const cells = Array.from({ length: total }, (_, index) => frames[index] ?? null);
  const isFinal = layout === "final";
  const isWide = wide ?? frames.some((frame) => frame?.wide === true);
  /* Wide frames are twice as wide for their height, so the contact sheet uses two columns. */
  const cols = isFinal ? finalCols(total) : isWide ? Math.min(2, total) : sheetCols(total);
  const film = isFinal && frameStyle.pattern === "film";
  const gap = size === "sm" ? "gap-1.5" : "gap-2";
  const pad = size === "sm" ? "p-1.5" : size === "md" ? "p-2.5" : "p-3";

  return (
    <div
      data-booth="strip"
      className={cn("relative", pad, film && "px-8", className)}
      style={plateStyle(frameStyle)}
    >
      <span className="sr-only">
        {label ?? `Photo strip, ${frames.filter(Boolean).length} of ${total} frames taken`}
      </span>

      {film ? (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-8"
            style={{
              backgroundImage: `url("${sprocketTile(frameStyle)}")`,
              backgroundSize: "16px 26px",
              backgroundPosition: "center top",
              backgroundRepeat: "repeat-y",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-8"
            style={{
              backgroundImage: `url("${sprocketTile(frameStyle)}")`,
              backgroundSize: "16px 26px",
              backgroundPosition: "center top",
              backgroundRepeat: "repeat-y",
            }}
          />
        </>
      ) : null}

      <div
        className={cn("grid", gap)}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {cells.map((frame, index) => {
          const preset = presets.find((item) => item.id === frame?.presetId);
          const isSelected = selected === index;
          const inner = (
            <>
              {numbered && !isFinal ? (
                <div
                  aria-hidden="true"
                  className={cn(
                    "flex items-baseline justify-between font-mono uppercase tracking-label",
                    size === "sm" ? "pb-0.5 text-[8px]" : "px-0.5 pb-1 text-[10px]",
                  )}
                  style={{ color: frameStyle.ink }}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span>{preset?.code ?? "---"}</span>
                </div>
              ) : null}
              <div
                className={cn("@container relative overflow-hidden", isWide ? "aspect-8/5" : "aspect-4/5")}
                style={{ outline: `1px solid ${frameStyle.line}` }}
              >
                {frame !== null ? (
                  <>
                    <img
                      key={frame.id}
                      src={frame.src ?? demoFrameDataUrl(frame.presetId)}
                      alt=""
                      width={isWide ? 600 : 480}
                      height={isWide ? 375 : 600}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="pop-in absolute inset-0 size-full object-cover"
                      style={{ filter: frameFilter(frame) }}
                    />
                    {frame.stickers?.map((sticker) => (
                      <span
                        key={sticker.id}
                        aria-hidden="true"
                        className="pointer-events-none select-none"
                        style={stickerStyle(sticker)}
                      >
                        {sticker.value}
                      </span>
                    ))}
                  </>
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 grid place-items-center border border-dashed"
                    style={{ borderColor: frameStyle.line }}
                  >
                    <span
                      className={cn(
                        "font-mono uppercase tracking-label opacity-70",
                        size === "sm" ? "text-[8px]" : "text-[10px]",
                      )}
                      style={{ color: frameStyle.ink }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                )}
              </div>
            </>
          );

          const selectedStyle = isSelected
            ? { outline: "3px solid var(--primary)", outlineOffset: "1px" }
            : undefined;

          return onSelect !== undefined ? (
            <button
              key={index}
              type="button"
              aria-pressed={isSelected}
              aria-label={`Frame ${index + 1}`}
              onClick={() => onSelect(index)}
              className="block min-w-0 text-left"
              style={selectedStyle}
            >
              {inner}
            </button>
          ) : (
            <div key={index} className="min-w-0">
              {inner}
            </div>
          );
        })}
      </div>

      {isFinal && footer !== undefined ? (
        <p
          className="mt-3 truncate font-mono text-[9px] uppercase tracking-label"
          style={{ color: frameStyle.ink }}
        >
          {footer}
        </p>
      ) : null}
    </div>
  );
}

/** The photos taken so far as a small row, so they stay in view while shooting (shown on phones). */
export function MiniStrip({
  frames,
  count,
  wide = false,
  className,
}: {
  frames: readonly (Frame | null)[];
  count: number;
  wide?: boolean;
  className?: string;
}) {
  return (
    <ol aria-label="Photos taken so far" className={cn("flex items-center gap-2 overflow-x-auto", className)}>
      {Array.from({ length: count }, (_, index) => {
        const frame = frames[index] ?? null;
        return (
          <li
            key={index}
            className={cn(
              "relative shrink-0 overflow-hidden rounded-lg border",
              wide ? "aspect-8/5 w-20" : "aspect-4/5 w-14",
              frame !== null ? "border-ink-border" : "border-dashed border-ink-border",
            )}
          >
            {frame !== null ? (
              <img
                key={frame.id}
                src={frame.src ?? demoFrameDataUrl(frame.presetId)}
                alt={`Photo ${index + 1}`}
                draggable={false}
                className="pop-in absolute inset-0 size-full object-cover"
                style={{ filter: frameFilter(frame) }}
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center font-mono text-[10px] text-ink-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
