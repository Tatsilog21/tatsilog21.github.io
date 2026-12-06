/*
  Online pairing. Two browsers anywhere on the internet connect directly
  (WebRTC, through PeerJS): one person creates a booth and gets a six-character
  code, the other enters it. Live video and the photos then travel straight
  between the two browsers; the only thing that touches a server is the tiny
  "who is at this code?" handshake, which PeerJS's free public broker does.

  Behind strict networks (some mobile carriers, corporate Wi-Fi) a direct path
  can't be found, so the ICE list below ends with a relay (TURN) server. To use
  your own broker or relay, fill in PEER_SERVER and ICE_SERVERS.
*/
import Peer from "peerjs";
import type { DataConnection, MediaConnection } from "peerjs";
import { useCallback, useEffect, useRef, useState } from "react";
import { frameStyles, presets, stripSizes } from "@/content/business";
import type { FrameStyleId, PresetId } from "./booth";
import type { PairLayout } from "./compose";

/** Leave empty for PeerJS's public broker, or e.g. { host: "peer.example.com", port: 443, path: "/", secure: true }. */
const PEER_SERVER: { host?: string; port?: number; path?: string; secure?: boolean } = {};

const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:global.stun.twilio.com:3478" },
  {
    urls: ["turn:eu-0.turn.peerjs.com:3478", "turn:us-0.turn.peerjs.com:3478"],
    username: "peerjs",
    credential: "peerjsp",
  },
];

const PEER_OPTIONS = { debug: 1, ...PEER_SERVER, config: { iceServers: ICE_SERVERS } };

/** Namespaces our codes in the broker's shared id space. */
const PEER_PREFIX = "bluehour-booth-";
export const CODE_LENGTH = 6;
/** No 0/O, 1/I/L: a code is read aloud and typed on a phone. */
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const JOIN_TIMEOUT_MS = 20_000;
/* A photo is cut into pieces this long before it is sent. Browsers can close a
   data channel that carries one big message (the safe size between Chrome,
   Safari and Firefox is about 16 KB), and that looked like "the connection
   dropped" the moment a photo was taken. */
const CHUNK_CHARS = 8_000;
const MAX_CHUNKS = 24;
const MAX_PHOTO_CHARS = 150_000;

export function makeCode(): string {
  const bytes = new Uint8Array(CODE_LENGTH);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join("");
}

/** Upper-cases and strips anything that can't be in a code. */
export function normalizeCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LENGTH);
}

export type PairRole = "host" | "guest";
export type PairStatus =
  | "idle"
  | "opening" // host: registering the code
  | "waiting" // host: code is live, nobody has joined
  | "joining" // guest: reaching the host
  | "connected"
  | "closed" // the partner left
  | "error";

/** Everything the two browsers say to each other. */
export type PairMessage =
  | { type: "hello"; name: string }
  | { type: "full" }
  | { type: "look"; presetId: PresetId }
  | { type: "setup"; count: number; styleId: FrameStyleId; layout?: PairLayout }
  | { type: "shoot"; shotId: string; slot: number; presetId: PresetId }
  | { type: "photo"; shotId: string; src: string }
  | { type: "abort"; shotId: string }
  | { type: "retake"; slot: number }
  | { type: "clear" };

/** A piece of a photo, as it travels. Pieces are put back together before the page sees them. */
type ChunkMessage = { type: "chunk"; shotId: string; index: number; total: number; data: string };
type WireMessage = PairMessage | ChunkMessage;

/** What comes off the wire is untrusted: check its shape before using it. */
function isWireMessage(data: unknown): data is WireMessage {
  if (typeof data !== "object" || data === null) return false;
  const m = data as Record<string, unknown>;
  const knownLook = presets.some((preset) => preset.id === m.presetId);
  switch (m.type) {
    case "hello":
      return typeof m.name === "string";
    case "look":
      return knownLook;
    case "setup":
      return (
        typeof m.count === "number" &&
        stripSizes.includes(m.count) &&
        frameStyles.some((style) => style.id === m.styleId) &&
        (m.layout === undefined || m.layout === "stack" || m.layout === "side")
      );
    case "shoot":
      return typeof m.shotId === "string" && typeof m.slot === "number" && knownLook;
    case "photo":
      return (
        typeof m.shotId === "string" &&
        typeof m.src === "string" &&
        m.src.startsWith("data:image/") &&
        m.src.length < MAX_PHOTO_CHARS
      );
    case "chunk":
      return (
        typeof m.shotId === "string" &&
        typeof m.index === "number" &&
        typeof m.total === "number" &&
        Number.isInteger(m.index) &&
        Number.isInteger(m.total) &&
        m.total >= 1 &&
        m.total <= MAX_CHUNKS &&
        m.index >= 0 &&
        m.index < m.total &&
        typeof m.data === "string" &&
        m.data.length <= CHUNK_CHARS
      );
    case "abort":
      return typeof m.shotId === "string";
    case "retake":
      return typeof m.slot === "number" && Number.isInteger(m.slot) && m.slot >= 0 && m.slot < 64;
    case "clear":
    case "full":
      return true;
    default:
      return false;
  }
}

function explainPeerError(type: string | undefined): string {
  switch (type) {
    case "peer-unavailable":
      return "There is no booth with that code. Check it with your partner, and make sure they are still on the waiting screen.";
    case "network":
    case "server-error":
    case "socket-error":
    case "socket-closed":
      return "Couldn't reach the pairing service. Check your internet connection and try again in a moment.";
    case "browser-incompatible":
      return "This browser can't make a direct connection. Try a recent Chrome, Safari, Edge or Firefox.";
    case "webrtc":
      return "The direct connection to your partner failed. Some networks block it. Try another network, or create a new booth.";
    case "unavailable-id":
      return "That booth code is already taken. Try again.";
    default:
      return "Pairing failed. Please try again.";
  }
}

/** Errors about the pairing service itself. Once two people are connected, the
    video and data go straight between them, so these must not end the booth. */
function isBrokerError(type: string | undefined): boolean {
  return (
    type === "network" ||
    type === "server-error" ||
    type === "socket-error" ||
    type === "socket-closed"
  );
}

export function usePairing({
  getLocalStream,
  onMessage,
}: {
  /** The camera stream to send to the partner. */
  getLocalStream: () => MediaStream | null;
  onMessage: (message: PairMessage) => void;
}) {
  const [status, setStatus] = useState<PairStatus>("idle");
  const [role, setRole] = useState<PairRole | null>(null);
  const [code, setCode] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const peerRef = useRef<Peer | null>(null);
  const connRef = useRef<DataConnection | null>(null);
  const callRef = useRef<MediaConnection | null>(null);
  const nameRef = useRef("");
  const joinTimer = useRef<number | null>(null);
  /* Every pairing attempt gets a number; callbacks from an old attempt see a
     different number and do nothing, so a late event can't revive a booth the
     visitor already left. */
  const attempt = useRef(0);
  /* Photo pieces waiting for the rest of their photo, keyed by shot. */
  const partial = useRef<Map<string, { total: number; parts: string[]; got: number }>>(new Map());

  const getStreamRef = useRef(getLocalStream);
  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    getStreamRef.current = getLocalStream;
    onMessageRef.current = onMessage;
  });

  const clearJoinTimer = useCallback(() => {
    if (joinTimer.current !== null) window.clearTimeout(joinTimer.current);
    joinTimer.current = null;
  }, []);

  const teardown = useCallback(() => {
    attempt.current += 1;
    clearJoinTimer();
    const call = callRef.current;
    const conn = connRef.current;
    const peer = peerRef.current;
    callRef.current = null;
    connRef.current = null;
    peerRef.current = null;
    partial.current.clear();
    try {
      call?.close();
    } catch {
      // Already closed.
    }
    try {
      conn?.close();
    } catch {
      // Already closed.
    }
    try {
      peer?.destroy();
    } catch {
      // Already destroyed.
    }
    setRemoteStream(null);
  }, [clearJoinTimer]);

  const fail = useCallback(
    (message: string) => {
      teardown();
      setError(message);
      setStatus("error");
    },
    [teardown],
  );

  const wireCall = useCallback((call: MediaConnection, id: number) => {
    callRef.current = call;
    call.on("stream", (remote: MediaStream) => {
      if (id === attempt.current) setRemoteStream(remote);
    });
    call.on("close", () => {
      if (id === attempt.current) setRemoteStream(null);
    });
  }, []);

  const wireConn = useCallback(
    (conn: DataConnection, id: number, asHost: boolean) => {
      connRef.current = conn;

      conn.on("open", () => {
        if (id !== attempt.current) return;
        clearJoinTimer();
        setStatus("connected");
        conn.send({ type: "hello", name: nameRef.current });
        /* The host starts the video call once the data channel is up. */
        if (asHost) {
          const stream = getStreamRef.current();
          const peer = peerRef.current;
          if (stream !== null && peer !== null) wireCall(peer.call(conn.peer, stream), id);
        }
      });

      conn.on("data", (data: unknown) => {
        if (id !== attempt.current || !isWireMessage(data)) return;
        switch (data.type) {
          case "hello":
            setPartnerName(data.name.trim().slice(0, 40));
            return;
          case "full":
            fail("That booth already has two people in it.");
            return;
          case "chunk": {
            const pending = partial.current;
            let entry = pending.get(data.shotId);
            if (entry === undefined || entry.total !== data.total) {
              /* Only the newest shot matters; drop leftovers from older ones. */
              pending.clear();
              entry = { total: data.total, parts: new Array<string>(data.total).fill(""), got: 0 };
              pending.set(data.shotId, entry);
            }
            if (entry.parts[data.index] === "") entry.got += 1;
            entry.parts[data.index] = data.data;
            if (entry.got < entry.total) return;
            pending.delete(data.shotId);
            const src = entry.parts.join("");
            if (!src.startsWith("data:image/") || src.length >= MAX_PHOTO_CHARS) return;
            onMessageRef.current({ type: "photo", shotId: data.shotId, src });
            return;
          }
          default:
            onMessageRef.current(data);
        }
      });

      conn.on("close", () => {
        if (id !== attempt.current) return;
        setStatus((current) => (current === "connected" ? "closed" : current));
        setRemoteStream(null);
      });

      conn.on("error", () => {
        if (id !== attempt.current) return;
        fail("The connection to your partner dropped.");
      });
    },
    [clearJoinTimer, fail, wireCall],
  );

  /** Create a booth: registers a fresh code and waits for one partner. */
  const host = useCallback(
    (name: string) => {
      teardown();
      const id = attempt.current;
      nameRef.current = name.trim().slice(0, 40);
      setRole("host");
      setCode("");
      setPartnerName("");
      setError(null);
      setStatus("opening");

      const open = (tries: number) => {
        const roomCode = makeCode();
        const peer = new Peer(PEER_PREFIX + roomCode, PEER_OPTIONS);
        peerRef.current = peer;

        peer.on("open", () => {
          if (id !== attempt.current) return;
          clearJoinTimer();
          setCode(roomCode);
          setStatus("waiting");
        });
        peer.on("connection", (conn: DataConnection) => {
          if (id !== attempt.current) {
            conn.close();
            return;
          }
          if (connRef.current !== null && connRef.current.open) {
            /* Two people only: tell a third who knocks, then hang up. */
            conn.on("open", () => {
              conn.send({ type: "full" });
              window.setTimeout(() => conn.close(), 500);
            });
            return;
          }
          wireConn(conn, id, true);
        });
        /* Losing the broker doesn't drop a live call, but a waiting booth needs it back. */
        peer.on("disconnected", () => {
          if (id === attempt.current && !peer.destroyed) peer.reconnect();
        });
        peer.on("error", (err: { type?: string }) => {
          if (id !== attempt.current) return;
          if (err.type === "unavailable-id" && tries < 4) {
            peer.destroy();
            open(tries + 1);
            return;
          }
          /* One guest's failed handshake must not close the room for the next. */
          if (err.type === "webrtc") return;
          /* A live booth keeps working without the broker. */
          if (isBrokerError(err.type) && connRef.current?.open === true) return;
          fail(explainPeerError(err.type));
        });
      };
      /* Without this, an unreachable pairing service leaves "Connecting…" up forever. */
      joinTimer.current = window.setTimeout(() => {
        if (id === attempt.current) {
          fail("Couldn't reach the pairing service (the PeerJS server). Check your internet, try another network, or try again in a minute.");
        }
      }, JOIN_TIMEOUT_MS);
      open(0);
    },
    [clearJoinTimer, fail, teardown, wireConn],
  );

  /** Join a booth by its code. */
  const join = useCallback(
    (rawCode: string, name: string) => {
      const target = normalizeCode(rawCode);
      if (target.length !== CODE_LENGTH) {
        setError(`A booth code has ${CODE_LENGTH} letters and numbers.`);
        return;
      }
      teardown();
      const id = attempt.current;
      nameRef.current = name.trim().slice(0, 40);
      setRole("guest");
      setCode(target);
      setPartnerName("");
      setError(null);
      setStatus("joining");

      const peer = new Peer(PEER_OPTIONS);
      peerRef.current = peer;

      peer.on("open", () => {
        if (id !== attempt.current) return;
        const conn = peer.connect(PEER_PREFIX + target, { serialization: "json", reliable: true });
        wireConn(conn, id, false);
      });
      /* The host calls us once the data channel is up; answer with our camera. */
      peer.on("call", (call: MediaConnection) => {
        if (id !== attempt.current) return;
        call.answer(getStreamRef.current() ?? undefined);
        wireCall(call, id);
      });
      peer.on("disconnected", () => {
        if (id === attempt.current && !peer.destroyed) peer.reconnect();
      });
      peer.on("error", (err: { type?: string }) => {
        if (id !== attempt.current) return;
        if (isBrokerError(err.type) && connRef.current?.open === true) return;
        fail(explainPeerError(err.type));
      });

      joinTimer.current = window.setTimeout(() => {
        if (id === attempt.current) {
          fail("Couldn't reach your partner. Check the code, and that they are still waiting. If it keeps failing, try a different network.");
        }
      }, JOIN_TIMEOUT_MS);
    },
    [fail, teardown, wireCall, wireConn],
  );

  const send = useCallback((message: PairMessage) => {
    const conn = connRef.current;
    if (conn === null || !conn.open) return;
    try {
      if (message.type === "photo") {
        /* Small pieces, never one big message: see CHUNK_CHARS. */
        const total = Math.ceil(message.src.length / CHUNK_CHARS);
        for (let index = 0; index < total; index += 1) {
          const piece: ChunkMessage = {
            type: "chunk",
            shotId: message.shotId,
            index,
            total,
            data: message.src.slice(index * CHUNK_CHARS, (index + 1) * CHUNK_CHARS),
          };
          conn.send(piece);
        }
        return;
      }
      conn.send(message);
    } catch {
      /* The channel is closing; its close handler tells the page. */
    }
  }, []);

  /** Hang up and go back to the start. */
  const leave = useCallback(() => {
    teardown();
    setStatus("idle");
    setRole(null);
    setCode("");
    setPartnerName("");
    setError(null);
  }, [teardown]);

  useEffect(() => teardown, [teardown]);

  return { status, role, code, partnerName, remoteStream, error, host, join, leave, send };
}
