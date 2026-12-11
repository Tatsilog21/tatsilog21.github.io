import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router";
import { CheckIcon, PencilIcon, SparklesIcon } from "lucide-react";
import { Seo } from "@/components/Seo";
import { MiniStrip, Strip } from "@/components/booth/Strip";
import { DemoFrame } from "@/components/booth/DemoFrame";
import { PresetStrip } from "@/components/booth/PresetStrip";
import { BorderPicker } from "@/components/booth/BorderPicker";
import { CountPicker } from "@/components/booth/CountPicker";
import { LayoutPicker } from "@/components/booth/LayoutPicker";
import { ModeSwitch } from "@/components/booth/ModeSwitch";
import { Steps } from "@/components/booth/Steps";
import { CaptureControls } from "@/components/booth/CaptureControls";
import { useLook } from "@/components/booth/booth-state";
import { business, countdownSeconds, poses } from "@/content/business";
import type { Frame, PresetId, Session } from "@/lib/booth";
import { composePair, grabHalf } from "@/lib/compose";
import type { PairLayout } from "@/lib/compose";
import { normalizeCode, usePairing } from "@/lib/pairing";
import type { PairMessage } from "@/lib/pairing";
import { findFrameStyle, findPreset } from "@/lib/looks";
import { findSession, sessionTitle, trySaveSession } from "@/lib/sessions";
import { useCamera } from "@/lib/useCamera";
import { cn } from "@/lib/utils";
import { Editor } from "@/pages/Edit";

/** One frame in progress: both of us count down, each takes our own half, then they are joined. */
type Shot = { id: string; slot: number; presetId: PresetId; mine: string | null };

const WAIT_FOR_PARTNER_MS = 12_000;

const inputClass =
  "min-h-11 w-full border border-ink-border bg-transparent px-3 text-sm text-ink-foreground placeholder:text-ink-muted focus:border-ink-foreground focus:outline-none";
const quietButton =
  "flex min-h-11 items-center justify-center gap-2 rounded-xl border border-ink-border bg-white/5 px-4 text-sm backdrop-blur transition-colors hover:border-ink-foreground hover:bg-white/10 disabled:opacity-40";

function emptyStrip(count: number): (Frame | null)[] {
  return Array.from({ length: count }, () => null);
}

export default function Pair() {
  const [params] = useSearchParams();
  const { presetId, setPresetId, count, setCount, styleId, setStyleId } = useLook();
  const preset = findPreset(presetId);
  const frameStyle = findFrameStyle(styleId);

  const localRef = useRef<HTMLVideoElement>(null);
  const remoteRef = useRef<HTMLVideoElement>(null);
  const camera = useCamera(localRef);

  const inviteCode = normalizeCode(params.get("code") ?? "");
  const [myName, setMyName] = useState("");
  const [joinCode, setJoinCode] = useState(inviteCode);
  const [frames, setFrames] = useState<(Frame | null)[]>(() => emptyStrip(count));
  const [countdown, setCountdown] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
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
  /* The host decides how the two cameras sit in each photo; the guest follows. */
  const [layout, setLayout] = useState<PairLayout>("stack");
  const layoutRef = useRef<PairLayout>("stack");
  /* The editor opens on top of the booth, so the pairing stays up while you edit. */
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingSession = useMemo(
    () => (editingId === null ? undefined : findSession(editingId)),
    [editingId],
  );
  const editingRef = useRef(false);
  useEffect(() => {
    if (editingId !== null) window.scrollTo({ top: 0 });
  }, [editingId]);
  /* The saved copy of the strip in progress, so saving twice doesn't make two. */
  const savedRef = useRef<{ id: string; key: string } | null>(null);

  const framesRef = useRef(frames);
  const shot = useRef<Shot | null>(null);
  const incoming = useRef<Record<string, string>>({});
  const timers = useRef<{ tick: number | null; wait: number | null }>({ tick: null, wait: null });
  const lastLook = useRef<PresetId | null>(null);

  const pairing = usePairing({
    getLocalStream: () => camera.stream,
    onMessage: handleMessage,
  });

  const taken = frames.filter((frame): frame is Frame => frame !== null);
  const remaining = count - taken.length;
  const connected = pairing.status === "connected";
  const hostIsMe = pairing.role !== "guest";

  useEffect(() => {
    framesRef.current = frames;
  }, [frames]);

  /* What persistStrip needs, kept fresh for effects and message handlers. */
  const latest = useRef({ myName, partnerName: pairing.partnerName, role: pairing.role, styleId });
  useEffect(() => {
    latest.current = { myName, partnerName: pairing.partnerName, role: pairing.role, styleId };
    editingRef.current = editingId !== null;
    layoutRef.current = layout;
  });

  /* A full strip is saved on this device by itself, on both browsers. */
  useEffect(() => {
    const list = frames.filter((frame): frame is Frame => frame !== null);
    if (count < 1 || list.length !== count) return;
    const before = savedRef.current?.key;
    const id = persistStrip(list);
    if (id !== null && savedRef.current?.key !== before) {
      setNotice(
        "Strip full and saved on this device. Press “Done: edit & save” to decorate it, or “New strip” to keep shooting.",
      );
    }
    // persistStrip only reads refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frames, count]);

  /* A strip can't change size half way: a new size starts it again. */
  useEffect(() => {
    setFrames(emptyStrip(count));
  }, [count]);

  /* Show the partner's stream in their half. */
  useEffect(() => {
    const element = remoteRef.current;
    if (element === null) return;
    if (element.srcObject !== pairing.remoteStream) element.srcObject = pairing.remoteStream;
    if (pairing.remoteStream !== null) void element.play().catch(() => undefined);
  }, [pairing.remoteStream]);

  /* Both of us share one look: the host's, until either of us changes it. */
  const { status: pairStatus, role: pairRole, send } = pairing;
  useEffect(() => {
    if (pairStatus !== "connected") {
      lastLook.current = null;
      return;
    }
    if (lastLook.current === null) {
      lastLook.current = presetId;
      if (pairRole === "host") send({ type: "look", presetId });
      return;
    }
    if (lastLook.current !== presetId) {
      lastLook.current = presetId;
      send({ type: "look", presetId });
    }
  }, [pairStatus, pairRole, presetId, send]);

  /* The host decides the strip's size and border; the guest follows. */
  useEffect(() => {
    if (pairStatus === "connected" && pairRole === "host") {
      send({ type: "setup", count, styleId, layout });
    }
  }, [pairStatus, pairRole, count, styleId, layout, send]);

  /* Losing the partner mid-frame abandons the frame. */
  useEffect(() => {
    if (pairStatus !== "connected") cancelShot();
    /* However the booth ended, what you shot is kept. */
    if (pairStatus === "closed" || pairStatus === "error") persistStrip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pairStatus]);

  /* Leaving the page stops the clocks. */
  useEffect(
    () => () => {
      if (timers.current.tick !== null) window.clearTimeout(timers.current.tick);
      if (timers.current.wait !== null) window.clearTimeout(timers.current.wait);
    },
    [],
  );

  function clearTimers() {
    if (timers.current.tick !== null) window.clearTimeout(timers.current.tick);
    if (timers.current.wait !== null) window.clearTimeout(timers.current.wait);
    timers.current = { tick: null, wait: null };
  }

  function cancelShot(message?: string) {
    clearTimers();
    shot.current = null;
    setCountdown(null);
    setBusy(false);
    if (message !== undefined) setNotice(message);
  }

  /** Both browsers run this at the same moment: count down, then take our half. */
  function startShot(next: Shot): void {
    clearTimers();
    incoming.current = Object.fromEntries(
      Object.entries(incoming.current).filter(([id]) => id === next.id),
    );
    shot.current = next;
    setBusy(true);
    setNotice(null);
    setCountdown(countdownSeconds);
    let left = countdownSeconds;
    const tick = () => {
      left -= 1;
      if (left > 0) {
        setCountdown(left);
        timers.current.tick = window.setTimeout(tick, 1000);
        return;
      }
      timers.current.tick = null;
      setCountdown(null);
      takeMine(next.id);
    };
    timers.current.tick = window.setTimeout(tick, 1000);
  }

  function takeMine(shotId: string): void {
    const current = shot.current;
    if (current === null || current.id !== shotId) return;
    const src = grabHalf(localRef.current, layoutRef.current);
    if (src === null) {
      pairing.send({ type: "abort", shotId });
      cancelShot("Your camera wasn't ready for that frame. Try again.");
      return;
    }
    current.mine = src;
    pairing.send({ type: "photo", shotId, src });
    timers.current.wait = window.setTimeout(() => {
      if (shot.current?.id === shotId) {
        cancelShot("Your partner's photo didn't arrive. Try that frame again.");
      }
    }, WAIT_FOR_PARTNER_MS);
    void finishShot();
  }

  /** Runs whenever either half arrives; completes once both are here. */
  async function finishShot(): Promise<void> {
    const current = shot.current;
    if (current === null || current.mine === null) return;
    const theirs = incoming.current[current.id];
    if (theirs === undefined) return;

    const { id, slot, presetId: shotLook, mine } = current;
    shot.current = null;
    if (timers.current.wait !== null) window.clearTimeout(timers.current.wait);
    timers.current.wait = null;
    delete incoming.current[id];

    /* The host is always on top, so both browsers build the identical frame. */
    const src =
      pairing.role === "guest"
        ? await composePair(theirs, mine, layoutRef.current)
        : await composePair(mine, theirs, layoutRef.current);
    setBusy(false);
    if (src === null) {
      setNotice("Couldn't join the two photos. Try that frame again.");
      return;
    }
    setFrames((currentFrames) => {
      const next = [...currentFrames];
      next[slot] = {
        id: `${id}-${slot}`,
        presetId: shotLook,
        src,
        ...(layoutRef.current === "side" ? { wide: true } : {}),
      };
      return next;
    });
    setFlashKey((key) => key + 1);
  }

  /** Saves the strip on this device. Returns its id, or null if there is nothing to save or no room. */
  function persistStrip(list?: Frame[]): string | null {
    const taken_ = list ?? framesRef.current.filter((frame): frame is Frame => frame !== null);
    if (taken_.length === 0) return null;
    const key = taken_.map((frame) => frame.id).join(",");
    const previous = savedRef.current;
    if (previous !== null && previous.key === key && findSession(previous.id) !== undefined) {
      return previous.id;
    }
    /* Re-shooting a frame updates the same saved strip, unless it was already edited. */
    const previousSession = previous === null ? undefined : findSession(previous.id);
    const id =
      previous !== null && previousSession !== undefined && previousSession.edited === 0
        ? previous.id
        : `s${Date.now().toString(36)}`;
    const mine = latest.current;
    const names: [string, string] =
      mine.role === "guest" ? [mine.partnerName, mine.myName] : [mine.myName, mine.partnerName];
    const session: Session = {
      id,
      title: sessionTitle("pair", names),
      mode: "pair",
      takenAt: Date.now(),
      frames: taken_,
      edited: 0,
      styleId: mine.styleId,
    };
    if (!trySaveSession(session)) {
      setNotice(
        "This browser has no room left to save the strip. Delete some old strips under Saved and try again.",
      );
      return null;
    }
    savedRef.current = { id, key };
    return id;
  }

  function resetStrip() {
    /* Starting over never throws away a strip: it is saved first. */
    persistStrip();
    savedRef.current = null;
    cancelShot();
    incoming.current = {};
    setFrames(emptyStrip(count));
    setNotice(null);
  }

  function handleMessage(message: PairMessage): void {
    switch (message.type) {
      case "look":
        lastLook.current = message.presetId;
        setPresetId(message.presetId);
        return;
      case "setup":
        setCount(message.count);
        setStyleId(message.styleId);
        setLayout(message.layout ?? "stack");
        return;
      case "shoot": {
        if (editingRef.current) {
          /* Busy in the editor: tell them rather than snap a photo nobody is posing for. */
          pairing.send({ type: "abort", shotId: message.shotId });
          return;
        }
        const current = shot.current;
        if (current !== null) {
          /* Both of us pressed at once: the host's frame wins, the guest follows it. */
          if (current.id === message.shotId || pairing.role === "host") return;
        }
        lastLook.current = message.presetId;
        setPresetId(message.presetId);
        startShot({ id: message.shotId, slot: message.slot, presetId: message.presetId, mine: null });
        return;
      }
      case "photo":
        incoming.current[message.shotId] = message.src;
        void finishShot();
        return;
      case "abort":
        if (shot.current?.id === message.shotId) {
          cancelShot("Your partner wasn't ready for that frame. Try again in a moment.");
        }
        return;
      case "retake":
        if (shot.current === null) {
          setFrames((currentFrames) => currentFrames.map((frame, at) => (at === message.slot ? null : frame)));
        }
        return;
      case "clear":
        resetStrip();
        return;
      default:
        return;
    }
  }

  /* However it happened, a full strip never keeps a countdown on screen. */
  useEffect(() => {
    if (remaining === 0 && countdown !== null) cancelShot();
    // cancelShot only touches refs and setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    if (!connected || busy || countdown !== null || shot.current !== null) return;
    const slot = framesRef.current.findIndex((frame) => frame === null);
    if (slot === -1) return;
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    pairing.send({ type: "shoot", shotId: id, slot, presetId });
    startShot({ id, slot, presetId, mine: null });
  }

  /** Takes back the last photo, on both sides, so the next press re-shoots that slot. */
  function retake() {
    if (!connected || busy || countdown !== null) return;
    const list = framesRef.current;
    let last = -1;
    list.forEach((frame, at) => {
      if (frame !== null) last = at;
    });
    if (last === -1) return;
    setFrames((currentFrames) => currentFrames.map((frame, at) => (at === last ? null : frame)));
    pairing.send({ type: "retake", slot: last });
    setNotice("Last photo removed. Press the camera button to take it again.");
  }

  /** The strip is saved on both sides, then both start a fresh one. */
  function newStrip() {
    const hadPhotos = framesRef.current.some((frame) => frame !== null);
    resetStrip();
    pairing.send({ type: "clear" });
    if (hadPhotos) setNotice("Your last strip is saved. Ready for the next one!");
  }

  function clear() {
    newStrip();
  }

  /** Leaves on purpose: the strip is saved first. */
  function endSession() {
    if (
      connected &&
      !window.confirm(
        "End the session? Your strip stays saved on this device, and your partner will be disconnected.",
      )
    ) {
      return;
    }
    const id = persistStrip();
    pairing.leave();
    setNotice(id !== null ? "Session ended. Your strip is saved on this device: open it from Saved." : null);
  }

  /** Saves the strip and opens the editor on top of the booth, so the pairing stays up. */
  function finish() {
    if (taken.length === 0) {
      setNotice("Take at least one photo first.");
      return;
    }
    const id = persistStrip();
    if (id === null) return;
    setNotice(null);
    setEditingId(id);
  }

  function inviteLink(): string {
    return `${window.location.origin}/pair?code=${pairing.code}`;
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(inviteLink());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice(`Copy this link and send it to your partner: ${inviteLink()}`);
    }
  }

  async function shareLink() {
    try {
      await navigator.share({
        title: `Join my ${business.name} booth`,
        text: `Take a photo strip with me. Booth code: ${pairing.code}`,
        url: inviteLink(),
      });
    } catch {
      // Cancelled, or sharing isn't available: the copy button still works.
    }
  }

  function onCreate(event: FormEvent) {
    event.preventDefault();
    pairing.host(myName);
  }

  function onJoin(event: FormEvent) {
    event.preventDefault();
    pairing.join(joinCode, myName);
  }

  const partnerLabel = pairing.partnerName !== "" ? pairing.partnerName : "Partner";
  const myLabel = myName.trim() !== "" ? myName.trim() : "You";
  const remotePlaceholder =
    pairing.status === "waiting"
      ? "Waiting for your partner to join…"
      : pairing.status === "connected"
        ? "Connecting video…"
        : pairing.status === "closed"
          ? "Your partner left"
          : pairing.status === "opening" || pairing.status === "joining"
            ? "Connecting…"
            : "Your partner appears here";
  const statusLabel =
    pairing.status === "connected"
      ? `Paired with ${partnerLabel}`
      : pairing.status === "waiting"
        ? "Waiting for partner"
        : pairing.status === "opening" || pairing.status === "joining"
          ? "Connecting"
          : pairing.status === "closed"
            ? "Partner left"
            : "Not paired";
  const showStart = pairing.status === "idle" || pairing.status === "error" || pairing.status === "closed";

  const promptText =
    remaining === 0
      ? "Strip full. Press Done to edit it, or Clear to start again."
      : poses[(count - remaining) % poses.length];

  return (
    <>
    <main id="main" inert={editingId !== null} className={cn("text-ink-foreground", editingId !== null && "hidden")}>
      <Seo
        key={editingId === null ? "booth" : "editing"}
        title={`Pair with a partner — take a strip together, from anywhere | ${business.name}`}
        description="Create a booth, send your partner the code, and take a four-frame photo strip together over the internet, each on your own camera."
      />

      <div className="mx-auto max-w-content px-gutter pb-10 pt-8 md:pt-10">
        <div className="glass fade-up grid gap-4 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ModeSwitch mode="pair" />
            <Steps
              labels={["Connect", "Shoot", "Edit & save"]}
              current={!connected ? 1 : taken.length < count ? 2 : 3}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <CountPicker
              value={count}
              onChange={setCount}
              disabled={taken.length > 0 || countdown !== null || (connected && !hostIsMe)}
              hint={
                connected && !hostIsMe
                  ? `${partnerLabel} chooses the size.`
                  : taken.length > 0
                    ? "Clear the strip to change this."
                    : undefined
              }
            />
            <LayoutPicker
              value={layout}
              onChange={setLayout}
              disabled={taken.length > 0 || countdown !== null || (connected && !hostIsMe)}
              hint={
                connected && !hostIsMe
                  ? `${partnerLabel} chooses the layout.`
                  : taken.length > 0
                    ? "Clear the strip to change this."
                    : undefined
              }
            />
          </div>
        </div>

        <h1 className="sr-only">Pair with a partner and take a photo strip together</h1>

        <div className="grid gap-8 pt-6 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7">
            {/* The stage is the frame itself: the host on top (or left), the guest below (or right). */}
            <div
              className={cn(
                "mx-auto mt-4 w-full overflow-hidden rounded-2xl border border-ink-border bg-ink",
                layout === "side" ? "max-w-[40rem]" : "max-w-[26rem]",
              )}
            >
              <div
                className={cn(
                  "relative flex w-full overflow-hidden",
                  layout === "side" ? "aspect-8/5 flex-row" : "aspect-4/5 flex-col",
                )}
              >
                <div
                  className={cn(
                    "relative overflow-hidden",
                    layout === "side" ? "w-1/2" : "h-1/2",
                    hostIsMe ? "order-1" : "order-2",
                  )}
                >
                  <video
                    ref={localRef}
                    playsInline
                    muted
                    aria-label="Your camera, mirrored"
                    className={cn(
                      "absolute inset-0 size-full scale-x-[-1] object-cover",
                      camera.status !== "live" && "invisible",
                    )}
                    style={{ filter: preset.filter }}
                  />
                  {camera.status !== "live" ? (
                    <DemoFrame presetId={presetId} className="absolute inset-0 size-full" />
                  ) : null}
                  <span className="pointer-events-none absolute left-2 top-2 flex items-center gap-1.5 rounded-full border border-ink-border bg-ink/70 px-3 py-1 font-mono text-[10px] uppercase tracking-label">
                    {camera.status === "live" ? (
                      <>
                        <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
                        {myLabel}
                      </>
                    ) : (
                      "No camera"
                    )}
                  </span>
                </div>

                <div
                  className={cn(
                    "relative overflow-hidden border-ink-border",
                    layout === "side" ? "w-1/2" : "h-1/2",
                    hostIsMe
                      ? layout === "side"
                        ? "order-2 border-l"
                        : "order-2 border-t"
                      : layout === "side"
                        ? "order-1 border-r"
                        : "order-1 border-b",
                  )}
                >
                  <video
                    ref={remoteRef}
                    playsInline
                    muted
                    autoPlay
                    aria-label="Your partner's camera, mirrored"
                    className={cn(
                      "absolute inset-0 size-full scale-x-[-1] object-cover",
                      pairing.remoteStream === null && "invisible",
                    )}
                    style={{ filter: preset.filter }}
                  />
                  {pairing.remoteStream === null ? (
                    <p className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-ink-muted">
                      {remotePlaceholder}
                    </p>
                  ) : (
                    <span className="pointer-events-none absolute left-2 top-2 flex items-center gap-1.5 rounded-full border border-ink-border bg-ink/70 px-3 py-1 font-mono text-[10px] uppercase tracking-label">
                      <span className="size-1.5 animate-pulse rounded-full bg-primary" />
                      {partnerLabel}
                    </span>
                  )}
                </div>

                <p className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-3">
                  <span
                    key={promptText}
                    className="fade-up flex w-fit max-w-full items-center gap-2 rounded-full border border-ink-border bg-ink/70 px-4 py-2 text-sm"
                  >
                    <SparklesIcon className="size-4 shrink-0 text-ink-blue" aria-hidden="true" />
                    {promptText}
                  </span>
                </p>
                {/* Always in the page, only shown while counting (see the solo booth). */}
                <p
                  role="status"
                  aria-hidden={!(countdown !== null && remaining > 0)}
                  className={cn(
                    "pointer-events-none absolute inset-0 z-20 grid place-items-center font-display text-[9rem] leading-none tabular-nums",
                    countdown !== null && remaining > 0 ? "visible bg-ink/35 opacity-100" : "invisible opacity-0",
                  )}
                  style={{ textShadow: "0 0 40px rgba(47,107,255,0.9), 0 4px 30px rgba(0,0,0,0.5)" }}
                >
                  {countdown !== null && remaining > 0 ? countdown : ""}
                </p>
                {flashKey > 0 ? <div key={flashKey} aria-hidden="true" className="shutter-flash" /> : null}
              </div>
            </div>

            <MiniStrip className="mt-3 md:hidden" frames={frames} count={count} wide={layout === "side"} />

            <div className={cn("mt-3", connected && "sticky bottom-0 z-20 -mx-gutter border-t border-ink-border bg-background/80 backdrop-blur-xl px-gutter pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0")}>
              {camera.status !== "live" ? (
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
              ) : connected ? (
                <CaptureControls
                  cameraStatus="live"
                  countdown={countdown}
                  remaining={remaining}
                  total={count}
                  busy={busy}
                  onStartCamera={() => void camera.start()}
                  onCapture={capture}
                  onReset={clear}
                  onFinish={finish}
                />
              ) : pairing.status === "opening" || pairing.status === "joining" ? (
                <div className="grid gap-3 border border-ink-border p-4">
                  <p role="status" className="text-sm">
                    {pairing.status === "opening"
                      ? "Setting up your booth…"
                      : `Connecting to booth ${pairing.code}…`}
                  </p>
                  <button type="button" onClick={pairing.leave} className={quietButton}>
                    Cancel
                  </button>
                </div>
              ) : pairing.status === "waiting" ? (
                <div className="grid gap-4 border border-ink-border p-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-label text-ink-muted">
                      Booth code
                    </p>
                    <p className="mt-1 font-display text-5xl tabular-nums tracking-[0.12em]">
                      {pairing.code}
                    </p>
                  </div>
                  <p className="text-sm text-ink-muted">
                    Send your partner this code, or the link. They open the Pair page, start
                    their camera and join. This screen switches over by itself when they do.
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <button type="button" onClick={() => void copyLink()} className={quietButton}>
                      {copied ? "Link copied" : "Copy invite link"}
                    </button>
                    {typeof navigator !== "undefined" && "share" in navigator ? (
                      <button type="button" onClick={() => void shareLink()} className={quietButton}>
                        Share…
                      </button>
                    ) : null}
                  </div>
                  <button type="button" onClick={pairing.leave} className={quietButton}>
                    Cancel this booth
                  </button>
                </div>
              ) : showStart ? (
                <div className="grid gap-4 border border-ink-border p-4">
                  {pairing.status === "closed" ? (
                    <p role="status" className="text-sm">
                      Your partner left the booth. Your strip is saved on this device. You can edit it
                      now, or start a new booth.
                    </p>
                  ) : null}
                  {pairing.status === "closed" && taken.length > 0 ? (
                    <button
                      type="button"
                      onClick={finish}
                      className="glow flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
                    >
                      Edit my strip
                    </button>
                  ) : null}
                  {inviteCode !== "" && pairing.status === "idle" ? (
                    <p className="text-sm text-ink-muted">
                      You were invited to booth <span className="text-ink-foreground">{inviteCode}</span>.
                      Add your name and press Join.
                    </p>
                  ) : null}
                  <label className="grid gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-label text-ink-muted">
                      Your name (optional)
                    </span>
                    <input
                      type="text"
                      value={myName}
                      onChange={(event) => setMyName(event.target.value)}
                      maxLength={40}
                      autoComplete="given-name"
                      className={inputClass}
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <form onSubmit={onCreate} className="grid content-start gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-label text-ink-muted">
                        Start a booth
                      </span>
                      <button
                        type="submit"
                        className="glow flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
                      >
                        Create a booth
                      </button>
                      <span className="text-xs text-ink-muted">You get a code to send.</span>
                    </form>
                    <form onSubmit={onJoin} className="grid content-start gap-2">
                      <label
                        htmlFor="join-code"
                        className="font-mono text-[10px] uppercase tracking-label text-ink-muted"
                      >
                        Have a code?
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="join-code"
                          type="text"
                          value={joinCode}
                          onChange={(event) => setJoinCode(normalizeCode(event.target.value))}
                          placeholder="ABC234"
                          maxLength={6}
                          autoCapitalize="characters"
                          autoComplete="off"
                          spellCheck={false}
                          className={cn(inputClass, "font-mono uppercase tracking-[0.2em]")}
                        />
                        <button
                          type="submit"
                          disabled={joinCode.length !== 6}
                          className="min-h-11 shrink-0 border border-ink-foreground px-4 text-sm transition-colors hover:bg-ink-border disabled:opacity-40"
                        >
                          Join
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              ) : null}
            </div>

            {connected && taken.length > 0 ? (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={retake}
                  disabled={busy || countdown !== null}
                  className={quietButton}
                >
                  Retake last photo
                </button>
                <button
                  type="button"
                  onClick={newStrip}
                  disabled={busy || countdown !== null}
                  className={quietButton}
                >
                  New strip
                </button>
              </div>
            ) : null}

            {camera.message ? (
              <p role="status" className="mt-3 border border-ink-border p-3 text-sm text-ink-muted">
                {camera.message}
              </p>
            ) : null}
            {pairing.error ? (
              <p role="alert" className="mt-3 border border-ink-border p-3 text-sm">
                {pairing.error}
              </p>
            ) : null}
            {notice ? (
              <p role="status" className="mt-3 flex items-start gap-2 text-sm text-ink-muted">
                <CheckIcon className="mt-0.5 size-4 shrink-0 text-ink-blue" aria-hidden="true" />
                {notice}
              </p>
            ) : null}
          </div>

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
                wide={layout === "side"}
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
                  {connected ? " · shared" : ""}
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
            </section>

            {pairing.status !== "idle" ? (
              <div className="grid gap-3 border border-ink-border p-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-ink-muted">Pairing</span>
                  <span>{statusLabel}</span>
                </div>
                {pairing.code !== "" ? (
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-ink-muted">Booth code</span>
                    <span className="font-mono tracking-[0.15em]">{pairing.code}</span>
                  </div>
                ) : null}
                <button type="button" onClick={endSession} className={quietButton}>
                  {connected ? "End session" : "Reset pairing"}
                </button>
                <p className="text-sm text-ink-muted">
                  Video and photos go straight between your two browsers. Each of you saves your own
                  copy of the strip.
                </p>
              </div>
            ) : null}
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
            <ModeSwitch mode="pair" />
            <Steps labels={["Connect", "Shoot", "Edit & save"]} current={3} />
          </div>
        }
      />
    ) : null}
    </>
  );
}
