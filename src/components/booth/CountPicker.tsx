import { stripSizes } from "@/content/business";
import { cn } from "@/lib/utils";

/**
 * How many photos the strip has: 2, 4, 6 or 8. Locked once the first photo is
 * taken, because a strip can't change size half way; `hint` says why.
 */
export function CountPicker({
  value,
  onChange,
  disabled = false,
  hint,
}: {
  value: number;
  onChange: (count: number) => void;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="font-mono text-[11px] uppercase tracking-label text-ink-muted">
        Photos in strip
      </span>
      <div role="group" aria-label="Photos in the strip" className="inline-grid grid-flow-col gap-px overflow-hidden rounded-xl bg-ink-border p-px [&>*]:rounded-none">
        {stripSizes.map((size) => {
          const selected = size === value;
          return (
            <button
              key={size}
              type="button"
              aria-pressed={selected}
              disabled={disabled && !selected}
              onClick={() => onChange(size)}
              className={cn(
                "min-h-11 min-w-12 px-3 font-display text-lg tabular-nums transition-colors disabled:opacity-35",
                selected ? "bg-ink-foreground text-ink" : "bg-ink text-ink-foreground hover:bg-ink-border",
              )}
            >
              {size}
            </button>
          );
        })}
      </div>
      {hint !== undefined ? <span className="text-xs text-ink-muted">{hint}</span> : null}
    </div>
  );
}
