import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A numbered section head: the index in a narrow left column, the heading and
 * its one supporting line in the rest. The house shape of every section.
 */
export function SectionHead({
  index,
  label,
  heading,
  children,
  className,
  tone = "light",
}: {
  index: string;
  label: string;
  heading: ReactNode;
  children?: ReactNode;
  className?: string;
  /** `ink` when the section sits on the booth's dark ground. */
  tone?: "light" | "ink";
}) {
  return (
    <div
      className={cn(
        "grid gap-x-8 gap-y-4 border-t pt-6 md:grid-cols-12",
        tone === "ink" ? "border-ink-border" : "border-foreground",
        className,
      )}
    >
      <div className="md:col-span-3">
        <p
          className={cn(
            "font-mono text-[11px] uppercase tracking-label",
            tone === "ink" ? "text-ink-muted" : "text-muted-foreground",
          )}
        >
          <span className={tone === "ink" ? "text-ink-blue" : "text-primary"}>{index}</span>{" "}
          {label}
        </p>
      </div>
      <div className="md:col-span-9">
        <h2
          className={cn(
            "font-display text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.02]",
          )}
        >
          {heading}
        </h2>
        {children ? (
          <div
            className={cn(
              "mt-4 max-w-2xl text-[0.9375rem] leading-relaxed",
              tone === "ink" ? "text-ink-muted" : "text-muted-foreground",
            )}
          >
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}
