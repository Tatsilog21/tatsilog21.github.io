import { Link } from "react-router";
import { Copyright } from "@/components/site";
import { Brand } from "@/components/Brand";
import { business } from "@/content/business";
import { cn } from "@/lib/utils";

/** The footer: the mark, the booth's own hours, and one way to write to it. */
export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("border-t border-border bg-ink/50 text-ink-foreground backdrop-blur", className)}>
      <div className="mx-auto grid max-w-content gap-10 px-gutter py-section md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <Brand />
          <p className="mt-4 max-w-sm text-sm text-ink-muted">
            Two to eight photos, a look, a border, and the option to share the
            booth with someone far away. Everything you take stays in this browser.
          </p>
        </div>
        <div className="md:col-span-3">
          <h2 className="font-mono text-[11px] uppercase tracking-label text-ink-muted">
            Studio hours
          </h2>
          <dl className="mt-3 grid gap-1.5 text-sm">
            {business.studioHours.map((row) => (
              <div key={row.days} className="flex justify-between gap-4 border-b border-ink-border pb-1.5">
                <dt className="text-ink-muted">{row.days}</dt>
                <dd className="tabular-nums">{row.hours}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="md:col-span-4">
          <h2 className="font-mono text-[11px] uppercase tracking-label text-ink-muted">
            The booth
          </h2>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>
              <Link to="/booth" className="underline-offset-4 hover:underline">
                Take a strip
              </Link>
            </li>
            <li>
              <Link to="/pair" className="underline-offset-4 hover:underline">
                Pair with a partner
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="underline-offset-4 hover:underline">
                Saved strips
              </Link>
            </li>
            <li>
              <a
                href={`mailto:${business.email}`}
                className="underline-offset-4 hover:underline"
              >
                {business.email}
              </a>
            </li>
          </ul>
          <address className="mt-4 text-sm not-italic text-ink-muted">
            {business.address}
          </address>
        </div>
      </div>
      <div className="border-t border-ink-border">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-3 px-gutter py-5">
          <Copyright holder={business.name} className="text-ink-muted" />
          <p className="font-mono text-[11px] uppercase tracking-label text-ink-muted">
            Runs in your browser · nothing uploaded
          </p>
        </div>
      </div>
    </footer>
  );
}
