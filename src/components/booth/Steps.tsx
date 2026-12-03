import { cn } from "@/lib/utils";

/** Where the visitor is in the booth: a row of numbered steps, the current one marked. */
export function Steps({ labels, current }: { labels: readonly string[]; current: number }) {
  return (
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
  );
}
