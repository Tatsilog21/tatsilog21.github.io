import { useState } from "react";
import { Link } from "react-router";
import { Seo } from "@/components/Seo";
import { Strip } from "@/components/booth/Strip";
import { business } from "@/content/business";
import type { Session } from "@/lib/booth";
import { formatTaken } from "@/lib/booth";
import { downloadStrip } from "@/lib/compose";
import { findFrameStyle } from "@/lib/looks";
import { loadSessions, removeSession } from "@/lib/sessions";

const buttonClass =
  "flex min-h-11 items-center justify-center border border-ink-border px-4 text-sm transition-colors hover:border-ink-foreground disabled:opacity-40";

export default function Gallery() {
  const [sessions, setSessions] = useState<Session[]>(() => loadSessions());
  const [notice, setNotice] = useState<string | null>(null);
  const [working, setWorking] = useState<string | null>(null);

  async function download(session: Session) {
    setWorking(session.id);
    setNotice(null);
    const ok = await downloadStrip(session);
    setWorking(null);
    if (!ok) setNotice("That strip couldn't be turned into a picture.");
  }

  function remove(session: Session) {
    if (!window.confirm(`Delete "${session.title}" from this device?`)) return;
    setSessions(removeSession(session.id));
  }

  return (
    <main id="main" className="min-h-[70dvh] bg-ink text-ink-foreground">
      <Seo
        title={`Saved strips | ${business.name}`}
        description="The photo strips you saved in this browser. Download any of them as a picture, or delete the ones you don't want."
      />
      <div className="mx-auto max-w-content px-gutter pb-16 pt-8 md:pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ink-border pb-3">
          <p className="font-mono text-[11px] uppercase tracking-label text-ink-muted">
            Saved on this device
          </p>
          <p className="font-mono text-[11px] uppercase tracking-label text-ink-muted">
            {sessions.length} {sessions.length === 1 ? "strip" : "strips"}
          </p>
        </div>
        <h1 className="mt-6 font-display text-3xl md:text-5xl">Saved strips</h1>
        <p className="mt-2 max-w-prose text-sm text-ink-muted">
          Strips live in this browser only. Clearing your site data removes them, so download the
          ones you want to keep. Press Edit to add stickers, text or a new border.
        </p>

        {notice ? (
          <p role="status" className="mt-4 border border-ink-border p-3 text-sm text-ink-muted">
            {notice}
          </p>
        ) : null}

        {sessions.length === 0 ? (
          <div className="mt-10 grid gap-4 border border-ink-border p-6">
            <p className="text-sm">Nothing saved yet.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/booth" className={buttonClass}>Take a strip</Link>
            </div>
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session) => (
              <li key={session.id} className="grid content-start gap-3 border border-ink-border p-4">
                <Strip
                  size="sm"
                  numbered={false}
                  frames={session.frames}
                  frameStyle={findFrameStyle(session.styleId)}
                  label={`${session.title}: ${session.frames.length} photos`}
                />
                <div>
                  <h2 className="font-display text-lg">{session.title}</h2>
                  <p className="font-mono text-[10px] uppercase tracking-label text-ink-muted">
                    {session.mode === "pair" ? "Pair" : "Solo"} · {formatTaken(session.takenAt)}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Link to={`/edit/${session.id}`} className={buttonClass}>
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => void download(session)}
                    disabled={working === session.id}
                    className={buttonClass}
                  >
                    {working === session.id ? "Preparing…" : "Download"}
                  </button>
                  <button type="button" onClick={() => remove(session)} className={buttonClass}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
