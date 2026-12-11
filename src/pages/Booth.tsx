import { useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon, PencilIcon, SparklesIcon } from "lucide-react";
import { Seo } from "@/components/Seo";
import { MiniStrip, Strip } from "@/components/booth/Strip";
import { DemoFrame } from "@/components/booth/DemoFrame";
import { PresetStrip } from "@/components/booth/PresetStrip";
import { BorderPicker } from "@/components/booth/BorderPicker";
import { CountPicker } from "@/components/booth/CountPicker";
import { ModeSwitch } from "@/components/booth/ModeSwitch";
import { Steps } from "@/components/booth/Steps";
import { CaptureControls } from "@/components/booth/CaptureControls";
import { useLook } from "@/components/booth/booth-state";
import { business, countdownSeconds, poses } from "@/content/business";
import { cn } from "@/lib/utils";
import type { Frame, Session } from "@/lib/booth";
import { findFrameStyle, findPreset } from "@/lib/looks";
import { findSession, trySaveSession } from "@/lib/sessions";
import { Editor } from "@/pages/Edit";
import { grabFrame } from "@/lib/compose";
import { useCamera } from "@/lib/useCamera";

function emptyFrames(count: number): (Frame | null)[] {
  return Array.from({ length: count }, () => null);
}

export default function Booth() {
  const { presetId, count, setCount, styleId } = useLook();
  const videoRef = useRef<HTMLVideoElement>(null);
  const camera = useCamera(videoRef);

  const [frames, setFrames] = useState<(Frame | null)[]>(() => emptyFrames(count));
  const [countdown, setCountdown] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  /* Bumped each time a photo is taken, to play the shutter flash. */
  const [flashKey, setFlashKey] = useState(0);
  /* On a phone, a swipe during the countdown must not scroll the page away. */
  const counting = countdown !== null;
  useEffect(() => {
    if (!counting || !window.matchMedia("(pointer: coarse)").matches) return;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = before;
    };
  }, [counting]);
  /* Editing happens right here on the booth page: the editor takes the place of the camera view. */
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingSession = useMemo(
    () => (editingId === null ? undefined : findSession(editingId)),
    [editingId],
  );
  const savedRef = useRef<{ id: string; key: string } | null>(null);
  useEffect(() => {
    if (editingId !== null) window.scrollTo({ top: 0 });
  }, [editingId]);
  const timer = useRef<number | null>(null);
  /* True from the press of the shutter until the photo is taken: a double tap can't start two countdowns. */
  const shooting = useRef(false);
  const framesRef = useRef(frames);
  useEffect(() => {
    framesRef.current = frames;
  }, [frames]);

  /* A strip can't change size half way: picking another size starts it again. */
  useEffect(() => {
    setFrames(emptyFrames(count));
  }, [count]);

  const taken = frames.filter((frame): frame is Frame => frame !== null);
  const remaining = count - taken.length;
  const preset = findPreset(presetId);
  const frameStyle = findFrameStyle(styleId);
  const step = taken.length === 0 ? 1 : remaining > 0 ? 2 : 3;

  /* A countdown belongs to the page: leaving it must stop the clock. */
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  /* However it happened, a full strip never keeps a countdown on screen. */
  useEffect(() => {
    if (remaining === 0 && countdown !== null) {
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
      shooting.current = false;
      setCountdown(null);
    }
  }, [remaining, countdown]);

  /* Once the last photo is in, the strip opens for editing right here, without another press. */
  useEffect(() => {
    if (remaining !== 0 || count < 1 || editingId !== null) return;
    const opening = window.setTimeout(() => finish(), 1300);
    return () => window.clearTimeout(opening);
    // Only a change in how many photos are left should restart this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  function capture() {
    if (shooting.current || countdown !== null || busy || remaining === 0) return;
    shooting.current = true;
    setNotice(null);
    setCountdown(countdownSeconds);
    let left = countdownSeconds;
    const tick = () => {
      left -= 1;
      if (left > 0) {
        setCountdown(left);
        timer.current = window.setTimeout(tick, 1000);
        return;
      }
      timer.current = null;
      shooting.current = false;
      setCountdown(null);
      /* The photo is taken now, when the clock reaches zero. */
      const src = camera.status === "live" ? grabFrame(videoRef.current) : null;
      if (src === null) {
        setNotice(
          "No camera frame was available, so this slot has a demo frame. Everything else works the same.",
        );
      }
      const index = framesRef.current.findIndex((frame) => frame === null);
      if (index === -1) return;
      const frame: Frame = {
        id: `${Date.now()}-${index}`,
        presetId,
        src,
      };
      setFrames((current) => {
        const next = [...current];
        next[index] = frame;
        return next;
      });
      setFlashKey((key) => key + 1);
    };
    timer.current = window.setTimeout(tick, 1000);
  }

  function clear() {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    shooting.current = false;
    setCountdown(null);
    setFrames(emptyFrames(count));
    setNotice(null);
  }

  /** Saves the strip and opens it in the editor, where it can be decorated and downloaded. */
  function finish() {
    if (taken.length === 0) {
      setNotice("Take at least one photo first.");
      return;
    }
    /* Pressing Done again for the same strip reopens it instead of saving a copy. */
    const key = taken.map((frame) => frame.id).join(",");
    const previous = savedRef.current;
    if (previous !== null && previous.key === key && findSession(previous.id) !== undefined) {
      setEditingId(previous.id);
      return;
    }
    setBusy(true);
    const session: Session = {
      id: `s${Date.now().toString(36)}`,
      title: "Solo strip",
      mode: "solo",
      takenAt: Date.now(),
      frames: taken,
      edited: 0,
      styleId,
    };
    const ok = trySaveSession(session);
    setBusy(false);
    if (!ok) {
      setNotice(
        "This browser has no room left to save the strip. Delete some old strips under Saved and try again.",
      );
      return;
    }
    savedRef.current = { id: session.id, key };
    setEditingId(session.id);
  }

  const locked = taken.length > 0 || countdown !== null;

  const promptText =
    remaining === 0
      ? "Strip full. Press Done to edit it, or Clear to start again."
      : poses[(count - remaining) % poses.length];

  return (
    <>
    <main id="main" className={cn("text-ink-foreground", editingId !== null && "hidden")}>
      <Seo
        title={`The booth: take a photo strip | ${business.name}`}
        description="Pick 2, 4, 6 or 8 photos, a look and a border, take them with a countdown, then add stickers and text and download the strip."
      />

      <div className="mx-auto max-w-content px-gutter pb-12 pt-6 md:pt-8">
        <h1 className="sr-only">Take a photo strip</h1>

        {/* One bar: which booth, how many photos, where you are. */}
        <div className="glass fade-up grid gap-4 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ModeSwitch mode="solo" />
            <Steps labels={["Set up", "Shoot", "Edit & save"]} current={step} />
          </div>
          <CountPicker
            value={count}
            onChange={setCount}
            disabled={locked}
            hint={locked ? "Clear the strip to change this." : undefined}
          />
        </div>

        <div className="grid gap-8 pt-6 md:grid-cols-12 md:gap-8">
          {/* The camera and the one thing to press. */}
          <div className="fade-up md:col-span-7" style={{ animationDelay: "80ms" }}>
            <div
              className={cn(
                "relative overflow-hidden rounded-2xl border border-ink-border bg-ink",
                camera.status === "live" && "live-ring",
              )}
            >
              <div className="relative aspect-4/5 w-full overflow-hidden sm:aspect-4/3">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  aria-label="Camera preview, mirrored"
                  className={cn(
                    "absolute inset-0 size-full scale-x-[-1] object-cover",
                    camera.status !== "live" && "invisible",
                  )}
                  style={{ filter: preset.filter }}
                />
                {camera.status !== "live" ? (
                  <DemoFrame presetId={presetId} className="absolute inset-0 size-full" />
                ) : null}

                {camera.status === "live" ? (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-4">
                    <span className="absolute left-0 top-0 size-6 rounded-tl-lg border-l-2 border-t-2 border-white/70" />
                    <span className="absolute right-0 top-0 size-6 rounded-tr-lg border-r-2 border-t-2 border-white/70" />
                    <span className="absolute bottom-0 left-0 size-6 rounded-bl-lg border-b-2 border-l-2 border-white/70" />
                    <span className="absolute bottom-0 right-0 size-6 rounded-br-lg border-b-2 border-r-2 border-white/70" />
                  </div>
                ) : null}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3">
                  <span className="flex items-center gap-1.5 rounded-full border border-ink-border bg-ink/70 px-3 py-1 font-mono text-[10px] uppercase tracking-label">
                    {camera.status === "live" ? (
                      <>
                        <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
                        Live
                      </>
                    ) : (
                      "No camera"
                    )}
                  </span>
                  <span className="rounded-full border border-ink-border bg-ink/70 px-3 py-1 font-mono text-[10px] uppercase tracking-label">
                    {taken.length} / {count} · {preset.name}
                  </span>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-3">
                  <p
                    key={promptText}
                    className="fade-up flex w-fit max-w-full items-center gap-2 rounded-full border border-ink-border bg-ink/70 px-4 py-2 text-sm"
                  >
                    <SparklesIcon className="size-4 shrink-0 text-ink-blue" aria-hidden="true" />
                    {promptText}
                  </p>
                </div>
                {/* Always in the page, only shown while counting: an element that comes and goes can
                    leave a ghost of itself on top of live video in some browsers. */}
                <p
                  role="status"
                  aria-hidden={!(countdown !== null && remaining > 0)}
                  className={cn(
                    "pointer-events-none absolute inset-0 grid place-items-center font-display text-[26vw] leading-none tabular-nums sm:text-[9rem]",
                    countdown !== null && remaining > 0 ? "visible bg-ink/35 opacity-100" : "invisible opacity-0",
                  )}
                  style={{ textShadow: "0 0 40px rgba(47,107,255,0.9), 0 4px 30px rgba(0,0,0,0.5)" }}
                >
                  {countdown !== null && remaining > 0 ? countdown : ""}
                </p>
                {flashKey > 0 ? <div key={flashKey} aria-hidden="true" className="shutter-flash" /> : null}
              </div>
            </div>

            <MiniStrip className="mt-3 md:hidden" frames={frames} count={count} />

            <div className={cn("mt-3", "sticky bottom-0 z-20 -mx-gutter border-t border-ink-border bg-background/80 backdrop-blur-xl px-gutter pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0")}>
              <CaptureControls
                cameraStatus={camera.status}
                countdown={countdown}
                remaining={remaining}
                total={count}
                busy={busy}
                onStartCamera={() => void camera.start()}
                onCapture={capture}
                onReset={clear}
                onFinish={finish}
              />
            </div>

            {camera.message ? (
              <p role="status" className="glass mt-3 p-3 text-sm text-ink-muted">
                {camera.message}
              </p>
            ) : null}
            {notice ? (
              <p role="status" className="mt-3 flex items-start gap-2 text-sm text-ink-muted">
                <CheckIcon className="mt-0.5 size-4 shrink-0 text-ink-blue" aria-hidden="true" />
                {notice}
              </p>
            ) : null}
          </div>

          {/* Look, border, and the strip filling up. */}
          <div className="grid content-start gap-5 md:col-span-5">
            <section
              aria-labelledby="strip-heading"
              className="glass fade-up p-4"
              style={{ animationDelay: "160ms" }}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2
                  id="strip-heading"
                  className="font-mono text-[11px] uppercase tracking-label text-ink-muted"
                >
                  Your strip
                </h2>
                {taken.length > 0 ? (
                  <button
                    type="button"
                    onClick={finish}
                    disabled={busy}
                    className="glow inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground disabled:opacity-50"
                  >
                    <PencilIcon className="size-3.5" aria-hidden="true" />
                    Edit strip
                  </button>
                ) : null}
              </div>
              <Strip
                size="md"
                frames={frames}
                count={count}
                frameStyle={frameStyle}
                label={`Photo strip: ${taken.length} of ${count} photos taken`}
              />
            </section>

            <section
              aria-labelledby="look-heading"
              className="glass fade-up grid gap-2 p-4"
              style={{ animationDelay: "240ms" }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  id="look-heading"
                  className="font-mono text-[11px] uppercase tracking-label text-ink-muted"
                >
                  Look
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-label text-ink-foreground">
                  {preset.name}
                </span>
              </div>
              <PresetStrip label="Choose a look" />
              <p className="text-sm text-ink-muted">{preset.description}</p>
            </section>

            <section
              aria-labelledby="border-heading"
              className="glass fade-up grid gap-2 p-4"
              style={{ animationDelay: "320ms" }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  id="border-heading"
                  className="font-mono text-[11px] uppercase tracking-label text-ink-muted"
                >
                  Border
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-label text-ink-foreground">
                  {frameStyle.name}
                </span>
              </div>
              <BorderPicker label="Choose a border" />
              <p className="text-sm text-ink-muted">
                You can change the look of each photo, and the border, again in the editor.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
    {editingSession !== undefined ? (
      <Editor
        key={editingSession.id}
        initial={editingSession}
        onClose={() => setEditingId(null)}
        header={
          <div className="glass flex flex-wrap items-center justify-between gap-4 p-4 md:p-5">
            <ModeSwitch mode="solo" />
            <Steps labels={["Set up", "Shoot", "Edit & save"]} current={3} />
          </div>
        }
      />
    ) : null}
    </>
  );
}
