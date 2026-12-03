import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type CopyrightProps = Omit<ComponentProps<"p">, "children"> & {
  /** Who holds it: the business's name. */
  holder: string;
  /** The year the business started, shown as a range up to this year. */
  since?: number;
};

/**
 * "© 2026 Nightshift", with the year read from the visitor's clock, so the
 * footer is never a year behind. Use it in the footer instead of typing a
 * year.
 */
export function Copyright({
  holder,
  since,
  className,
  ...props
}: CopyrightProps) {
  const year = new Date().getFullYear();
  const years =
    since !== undefined && since < year ? `${since}–${year}` : String(year);
  return (
    <p className={cn("text-sm text-muted-foreground", className)} {...props}>
      © {years} {holder}
    </p>
  );
}
