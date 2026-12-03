import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

/**
 * Opens the device camera into a <video>. `status` starts as "idle" so nothing
 * requests permission until the visitor presses start — a page must never open
 * a camera on its own. A refused or missing camera is a state, not an error
 * thrown: the booth draws a demo frame in its place, with a message saying why.
 *
 * The stream is attached to the <video> by an effect, not inside start(), so it
 * works however the element is hidden or shown, and the video is never asked
 * to play while it is display:none (Safari refuses that).
 */
export type CameraStatus = "idle" | "starting" | "live" | "blocked";

function errorName(error: unknown): string {
  return typeof error === "object" && error !== null && "name" in error
    ? String((error as { name: unknown }).name)
    : "";
}

function explain(error: unknown): string {
  const name = errorName(error);
  const framed = typeof window !== "undefined" && window.self !== window.top;
  switch (name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return framed
        ? "The camera was blocked. This page is embedded in another page that doesn't pass camera access through. Open the booth in its own browser tab and press start again."
        : "The camera was blocked. Allow it in the address bar's permissions (the camera icon next to the address) and press start again.";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "No camera was found on this device. Plug one in and press start again, or keep going with the demo frame.";
    case "NotReadableError":
    case "TrackStartError":
    case "AbortError":
      return "The camera is busy. Another app or browser tab may be using it. Close that and press start again.";
    case "SecurityError":
      return "The browser refused camera access for security reasons. Cameras only work on https:// pages and on localhost.";
    default:
      return `The camera could not start (${name || "unknown error"}). Press start to try again, or keep going with the demo frame.`;
  }
}

export function useCamera(video: RefObject<HTMLVideoElement | null>) {
  const streamRef = useRef<MediaStream | null>(null);
  const startingRef = useRef(false);
  const mounted = useRef(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [message, setMessage] = useState<string | null>(null);

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const stop = useCallback(() => {
    stopTracks();
    setStream(null);
    setStatus("idle");
    setMessage(null);
  }, [stopTracks]);

  const start = useCallback(async () => {
    if (startingRef.current) return;

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatus("blocked");
      setMessage(
        typeof window !== "undefined" && window.isSecureContext === false
          ? `Browsers only allow camera access on https:// pages and on localhost. This page is on ${window.location.origin}, so the camera is switched off. Open it from localhost or an https address.`
          : "This browser doesn't offer a camera to web pages. Try a recent Chrome, Safari, Edge or Firefox.",
      );
      return;
    }

    startingRef.current = true;
    stopTracks();
    setStream(null);
    setStatus("starting");
    setMessage(null);

    try {
      let media: MediaStream;
      try {
        media = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
      } catch (first) {
        const name = errorName(first);
        /* A refusal won't change on retry; anything else may be the constraints
           (no front camera, no 4:3 mode), so ask for any camera at all. */
        if (
          name === "NotAllowedError" ||
          name === "PermissionDeniedError" ||
          name === "SecurityError"
        ) {
          throw first;
        }
        media = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      if (!mounted.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = media;
      media.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (streamRef.current !== media || !mounted.current) return;
        stopTracks();
        setStream(null);
        setStatus("idle");
        setMessage("The camera stopped — it may have been unplugged or taken by another app. Press start to open it again.");
      });
      setStream(media);
      setStatus("live");
    } catch (error) {
      if (!mounted.current) return;
      setStatus("blocked");
      setMessage(explain(error));
    } finally {
      startingRef.current = false;
    }
  }, [stopTracks]);

  /* Attach the stream to the element whenever either changes. */
  useEffect(() => {
    const element = video.current;
    if (element === null) return;
    if (element.srcObject !== stream) element.srcObject = stream;
    if (stream !== null) void element.play().catch(() => undefined);
  }, [stream, video]);

  /* Nothing stays open when the page is left. */
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stopTracks();
    };
  }, [stopTracks]);

  return { status, message, stream, start, stop };
}
