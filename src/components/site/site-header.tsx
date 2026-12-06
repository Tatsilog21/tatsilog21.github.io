import { useState } from "react";
import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  HEADER_MENU_LABEL,
  HEADER_MENU_TITLE,
  HEADER_NAV_LABEL,
  HOME_PATH,
} from "./constants";

/** One place the header links to: a route ("/menu"), an anchor ("#hours") or a URL. */
export type SiteNavLink = { href: string; label: string };

export type SiteHeaderProps = {
  /** The mark: `<Brand />`. It may shrink; it never pushes the links off the screen. */
  brand: ReactNode;
  /** Five or six at most. From `md` up they sit in a row; below it they move into the menu. */
  links: readonly SiteNavLink[];
  /** The one primary action ("Reserve"), drawn as a button, in the row and the menu. */
  action?: SiteNavLink;
  /** Pinned to the top while the page scrolls. */
  sticky?: boolean;
  /** Accessible name of the menu button, in the site's language. */
  menuLabel?: string;
  /** The menu sheet's title, in the site's language. */
  menuTitle?: string;
  /** Accessible name of the navigation, in the site's language. */
  navLabel?: string;
  /** The header bar (its ground, border, height). */
  className?: string;
  /** Each link in the desktop row. */
  linkClassName?: string;
  /** Each link in the phone menu (large, easy to tap). */
  sheetLinkClassName?: string;
};

const ROUTE_RE = /^\/(?!\/)/;

function HeaderLink({
  link,
  className,
  onNavigate,
}: {
  link: SiteNavLink;
  className?: string;
  onNavigate?: () => void;
}) {
  if (ROUTE_RE.test(link.href)) {
    return (
      <NavLink
        to={link.href}
        end={link.href === "/"}
        className={className}
        onClick={onNavigate}
      >
        {link.label}
      </NavLink>
    );
  }
  return (
    <a href={link.href} className={className} onClick={onNavigate}>
      {link.label}
    </a>
  );
}

/**
 * The site's top bar: the mark on the left, the links and one action on the
 * right from `md` up, and below `md` a menu button that opens a sheet holding
 * the same links (with a visible close, reachable by keyboard). The row never
 * shows on a phone, so a long name or a sixth link cannot push anything off
 * the screen. Style it through `className` and `linkClassName`; the active
 * route's link carries `aria-current="page"` (style it with
 * `aria-[current=page]:…`).
 */
export function SiteHeader({
  brand,
  links,
  action,
  sticky = false,
  menuLabel = HEADER_MENU_LABEL,
  menuTitle = HEADER_MENU_TITLE,
  navLabel = HEADER_NAV_LABEL,
  className,
  linkClassName,
  sheetLinkClassName,
}: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const rowLink = cn(
    "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground",
    linkClassName,
  );
  const sheetLink = cn(
    "block py-3 text-lg font-medium text-foreground",
    sheetLinkClassName,
  );

  return (
    <header
      data-site="header"
      className={cn(
        "z-40 border-b border-border bg-background",
        sticky ? "sticky top-0" : "relative",
        className,
      )}
    >
      <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-4 px-gutter">
        {/* The logo goes home from every page: the one way back a visitor
            expects. Pass the logo itself, not a link, or the links nest. */}
        <Link
          to={HOME_PATH}
          className="min-w-0 shrink rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {brand}
        </Link>
        <nav
          aria-label={navLabel}
          className="hidden shrink-0 items-center gap-6 md:flex"
        >
          {links.map((link) => (
            <HeaderLink key={link.href} link={link} className={rowLink} />
          ))}
          {action ? (
            <Button asChild size="sm">
              <HeaderLink link={action} />
            </Button>
          ) : null}
        </nav>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 md:hidden"
              aria-label={menuLabel}
            >
              <MenuIcon aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" aria-describedby={undefined}>
            <SheetTitle>{menuTitle}</SheetTitle>
            <nav aria-label={navLabel} className="flex flex-col">
              {links.map((link) => (
                <HeaderLink
                  key={link.href}
                  link={link}
                  className={sheetLink}
                  onNavigate={close}
                />
              ))}
            </nav>
            {action ? (
              <Button asChild className="mt-2">
                <HeaderLink link={action} onNavigate={close} />
              </Button>
            ) : null}
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
