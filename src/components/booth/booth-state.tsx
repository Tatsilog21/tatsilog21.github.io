import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { FrameStyleId, PresetId } from "@/lib/booth";

/*
  What the visitor has chosen for the next strip — the look, how many photos,
  and the border. It lives in the shell so the booth, the pairing page and the
  editor all read the same choice, and it is remembered between visits.
*/

export type LookContextValue = {
  presetId: PresetId;
  setPresetId: (id: PresetId) => void;
  /** Photos in the strip: 2, 4, 6 or 8. */
  count: number;
  setCount: (count: number) => void;
  styleId: FrameStyleId;
  setStyleId: (id: FrameStyleId) => void;
};

const LookContext = createContext<LookContextValue | null>(null);

export function BoothProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: LookContextValue;
}) {
  return <LookContext.Provider value={value}>{children}</LookContext.Provider>;
}

export function useLook(): LookContextValue {
  const value = useContext(LookContext);
  if (value === null) {
    throw new Error("useLook must be used inside BoothProvider");
  }
  return value;
}
