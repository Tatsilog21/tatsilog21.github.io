import { presets } from "@/content/business";
import type { PresetId } from "@/lib/booth";
import { LookSwatch } from "./LookSwatch";
import { useLook } from "./booth-state";
import { cn } from "@/lib/utils";

/**
 * The look chooser: every look as a swatch in a grid, so nothing is hidden
 * behind a scroll. The chosen one is marked by a rule and its code, never by
 * colour alone. With no `value` it reads and sets the booth's shared look; the
 * editor passes its own to change one frame.
 */
export function PresetStrip({
  label = "Looks",
  tone = "ink",
  value,
  onSelect,
  className,
}: {
  label?: string;
  tone?: "ink" | "light";
  value?: PresetId;
  onSelect?: (id: PresetId) => void;
  className?: string;
}) {
  const look = useLook();
  const current = value ?? look.presetId;
  const select = onSelect ?? look.setPresetId;

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("grid grid-cols-5 gap-1.5 sm:grid-cols-5", className)}
    >
      {presets.map((preset) => {
        const selected = preset.id === current;
        return (
          <button
            key={preset.id}
            type="button"
            aria-pressed={selected}
            aria-label={preset.name}
            title={preset.name}
            onClick={() => select(preset.id)}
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
            <LookSwatch preset={preset} className="aspect-square" />
            <span
              className={cn(
                "mt-1 block truncate font-mono text-[9px] uppercase tracking-label",
                tone === "ink" ? "text-ink-muted" : "text-muted-foreground",
                selected && (tone === "ink" ? "text-ink-foreground underline underline-offset-2" : "text-foreground underline underline-offset-2"),
              )}
            >
              {preset.code}
            </span>
          </button>
        );
      })}
    </div>
  );
}
