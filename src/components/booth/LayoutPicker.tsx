import { Columns2Icon, Rows2Icon } from "lucide-react";
import type { PairLayout } from "@/lib/compose";
import { cn } from "@/lib/utils";

const OPTIONS: { id: PairLayout; label: string; Icon: typeof Rows2Icon }[] = [
  { id: "stack", label: "Vertical", Icon: Rows2Icon },
  { id: "side", label: "Horizontal", Icon: Columns2Icon },
];

/**
 * How the two cameras sit in each photo: one above the other (vertical) or side
 * by side (horizontal). Locked once the first photo is taken, like the strip
 * size, because a strip can't change layout half way.
 */
export function LayoutPicker({
  value,
  onChange,
  disabled = false,
  hint,
}: {
  value: PairLayout;
  onChange: (layout: PairLayout) => void;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="font-mono text-[11px] uppercase tracking-label text-ink-muted">
        Camera layout
      </span>
      <div role="group" aria-label="Camera layout" className="inline-flex gap-1 rounded-xl border border-ink-border bg-white/5 p-1 backdrop-blur">
        {OPTIONS.map(({ id, label, Icon }) => {
          const selected = id === value;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              disabled={disabled && !selected}
              onClick={() => onChange(id)}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm transition-colors disabled:opacity-35",
                selected ? "bg-primary text-primary-foreground shadow-[0_6px_20px_-6px_rgba(47,107,255,0.9)]" : "text-ink-foreground hover:bg-white/10",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>
      {hint !== undefined ? <span className="text-xs text-ink-muted">{hint}</span> : null}
    </div>
  );
}
