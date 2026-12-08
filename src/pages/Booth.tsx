import { useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon } from "lucide-react";
import { Seo } from "@/components/Seo";
import { Strip } from "@/components/booth/Strip";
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

  function capture() {
    if (countdown !== null || busy || remaining === 0) return;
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
    };
    timer.current = window.setTimeout(tick, 1000);
  }

  function clear() {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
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
        <div className="grid gap-4 border-b border-ink-border pb-5">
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
          <div className="md:col-span-7">
            <div className="glass relative overflow-hidden">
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

                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3">
                  <span className="bg-ink/85 px-2 py-1 font-mono text-[10px] uppercase tracking-label">
                    {camera.status === "live" ? "● Live" : "No camera"}
                  </span>
                  <span className="bg-ink/85 px-2 py-1 font-mono text-[10px] uppercase tracking-label">
                    {taken.length} / {count} · {preset.name}
                  </span>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
                  <p className="bg-ink/85 px-2 py-1 text-sm">
                    {remaining === 0
                      ? "Strip full. Press Done to edit it, or Clear to start again."
                      : poses[(count - remaining) % poses.length]}
                  </p>
                </div>
                {countdown !== null ? (
                  <p
                    role="status"
                    className="absolute inset-0 grid place-items-center bg-ink/45 font-display text-[26vw] leading-none tabular-nums sm:text-[9rem]"
                  >
                    {countdown}
                  </p>
                ) : null}
              </div>
            </div>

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
          <div className="grid content-start gap-8 md:col-span-5">
            <section aria-labelledby="strip-heading">
              <h2
                id="strip-heading"
                className="mb-2 font-mono text-[11px] uppercase tracking-label text-ink-muted"
              >
                Your strip
              </h2>
              <Strip
                size="md"
                frames={frames}
                count={count}
                frameStyle={frameStyle}
                label={`Photo strip: ${taken.length} of ${count} photos taken`}
              />
            </section>

            <section aria-labelledby="look-heading" className="grid gap-2">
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

            <section aria-labelledby="border-heading" className="grid gap-2">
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
      <Editor key={editingSession.id} initial={editingSession} onClose={() => setEditingId(null)} />
    ) : null}
    </>
  );
}
