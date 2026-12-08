import { Link } from "react-router";
import { cn } from "@/lib/utils";

/**
 * Solo or Pair, as one switch at the top of both booth pages — the only place
 * a visitor moves between the two, so there is one way to get to each.
 */
export function ModeSwitch({ mode }: { mode: "solo" | "pair" }) {
  const base = "flex min-h-11 items-center px-4 text-sm transition-colors";
  return (
    <nav aria-label="Booth mode" className="inline-grid grid-flow-col gap-px overflow-hidden rounded-xl bg-ink-border p-px [&>*]:rounded-none">
      <Link
        to="/booth"
        aria-current={mode === "solo" ? "page" : undefined}
        className={cn(base, mode === "solo" ? "bg-ink-foreground text-ink" : "bg-ink hover:bg-ink-border")}
      >
        Solo
      </Link>
      <Link
        to="/pair"
        aria-current={mode === "pair" ? "page" : undefined}
        className={cn(base, mode === "pair" ? "bg-ink-foreground text-ink" : "bg-ink hover:bg-ink-border")}
      >
        Pair with a partner
      </Link>
    </nav>
  );
}
