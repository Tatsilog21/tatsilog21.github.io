import { useMemo } from "react";
import { frameStyles } from "@/content/business";
import type { FrameStyle } from "@/content/business";
import type { FrameStyleId } from "@/lib/booth";
import { borderSampleUrl } from "@/lib/compose";
import { useLook } from "./booth-state";
import { cn } from "@/lib/utils";

/** A border drawn small, by the same code that draws the real strip, so it looks just like the result. */
export function BorderSwatch({ style, className }: { style: FrameStyle; className?: string }) {
  const url = useMemo(() => borderSampleUrl(style), [style]);
  return (
    <img
      src={url}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn("block aspect-[4/5] w-full rounded-md object-contain", className)}
    />
  );
}

/**
 * The border chooser. With no `value` it reads and sets the booth's shared
 * border; the editor passes its own to change one saved strip.
 */
export function BorderPicker({
  label = "Borders",
  tone = "ink",
  value,
  onSelect,
  className,
}: {
  label?: string;
  tone?: "ink" | "light";
  value?: FrameStyleId;
  onSelect?: (id: FrameStyleId) => void;
  className?: string;
}) {
  const look = useLook();
  const current = value ?? look.styleId;
  const select = onSelect ?? look.setStyleId;

  return (
    <div role="group" aria-label={label} className={cn("grid grid-cols-5 gap-1.5 sm:grid-cols-7", className)}>
      {frameStyles.map((style) => {
        const selected = style.id === current;
        return (
          <button
            key={style.id}
            type="button"
            aria-pressed={selected}
            aria-label={style.name}
            title={style.name}
            onClick={() => select(style.id)}
            className={cn(
              "min-w-0 border p-1 text-left transition-colors",
              selected
                ? tone === "ink"
                  ? "border-ink-foreground"
                  : "border-foreground"
                : tone === "ink"
                  ? "border-ink-border hover:border-ink-muted"
                  : "border-border hover:border-foreground",
            )}
          >
            <BorderSwatch style={style} />
            <span
              className={cn(
                "mt-1 block truncate font-mono text-[9px] uppercase tracking-label",
                tone === "ink" ? "text-ink-muted" : "text-muted-foreground",
                selected && (tone === "ink" ? "text-ink-foreground underline underline-offset-2" : "text-foreground underline underline-offset-2"),
              )}
            >
              {style.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
