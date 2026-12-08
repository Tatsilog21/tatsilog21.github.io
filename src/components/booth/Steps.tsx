import { cn } from "@/lib/utils";

/** Where the visitor is in the booth: numbered steps with a slim segmented bar under them. */
export function Steps({ labels, current }: { labels: readonly string[]; current: number }) {
  return (
    <div className="grid gap-2">
      <ol className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-label">
        {labels.map((text, index) => {
          const step = index + 1;
          return (
            <li
              key={text}
              aria-current={step === current ? "step" : undefined}
              className={cn(step === current ? "text-ink-foreground" : "text-ink-muted")}
            >
              <span className={cn("mr-1.5", step === current && "text-ink-blue")}>
                {String(step).padStart(2, "0")}
              </span>
              {text}
            </li>
          );
        })}
      </ol>
      <div aria-hidden="true" className="grid auto-cols-fr grid-flow-col gap-1.5">
        {labels.map((text, index) => {
          const step = index + 1;
          return (
            <span
              key={text}
              className={cn(
                "h-1 rounded-full transition-all duration-500",
                step < current && "bg-primary",
                step === current && "bg-ink-blue shadow-[0_0_12px_rgba(111,150,255,0.85)]",
                step > current && "bg-white/15",
              )}
            />
          );
        })}
      </div>
    </div>
  );
}
