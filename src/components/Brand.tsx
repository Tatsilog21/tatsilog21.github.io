import { cn } from "@/lib/utils";
import { business } from "@/content/business";

/**
 * The mark: a blue plate holding four thin frames — a four-shot strip — beside
 * the wordmark. Used in the header and the footer, never typed as plain text.
 */
export function Brand({
  className,
  plateClassName,
}: {
  className?: string;
  /** The plate's ground, for the footer on the ink band. */
  plateClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "grid size-8 shrink-0 grid-cols-4 items-center gap-[3px] bg-primary px-[5px]",
          plateClassName,
        )}
      >
        <span className="block h-3.5 border border-primary-foreground" />
        <span className="block h-3.5 border border-primary-foreground" />
        <span className="block h-3.5 border border-primary-foreground" />
        <span className="block h-3.5 border border-primary-foreground" />
      </span>
      <span className="font-display text-[1.0625rem] font-semibold tracking-[-0.03em] leading-none">
        {business.name}
      </span>
    </span>
  );
}
