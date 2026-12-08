import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeftIcon, DownloadIcon, Share2Icon, Trash2Icon } from "lucide-react";
import { Seo } from "@/components/Seo";
import { Strip } from "@/components/booth/Strip";
import { PresetStrip } from "@/components/booth/PresetStrip";
import { BorderPicker } from "@/components/booth/BorderPicker";
import { demoFrameDataUrl } from "@/components/booth/DemoFrame";
import { business } from "@/content/business";
import type { Frame, FrameStyleId, PresetId, Session, Sticker, TextFontId } from "@/lib/booth";
import { formatTaken } from "@/lib/booth";
import { downloadStripWithPreview } from "@/lib/compose";
import {
  finalCols,
  findFrameStyle,
  findPreset,
  frameFilter,
  isEdited,
  stickerId,
  stickerStyle,
  textFonts,
} from "@/lib/looks";
import { findSession, trySaveSession } from "@/lib/sessions";
import { cn } from "@/lib/utils";

const EMOJI: Record<string, readonly string[]> = {
  Love: ["❤️", "💖", "💕", "😍", "🥰", "😘", "💋", "✨", "💫", "🌟"],
  Fun: ["😎", "🤪", "😜", "🥳", "🤩", "😂", "🤭", "🙌", "🔥", "💯"],
  Party: ["🎉", "🎈", "🎀", "🎁", "👑", "🕶️", "🎩", "🎤", "🍕", "🍦"],
  Cute: ["🐱", "🐶", "🐰", "🦋", "🌸", "🌈", "☁️", "⭐", "🍓", "🧸"],
};

const TEXT_COLORS = ["#ffffff", "#0b1533", "#1f5eff", "#ff4d8d", "#ffd23f", "#3ddc97"];

type TabId = "look" | "stickers" | "text" | "border";
const TABS: readonly { id: TabId; label: string }[] = [
  { id: "look", label: "Look" },
  { id: "stickers", label: "Stickers" },
  { id: "text", label: "Text" },
  { id: "border", label: "Border" },
];

const panelButton =
  "flex min-h-11 items-center justify-center gap-2 rounded-xl border border-ink-border bg-white/5 px-4 text-sm backdrop-blur transition-colors hover:border-ink-foreground hover:bg-white/10 disabled:opacity-40";
const labelClass = "font-mono text-[11px] uppercase tracking-label text-ink-muted";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export default function Edit() {
  const { id = "" } = useParams();
  const initial = useMemo(() => findSession(id), [id]);

  if (initial === undefined || initial.frames.length === 0) {
    return (
      <main id="main" className="min-h-[60dvh] text-ink-foreground">
        <Seo title={`Strip not found | ${business.name}`} description="That strip isn't saved on this device." />
        <div className="mx-auto max-w-content px-gutter py-16">
          <h1 className="font-display text-3xl md:text-5xl">That strip isn&rsquo;t here.</h1>
          <p className="mt-3 max-w-prose text-sm text-ink-muted">
            Strips are saved in the browser they were taken in. If you cleared your site data, or
            opened this link on another device, it can&rsquo;t be found.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/booth" className={panelButton}>
              Take a new strip
            </Link>
            <Link to="/gallery" className={panelButton}>
              See saved strips
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <Editor key={initial.id} initial={initial} />;
}

/** One photo, large, with its stickers. Drag a sticker to move it. */
function FrameCanvas({
  frame,
  selectedId,
  onSelect,
  onMove,
}: {
  frame: Frame;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onMove: (id: string, x: number, y: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  function point(event: ReactPointerEvent): { x: number; y: number } | null {
    const element = box.current;
    if (element === null) return null;
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    };
  }

  function down(event: ReactPointerEvent<HTMLElement>, sticker: Sticker) {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const p = point(event);
    drag.current = p === null ? null : { id: sticker.id, dx: sticker.x - p.x, dy: sticker.y - p.y };
    onSelect(sticker.id);
  }

  function move(event: ReactPointerEvent<HTMLElement>, sticker: Sticker) {
    const current = drag.current;
    if (current === null || current.id !== sticker.id) return;
    const p = point(event);
    if (p === null) return;
    onMove(sticker.id, clamp(p.x + current.dx, 0, 1), clamp(p.y + current.dy, 0, 1));
  }

  return (
    <div
      ref={box}
      onPointerDown={() => onSelect(null)}
      className={cn(
        "@container relative w-full touch-pan-y select-none overflow-hidden rounded-xl border border-ink-border bg-ink",
        frame.wide === true ? "aspect-8/5" : "aspect-4/5",
      )}
    >
      <img
        src={frame.src ?? demoFrameDataUrl(frame.presetId)}
        alt="The photo you are editing"
        draggable={false}
        className="absolute inset-0 size-full object-cover"
        style={{ filter: frameFilter(frame) }}
      />
      {frame.stickers?.map((sticker) => {
        const selected = sticker.id === selectedId;
        return (
          <span
            key={sticker.id}
            role="button"
            tabIndex={0}
            aria-label={`${sticker.kind === "text" ? "Text" : "Sticker"} ${sticker.value}. Drag to move.`}
            aria-pressed={selected}
            onPointerDown={(event) => down(event, sticker)}
            onPointerMove={(event) => move(event, sticker)}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 0.05 : 0.01;
              if (event.key === "ArrowLeft") onMove(sticker.id, clamp(sticker.x - step, 0, 1), sticker.y);
              else if (event.key === "ArrowRight") onMove(sticker.id, clamp(sticker.x + step, 0, 1), sticker.y);
              else if (event.key === "ArrowUp") onMove(sticker.id, sticker.x, clamp(sticker.y - step, 0, 1));
              else if (event.key === "ArrowDown") onMove(sticker.id, sticker.x, clamp(sticker.y + step, 0, 1));
              else return;
              event.preventDefault();
            }}
            onFocus={() => onSelect(sticker.id)}
            className="cursor-grab touch-none active:cursor-grabbing"
            style={{
              ...stickerStyle(sticker),
              padding: "0.12em",
              outline: selected ? "2px dashed #ffffff" : undefined,
              outlineOffset: "2px",
            }}
          >
            {sticker.value}
          </span>
        );
      })}
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  display: string;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="flex items-baseline justify-between gap-3">
        <span className={labelClass}>{label}</span>
        <span className="font-mono text-[11px] tabular-nums text-ink-muted">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-11 w-full accent-[var(--primary)]"
      />
    </label>
  );
}

const SPARKS = Array.from({ length: 12 }, (_, i) => ({
  left: `${8 + i * 7.5}%`,
  x: `${(i % 2 === 0 ? -1 : 1) * (8 + (i % 5) * 7)}px`,
  delay: `${0.5 + (i % 6) * 0.12}s`,
}));

/** The saved picture slides out of a glowing slot, with a little sparkle. */
function PrintedStrip({ url, onClose }: { url: string; onClose: () => void }) {
  /* Phones can hand the picture straight to Messenger, Instagram and the like. */
  const [shareFile, setShareFile] = useState<File | null>(null);
  useEffect(() => {
    let alive = true;
    void fetch(url)
      .then((response) => response.blob())
      .then((blob) => {
        const file = new File([blob], "photo-strip.png", { type: blob.type || "image/png" });
        if (alive && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
          setShareFile(file);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [url]);

  async function share() {
    if (shareFile === null) return;
    try {
      await navigator.share({ files: [shareFile], title: "My photo strip" });
    } catch {
      /* They closed the share sheet. */
    }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your photo strip is saved"
      className="fixed inset-0 z-[70] grid place-items-center p-6"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default rounded-none bg-ink/80 backdrop-blur-md"
      />
      <div className="fade-up relative w-full max-w-sm text-center">
        <div
          aria-hidden="true"
          className="print-glow pointer-events-none absolute left-1/2 top-4 size-72 -translate-x-1/2 rounded-full bg-primary/50 blur-3xl"
        />
        <div className="relative">
          <div className="print-slot mx-auto w-64 max-w-full" aria-hidden="true" />
          <div className="print-window mx-auto -mt-px flex w-fit max-w-full justify-center">
            <img
              src={url}
              alt="Your finished photo strip"
              className="print-strip block max-h-[52vh] w-auto max-w-full rounded-b-lg"
            />
          </div>
          {SPARKS.map((spark, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="spark"
              style={
                {
                  left: spark.left,
                  top: "55%",
                  "--x": spark.x,
                  "--d": spark.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <p className="fade-up mt-2 font-display text-2xl" style={{ animationDelay: "1.1s" }}>
          Saved to your device
        </p>
        <p className="fade-up mt-1 text-sm text-ink-muted" style={{ animationDelay: "1.25s" }}>
          Check your downloads or photos. Your strip also stays under Saved strips.
        </p>
        <div className="fade-up mt-5 flex flex-wrap justify-center gap-3" style={{ animationDelay: "1.4s" }}>
          {shareFile !== null ? (
            <button
              type="button"
              onClick={() => void share()}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-ink-border bg-white/5 px-6 text-sm backdrop-blur hover:bg-white/10"
            >
              <Share2Icon className="size-4" aria-hidden="true" />
              Share
            </button>
          ) : null}
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="glow inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-8 text-sm font-medium text-primary-foreground"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

/** `onClose` is set when the editor is shown on top of a live booth (pair mode):
    it then closes back to the booth instead of navigating away, so the pairing stays up. */
export function Editor({
  initial,
  onClose,
  header,
}: {
  initial: Session;
  onClose?: () => void;
  /** The booth's own top bar, so editing reads as one more step of the same page. */
  header?: React.ReactNode;
}) {
  const [session, setSession] = useState<Session>(initial);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("look");
  const [saveState, setSaveState] = useState<"saved" | "saving" | "full">("saved");
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  /* The finished picture, shown with a "printing out" animation after a save. */
  const [printed, setPrinted] = useState<string | null>(null);
  const [emojiGroup, setEmojiGroup] = useState<string>("Love");
  const [draftText, setDraftText] = useState("");
  const [textFont, setTextFont] = useState<TextFontId>("bold");
  const [textColor, setTextColor] = useState("#ffffff");

  const latest = useRef(session);
  const dirty = useRef(false);

  const frames = session.frames;
  const frame = frames[Math.min(index, frames.length - 1)];
  const frameIndex = Math.min(index, frames.length - 1);
  const style = findFrameStyle(session.styleId);
  const stickers = frame.stickers ?? [];
  const selected = stickers.find((sticker) => sticker.id === selectedId) ?? null;
  const preset = findPreset(frame.presetId);
  const cols = finalCols(frames.length);

  /* Every change is saved a moment after the last one; leaving flushes it. */
  function flush() {
    if (!dirty.current) return;
    const current = latest.current;
    const ok = trySaveSession({ ...current, edited: current.frames.filter(isEdited).length });
    dirty.current = !ok;
    setSaveState(ok ? "saved" : "full");
  }

  useEffect(() => {
    latest.current = session;
    if (session === initial) return;
    dirty.current = true;
    setSaveState("saving");
    const timer = window.setTimeout(flush, 600);
    return () => window.clearTimeout(timer);
    // flush only reads refs, so it is safe to leave out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, initial]);

  useEffect(
    () => () => {
      flush();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  function updateSession(patch: Partial<Session>) {
    setSession((current) => ({ ...current, ...patch }));
  }

  function updateFrame(at: number, patch: (current: Frame) => Partial<Frame>) {
    setSession((current) => ({
      ...current,
      frames: current.frames.map((item, position) =>
        position === at ? { ...item, ...patch(item) } : item,
      ),
    }));
  }

  function selectFrame(next: number) {
    setIndex(next);
    setSelectedId(null);
  }

  function addSticker(partial: Pick<Sticker, "kind" | "value" | "size"> & Partial<Sticker>) {
    const sticker: Sticker = {
      id: stickerId(),
      x: 0.3 + Math.random() * 0.4,
      y: 0.3 + Math.random() * 0.4,
      rotate: 0,
      ...partial,
    };
    updateFrame(frameIndex, (current) => ({ stickers: [...(current.stickers ?? []), sticker] }));
    setSelectedId(sticker.id);
  }

  function patchSticker(id: string, patch: Partial<Sticker>) {
    updateFrame(frameIndex, (current) => ({
      stickers: (current.stickers ?? []).map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  function removeSticker(id: string) {
    updateFrame(frameIndex, (current) => ({
      stickers: (current.stickers ?? []).filter((item) => item.id !== id),
    }));
    setSelectedId(null);
  }

  function copyToAll(sticker: Sticker) {
    setSession((current) => ({
      ...current,
      frames: current.frames.map((item, position) =>
        position === frameIndex
          ? item
          : { ...item, stickers: [...(item.stickers ?? []), { ...sticker, id: stickerId() }] },
      ),
    }));
  }

  function applyLookToAll(presetId: PresetId) {
    setSession((current) => ({
      ...current,
      frames: current.frames.map((item) => ({ ...item, presetId })),
    }));
  }

  async function download() {
    setDownloading(true);
    setDownloadError(false);
    flush();
    const preview = await downloadStripWithPreview(latest.current);
    setDownloading(false);
    setDownloadError(preview === null);
    if (preview !== null) setPrinted(preview);
  }

  function closePrinted() {
    setPrinted((url) => {
      if (url !== null) URL.revokeObjectURL(url);
      return null;
    });
  }

  const footerText = `${session.title.toUpperCase()} · ${formatTaken(session.takenAt)}`;
  const saveLabel =
    saveState === "saving"
      ? "Saving…"
      : saveState === "full"
        ? "Not saved: this browser is full"
        : "Saved on this device";

  return (
    <main id={onClose === undefined ? "main" : "editor-main"} className="text-ink-foreground">
      <Seo
        title={`Edit your strip | ${business.name}`}
        description="Change the look of each photo, add stickers and text, pick a border, and download your photo strip."
      />

      <div className="fade-up mx-auto max-w-content px-gutter pb-16 pt-6 md:pt-8">
        {header !== undefined ? <div className="mb-6">{header}</div> : null}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-border pb-4">
          <div className="grid gap-1">
            {onClose !== undefined ? (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-label text-ink-muted hover:text-ink-foreground"
              >
                <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                Back to the camera
              </button>
            ) : (
              <Link
                to="/gallery"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-label text-ink-muted hover:text-ink-foreground"
              >
                <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                Saved strips
              </Link>
            )}
            <h1 className="font-display text-2xl md:text-3xl">Edit your strip</h1>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span
              role="status"
              className={cn(
                "font-mono text-[11px] uppercase tracking-label",
                saveState === "full" ? "text-ink-foreground" : "text-ink-muted",
              )}
            >
              {saveLabel}
            </span>
            <button
              type="button"
              onClick={() => void download()}
              disabled={downloading}
              className="glow flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-medium text-primary-foreground disabled:opacity-60"
            >
              <DownloadIcon className="size-4" aria-hidden="true" />
              {downloading ? "Preparing…" : "Download picture"}
            </button>
          </div>
        </div>
        {printed !== null ? <PrintedStrip url={printed} onClose={closePrinted} /> : null}
        {downloadError ? (
          <p role="alert" className="glass mt-3 p-3 text-sm">
            That strip couldn&rsquo;t be turned into a picture. Try again.
          </p>
        ) : null}

        <div className="grid gap-8 pt-6 md:grid-cols-12">
          {/* The finished strip, always in view on a wide screen. */}
          <aside className="hidden md:col-span-3 md:block" aria-label="Your whole strip">
            <div className="sticky top-20 grid gap-2">
              <h2 className={labelClass}>Whole strip · tap a photo</h2>
              <Strip
                layout="final"
                size="sm"
                frames={frames}
                frameStyle={style}
                selected={frameIndex}
                onSelect={selectFrame}
                footer={session.footer === false ? undefined : footerText}
                className={cn("w-full", cols === 1 ? "max-w-[10rem]" : "max-w-[16rem]")}
                label={`Your strip, ${frames.length} photos`}
              />
            </div>
          </aside>

          {/* The photo being edited. */}
          <div className="grid content-start gap-4 md:col-span-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className={labelClass}>
                Photo {frameIndex + 1} of {frames.length}
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="min-h-9 border border-ink-border px-3 text-sm hover:border-ink-foreground disabled:opacity-40"
                  disabled={frameIndex === 0}
                  onClick={() => selectFrame(frameIndex - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="min-h-9 border border-ink-border px-3 text-sm hover:border-ink-foreground disabled:opacity-40"
                  disabled={frameIndex === frames.length - 1}
                  onClick={() => selectFrame(frameIndex + 1)}
                >
                  Next
                </button>
              </div>
            </div>

            <FrameCanvas
              frame={frame}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onMove={(id, x, y) => patchSticker(id, { x, y })}
            />

            {/* Phones: the photos as a row to tap, in place of the side strip. */}
            <div className="md:hidden">
              <Strip
                size="sm"
                numbered={false}
                frames={frames}
                frameStyle={style}
                selected={frameIndex}
                onSelect={selectFrame}
                label={`Your strip, ${frames.length} photos. Tap one to edit it.`}
              />
            </div>

            {selected !== null ? (
              <div className="grid gap-3 border border-ink-border p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className={labelClass}>
                    Selected · <span className="text-ink-foreground">{selected.value}</span>
                  </h2>
                  <span className="text-xs text-ink-muted">Drag it on the photo to move it</span>
                </div>
                <Slider
                  label="Size"
                  value={selected.size}
                  min={0.04}
                  max={0.6}
                  step={0.01}
                  display={`${Math.round(selected.size * 100)}%`}
                  onChange={(size) => patchSticker(selected.id, { size })}
                />
                <Slider
                  label="Turn"
                  value={selected.rotate}
                  min={-180}
                  max={180}
                  step={1}
                  display={`${selected.rotate}°`}
                  onChange={(rotate) => patchSticker(selected.id, { rotate })}
                />
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => copyToAll(selected)} className={panelButton}>
                    Copy to every photo
                  </button>
                  <button type="button" onClick={() => removeSticker(selected.id)} className={panelButton}>
                    <Trash2Icon className="size-4" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* The tools. */}
          <div className="grid content-start gap-4 md:col-span-4">
            <div role="tablist" aria-label="Editing tools" className="grid grid-cols-4 gap-1 rounded-xl border border-ink-border bg-white/5 p-1 backdrop-blur">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={tab === item.id}
                  aria-controls={`panel-${item.id}`}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "min-h-11 rounded-lg px-2 text-sm transition-colors",
                    tab === item.id
                      ? "bg-primary text-primary-foreground shadow-[0_6px_20px_-6px_rgba(47,107,255,0.9)]"
                      : "text-ink-foreground hover:bg-white/10",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab === "look" ? (
              <div id="panel-look" role="tabpanel" aria-labelledby="tab-look" className="grid gap-5">
                <div className="grid gap-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className={labelClass}>Look for photo {frameIndex + 1}</h2>
                    <span className="font-mono text-[10px] uppercase tracking-label">{preset.name}</span>
                  </div>
                  <PresetStrip
                    label="Choose a look for this photo"
                    value={frame.presetId}
                    onSelect={(presetId) => updateFrame(frameIndex, () => ({ presetId }))}
                  />
                  <button type="button" onClick={() => applyLookToAll(frame.presetId)} className={panelButton}>
                    Use this look on every photo
                  </button>
                </div>
                <Slider
                  label="Brightness"
                  value={frame.brightness ?? 0}
                  min={-1}
                  max={1}
                  step={0.05}
                  display={`${Math.round((frame.brightness ?? 0) * 100)}`}
                  onChange={(brightness) => updateFrame(frameIndex, () => ({ brightness }))}
                />
                <Slider
                  label="Contrast"
                  value={frame.contrast ?? 0}
                  min={-1}
                  max={1}
                  step={0.05}
                  display={`${Math.round((frame.contrast ?? 0) * 100)}`}
                  onChange={(contrast) => updateFrame(frameIndex, () => ({ contrast }))}
                />
                <button
                  type="button"
                  disabled={(frame.brightness ?? 0) === 0 && (frame.contrast ?? 0) === 0}
                  onClick={() => updateFrame(frameIndex, () => ({ brightness: 0, contrast: 0 }))}
                  className={panelButton}
                >
                  Reset brightness and contrast
                </button>
              </div>
            ) : null}

            {tab === "stickers" ? (
              <div id="panel-stickers" role="tabpanel" aria-labelledby="tab-stickers" className="grid gap-3">
                <h2 className={labelClass}>Tap one to add it to photo {frameIndex + 1}</h2>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(EMOJI).map((group) => (
                    <button
                      key={group}
                      type="button"
                      aria-pressed={group === emojiGroup}
                      onClick={() => setEmojiGroup(group)}
                      className={cn(
                        "min-h-9 border px-3 text-sm",
                        group === emojiGroup
                          ? "border-ink-foreground bg-ink-border"
                          : "border-ink-border hover:border-ink-muted",
                      )}
                    >
                      {group}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {(EMOJI[emojiGroup] ?? []).map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      aria-label={`Add ${emoji}`}
                      onClick={() => addSticker({ kind: "emoji", value: emoji, size: 0.22 })}
                      className="grid aspect-square place-items-center border border-ink-border text-3xl hover:border-ink-foreground"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {tab === "text" ? (
              <div id="panel-text" role="tabpanel" aria-labelledby="tab-text" className="grid gap-4">
                {selected !== null && selected.kind === "text" ? (
                  <label className="grid gap-1.5">
                    <span className={labelClass}>Edit the selected text</span>
                    <input
                      type="text"
                      value={selected.value}
                      maxLength={40}
                      onChange={(event) => patchSticker(selected.id, { value: event.target.value })}
                      className="min-h-11 w-full border border-ink-border bg-transparent px-3 text-sm focus:border-ink-foreground focus:outline-none"
                    />
                  </label>
                ) : (
                  <form
                    className="grid gap-1.5"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const value = draftText.trim();
                      if (value === "") return;
                      addSticker({ kind: "text", value, size: 0.1, color: textColor, font: textFont });
                      setDraftText("");
                    }}
                  >
                    <label htmlFor="new-text" className={labelClass}>
                      Write something on photo {frameIndex + 1}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="new-text"
                        type="text"
                        value={draftText}
                        maxLength={40}
                        placeholder="Best night ever"
                        onChange={(event) => setDraftText(event.target.value)}
                        className="min-h-11 w-full border border-ink-border bg-transparent px-3 text-sm placeholder:text-ink-muted focus:border-ink-foreground focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={draftText.trim() === ""}
                        className="min-h-11 shrink-0 border border-ink-foreground px-4 text-sm hover:bg-ink-border disabled:opacity-40"
                      >
                        Add
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid gap-2">
                  <h2 className={labelClass}>Style</h2>
                  <div className="grid grid-cols-4 gap-1.5">
                    {textFonts.map((font) => {
                      const active =
                        selected !== null && selected.kind === "text"
                          ? (selected.font ?? "bold") === font.id
                          : textFont === font.id;
                      return (
                        <button
                          key={font.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setTextFont(font.id);
                            if (selected !== null && selected.kind === "text") {
                              patchSticker(selected.id, { font: font.id });
                            }
                          }}
                          className={cn(
                            "min-h-11 border px-1 text-base",
                            active ? "border-ink-foreground bg-ink-border" : "border-ink-border hover:border-ink-muted",
                          )}
                          style={{
                            fontFamily: font.family,
                            fontWeight: font.weight,
                            fontStyle: font.italic ? "italic" : "normal",
                          }}
                        >
                          Aa
                          <span className="sr-only"> {font.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-2">
                  <h2 className={labelClass}>Colour</h2>
                  <div className="flex flex-wrap gap-2">
                    {TEXT_COLORS.map((color) => {
                      const active =
                        selected !== null && selected.kind === "text"
                          ? (selected.color ?? "#ffffff") === color
                          : textColor === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          aria-pressed={active}
                          aria-label={`Text colour ${color}`}
                          onClick={() => {
                            setTextColor(color);
                            if (selected !== null && selected.kind === "text") {
                              patchSticker(selected.id, { color });
                            }
                          }}
                          className={cn(
                            "size-11 border-2",
                            active ? "border-ink-foreground" : "border-ink-border hover:border-ink-muted",
                          )}
                          style={{ backgroundColor: color }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {tab === "border" ? (
              <div id="panel-border" role="tabpanel" aria-labelledby="tab-border" className="grid gap-5">
                <div className="grid gap-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className={labelClass}>Border</h2>
                    <span className="font-mono text-[10px] uppercase tracking-label">{style.name}</span>
                  </div>
                  <BorderPicker
                    label="Choose a border"
                    value={style.id}
                    onSelect={(styleId: FrameStyleId) => updateSession({ styleId })}
                  />
                </div>
                <label className="grid gap-1.5">
                  <span className={labelClass}>Title</span>
                  <input
                    type="text"
                    value={session.title}
                    maxLength={40}
                    onChange={(event) => updateSession({ title: event.target.value })}
                    className="min-h-11 w-full border border-ink-border bg-transparent px-3 text-sm focus:border-ink-foreground focus:outline-none"
                  />
                </label>
                <label className="flex min-h-11 items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={session.footer !== false}
                    onChange={(event) => updateSession({ footer: event.target.checked })}
                    className="size-5 accent-[var(--primary)]"
                  />
                  Print the title and date under the strip
                </label>
              </div>
            ) : null}

            <div className="grid gap-2 border-t border-ink-border pt-4">
              {onClose !== undefined ? (
                <button type="button" onClick={onClose} className={panelButton}>
                  Back to the camera
                </button>
              ) : (
                <Link to="/booth" className={panelButton}>
                  Take another strip
                </Link>
              )}
              <p className="text-xs text-ink-muted">
                Your edits save on this device as you go. Download to keep the picture.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
