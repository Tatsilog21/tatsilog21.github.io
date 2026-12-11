import { useState } from "react";
import { CheckIcon } from "lucide-react";
import { frameStyles } from "@/content/business";
import type { BorderGroup } from "@/content/business";
import type { FrameStyleId } from "@/lib/booth";
import { cn } from "@/lib/utils";
import { BorderSwatch } from "./BorderPicker";

const GROUPS: readonly ("All" | BorderGroup)[] = ["All", "Classic", "Pastel", "Pattern", "Glow"];

/**
 * The editor's border chooser: borders on shelves, drawn large enough to judge.
 * Picking one changes the preview straight away.
 */
export function BorderGallery({
  value,
  onSelect,
}: {
  value: FrameStyleId;
  onSelect: (id: FrameStyleId) => void;
}) {
  const [group, setGroup] = useState<"All" | BorderGroup>("All");
  const shown = frameStyles.filter((style) => group === "All" || style.group === group);

  return (
    <div className="grid gap-3">
      <div
        role="group"
        aria-label="Border shelves"
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]"
      >
        {GROUPS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === group}
            onClick={() => setGroup(item)}
            className={cn(
              "min-h-9 shrink-0 rounded-full border px-4 text-sm transition-colors",
              item === group
                ? "border-primary bg-primary text-primary-foreground shadow-[0_6px_20px_-6px_rgba(47,107,255,0.9)]"
                : "border-ink-border bg-white/5 text-ink-foreground hover:bg-white/10",
            )}
          >
            {item}
          </button>
        ))}
      </div>

      <div
        key={group}
        role="group"
        aria-label="Choose a border"
        className="fade-up grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4"
      >
        {shown.map((style) => {
          const selected = style.id === value;
          return (
            <button
              key={style.id}
              type="button"
              aria-pressed={selected}
              aria-label={style.name}
              onClick={() => onSelect(style.id)}
              className={cn(
                "relative grid min-w-0 gap-1.5 rounded-xl border bg-white/5 p-1.5 text-left transition-all duration-200",
                selected
                  ? "scale-[1.03] border-primary shadow-[0_0_0_1px_var(--primary),0_10px_30px_-8px_rgba(47,107,255,0.85)]"
                  : "border-ink-border hover:-translate-y-0.5 hover:border-ink-muted hover:bg-white/10",
              )}
            >
              <BorderSwatch style={style} />
              <span
                className={cn(
                  "truncate px-0.5 font-mono text-[10px] uppercase tracking-label",
                  selected ? "text-ink-foreground" : "text-ink-muted",
                )}
              >
                {style.name}
              </span>
              {selected ? (
                <span
                  aria-hidden="true"
                  className="pop-in absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground shadow-md"
                >
                  <CheckIcon className="size-3" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
