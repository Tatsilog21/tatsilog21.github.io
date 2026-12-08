import { Link } from "react-router";
import { cn } from "@/lib/utils";

/**
 * Solo or Pair, as one switch at the top of both booth pages — the only place
 * a visitor moves between the two, so there is one way to get to each.
 */
export function ModeSwitch({ mode }: { mode: "solo" | "pair" }) {
  const base = "flex min-h-11 items-center rounded-lg px-4 text-sm transition-colors";
  return (
    <nav aria-label="Booth mode" className="inline-flex gap-1 rounded-xl border border-ink-border bg-white/5 p-1 backdrop-blur">
      <Link
        to="/booth"
        aria-current={mode === "solo" ? "page" : undefined}
        className={cn(base, mode === "solo" ? "bg-primary text-primary-foreground shadow-[0_6px_20px_-6px_rgba(47,107,255,0.9)]" : "text-ink-foreground hover:bg-white/10")}
      >
        Solo
      </Link>
      <Link
        to="/pair"
        aria-current={mode === "pair" ? "page" : undefined}
        className={cn(base, mode === "pair" ? "bg-primary text-primary-foreground shadow-[0_6px_20px_-6px_rgba(47,107,255,0.9)]" : "text-ink-foreground hover:bg-white/10")}
      >
        Pair with a partner
      </Link>
    </nav>
  );
}
