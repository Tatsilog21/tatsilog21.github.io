import { cn } from "@/lib/utils";
import { presets } from "@/content/business";
import type { Preset } from "@/content/business";

/**
 * One frame drawn in a look, so a preset is previewed without a photograph:
 * the same blue frame with the look's filter laid over it.
 */
export function LookSwatch({
  preset,
  className,
}: {
  preset: Preset;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative aspect-4/5 overflow-hidden bg-ink", className)}
    >
      <div
        className="absolute inset-0"
        style={{
          filter: preset.filter,
          background:
            "linear-gradient(155deg, color-mix(in oklab, var(--primary) 70%, var(--ink)) 0%, var(--primary) 42%, color-mix(in oklab, var(--ink-blue) 55%, var(--ink)) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 20% 12%, color-mix(in oklab, white 22%, transparent), transparent 62%)",
        }}
      />
      <div className="absolute inset-[12%] border border-white/25" />
      <span className="absolute bottom-1.5 left-2 font-mono text-[9px] uppercase tracking-label text-white/80">
        {preset.code}
      </span>
    </div>
  );
}

/** The preset lookup a page needs; keeps the content file the only source. */
 export function usePresetList(): readonly Preset[] {
  return presets;
}
