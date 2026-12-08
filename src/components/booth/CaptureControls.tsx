import { CameraIcon, RotateCcwIcon, CheckIcon } from "lucide-react";
import type { CameraStatus } from "@/lib/useCamera";
import { cn } from "@/lib/utils";

/**
 * The booth's one primary action and its two quiet neighbours. The capture
 * button is a full-width target, 56px tall, with a live countdown drawn over
 * it, so a phone thumb hits it first time.
 */
export function CaptureControls({
  cameraStatus,
  countdown,
  remaining,
  total,
  busy,
  onStartCamera,
  onCapture,
  onReset,
  onFinish,
  tone = "ink",
}: {
  cameraStatus: CameraStatus;
  /** Seconds left on the clock, or null when idle. */
  countdown: number | null;
  /** Shot slots still empty. */
  remaining: number;
  /** Slots in the whole strip. */
  total: number;
  busy: boolean;
  onStartCamera: () => void;
  onCapture: () => void;
  onReset: () => void;
  onFinish: () => void;
  tone?: "ink" | "light";
}) {
  const counting = countdown !== null;
  const done = remaining === 0;

  return (
    <div className={cn("grid gap-2", tone === "ink" ? "text-ink-foreground" : undefined)}>
      <button
        type="button"
        onClick={cameraStatus === "live" ? onCapture : onStartCamera}
        disabled={busy || counting || (done && cameraStatus === "live")}
        aria-live="off"
        className={cn(
          "relative flex min-h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl px-6 text-base font-medium disabled:cursor-not-allowed",
          done && cameraStatus === "live"
            ? tone === "ink"
              ? "bg-ink-border text-ink-foreground"
              : "bg-muted text-muted-foreground"
            : "glow bg-primary text-primary-foreground disabled:opacity-70",
        )}
      >
        {cameraStatus === "live" ? (
          <CameraIcon className="size-5" aria-hidden="true" />
        ) : (
          <span aria-hidden="true" className="size-3 rounded-full bg-primary-foreground" />
        )}
        {cameraStatus === "idle"
          ? "Start the camera"
          : cameraStatus === "starting"
            ? "Starting…"
            : done
              ? "Strip full"
              : `Take photo ${total - remaining + 1} of ${total}`}
        {counting ? (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 flex items-center bg-ink/25 px-4 font-display text-2xl tabular-nums"
          >
            {countdown}
          </span>
        ) : null}
      </button>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onReset}
          disabled={busy}
          className={cn(
            "flex min-h-11 items-center justify-center gap-2 rounded-xl border bg-white/5 px-4 text-sm backdrop-blur transition-colors hover:bg-white/10 disabled:opacity-50",
            tone === "ink"
              ? "border-ink-border hover:border-ink-foreground"
              : "border-border hover:border-foreground",
          )}
        >
          <RotateCcwIcon className="size-4" aria-hidden="true" />
          Clear
        </button>
        <button
          type="button"
          onClick={onFinish}
          disabled={busy}
          className={cn(
            "flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm transition-colors disabled:opacity-50",
            done
              ? "glow border-primary bg-primary text-primary-foreground"
              : tone === "ink"
                ? "border-ink-border hover:border-ink-foreground"
                : "border-border hover:border-foreground",
          )}
        >
          <CheckIcon className="size-4" aria-hidden="true" />
          Done: edit &amp; save
        </button>
      </div>
    </div>
  );
}
