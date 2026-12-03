/*
  Saved sessions and the live draft, kept in this browser's localStorage.
  There is no server: a session saved here is saved on this device only, and
  the pages that show them say so. Every read is defensive because storage can
  be disabled, full, or hold data from an older shape.
*/
import { frameStyles, framesPerStrip, presets, stripSizes } from "@/content/business";
import type { Frame, FrameStyleId, PresetId, Session, SessionMode } from "./booth";
import { sessionId } from "./booth";

const SESSIONS_KEY = "bluehour.sessions.v1";
const DRAFT_KEY = "bluehour.draft.v1";
const PREFS_KEY = "bluehour.prefs.v1";

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isPresetId(value: unknown): value is PresetId {
  return presets.some((preset) => preset.id === value);
}

function isFrame(value: unknown): value is Frame {
  if (typeof value !== "object" || value === null) return false;
  const frame = value as Record<string, unknown>;
  return (
    typeof frame.id === "string" &&
    isPresetId(frame.presetId) &&
    (frame.stickers === undefined || Array.isArray(frame.stickers))
  );
}

function isSession(value: unknown): value is Session {
  if (typeof value !== "object" || value === null) return false;
  const session = value as Record<string, unknown>;
  return (
    typeof session.id === "string" &&
    typeof session.title === "string" &&
    typeof session.takenAt === "number" &&
    Array.isArray(session.frames) &&
    session.frames.every(isFrame)
  );
}

/** Every saved session, newest first. */
export function loadSessions(): Session[] {
  const stored = safeRead<unknown>(SESSIONS_KEY, []);
  if (!Array.isArray(stored)) return [];
  return stored
    .filter(isSession)
    .map((session) => ({ ...session, edited: session.edited ?? 0 }))
    .sort((a, b) => b.takenAt - a.takenAt);
}

/** Replaces the stored list. Returns false when the browser refused to write. */
export function saveSessions(sessions: readonly Session[]): boolean {
  return safeWrite(SESSIONS_KEY, sessions);
}

export function findSession(id: string): Session | undefined {
  return loadSessions().find((session) => session.id === id);
}

export function removeSession(id: string): Session[] {
  const next = loadSessions().filter((session) => session.id !== id);
  saveSessions(next);
  return next;
}

/** Adds a session (or replaces one with the same id) and returns the new list. */
export function putSession(session: Session): Session[] {
  const others = loadSessions().filter((item) => item.id !== session.id);
  const next = [session, ...others].sort((a, b) => b.takenAt - a.takenAt);
  saveSessions(next);
  return next;
}

/** Like putSession, but says whether the browser accepted it (storage can be full). */
export function trySaveSession(session: Session): boolean {
  const others = loadSessions().filter((item) => item.id !== session.id);
  const next = [session, ...others].sort((a, b) => b.takenAt - a.takenAt);
  return saveSessions(next);
}

/** What the editor changes on a frame, merged into the saved copy. */
export function patchSession(
  id: string,
  patch: Partial<Pick<Session, "title" | "frames" | "edited">>,
): Session | undefined {
  const current = findSession(id);
  if (current === undefined) return undefined;
  const next = { ...current, ...patch };
  putSession(next);
  return next;
}

// -- What the visitor last chose, so the booth opens the way they left it --

export type Prefs = {
  count: number;
  presetId: PresetId;
  styleId: FrameStyleId;
};

export function loadPrefs(): Prefs {
  const stored = safeRead<unknown>(PREFS_KEY, null);
  const raw = typeof stored === "object" && stored !== null ? (stored as Record<string, unknown>) : {};
  return {
    count: typeof raw.count === "number" && stripSizes.includes(raw.count) ? raw.count : framesPerStrip,
    presetId: isPresetId(raw.presetId) ? raw.presetId : "bluehour",
    styleId: frameStyles.some((style) => style.id === raw.styleId)
      ? (raw.styleId as FrameStyleId)
      : "classic",
  };
}

export function savePrefs(prefs: Prefs): void {
  safeWrite(PREFS_KEY, prefs);
}

// -- The live draft, so a session survives a reload mid-booth --

export type Draft = {
  mode: SessionMode;
  presetId: PresetId;
  names: [string, string];
  frames: Frame[];
};

export function loadDraft(): Draft | null {
  const stored = safeRead<unknown>(DRAFT_KEY, null);
  if (typeof stored !== "object" || stored === null) return null;
  const draft = stored as Record<string, unknown>;
  if (draft.mode !== "solo" && draft.mode !== "pair") return null;
  return {
    mode: draft.mode,
    presetId: isPresetId(draft.presetId) ? draft.presetId : "bluehour",
    names: Array.isArray(draft.names) && draft.names.length === 2
      ? [String(draft.names[0]), String(draft.names[1])]
      : ["", ""],
    frames: Array.isArray(draft.frames) ? draft.frames.filter(isFrame) : [],
  };
}

export function saveDraft(draft: Draft | null): void {
  if (draft === null) {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Nothing to do: the draft simply stays.
      }
    }
    return;
  }
  safeWrite(DRAFT_KEY, draft);
}

/** The title a new session gets from the mode and the names entered. */
export function sessionTitle(mode: SessionMode, names: [string, string]): string {
  const [first, second] = names.map((name) => name.trim());
  if (mode === "pair") {
    if (first !== "" && second !== "") return `${first} & ${second}`;
    if (first !== "") return `${first} + a partner`;
    return "A pair session";
  }
  return first === "" ? "A solo session" : first;
}

/** The empty frame slots a session of this mode can hold. */
export function shotCount(mode: SessionMode): number {
  return mode === "pair" ? framesPerStrip * 2 : framesPerStrip;
}

/** A new, unsaved session shell for the next strip. */
export function newSessionShell(
  mode: SessionMode,
  names: [string, string],
  frames: Frame[],
): Session {
  return {
    id: sessionId(),
    title: sessionTitle(mode, names),
    mode,
    takenAt: Date.now(),
    frames: frames.slice(0, framesPerStrip),
    edited: 0,
  };
}
