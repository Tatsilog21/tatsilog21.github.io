import { frameStyles } from "@/content/business";
import type { FrameStyle } from "@/content/business";
import type { FrameStyleId } from "@/lib/booth";
import { plateStyle } from "@/lib/looks";
import { useLook } from "./booth-state";
import { cn } from "@/lib/utils";

/** A border drawn small: its colour and pattern with two frames on it. */
export function BorderSwatch({ style, className }: { style: FrameStyle; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("grid aspect-[4/5] grid-rows-2 gap-[6%] p-[12%]", className)}
      style={plateStyle(style)}
    >
      <div style={{ backgroundColor: style.line, outline: `1px solid ${style.ink}`, outlineOffset: "-1px" }} />
      <div style={{ backgroundColor: style.line, outline: `1px solid ${style.ink}`, outlineOffset: "-1px" }} />
    </div>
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
