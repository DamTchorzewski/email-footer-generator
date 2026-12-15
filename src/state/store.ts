import { temporal } from "zundo";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ASSET_BASE_URL } from "@/config/product";
import { applyPalette } from "@/lib/signature/palettes";
import { parseSignature, sampleSignature, type Signature } from "@/lib/signature/schema";

/**
 * The design being edited. zundo keeps the undo history (100 steps); a burst of typing counts as one step. The
 * current design is also kept in localStorage, so a reload without a shared link opens where the user left off.
 */

type ColorKey = "primary" | "text" | "muted" | "link" | "divider";
type Section = "person" | "contact" | "company" | "social" | "cta" | "style" | "dark" | "utm";

interface StudioState {
  signature: Signature;
  patch: <K extends Section>(section: K, values: Partial<Signature[K]>) => void;
  setTemplate: (template: Signature["template"]) => void;
  /** One colour changed by hand: the palette becomes "custom". */
  setColor: (section: "style" | "dark", key: ColorKey, value: string) => void;
  setPalette: (id: string) => void;
  setDisclaimer: (text: string) => void;
  replace: (signature: Signature) => void;
  reset: () => void;
}

/** Records the state before a burst of changes, then ignores the rest of the burst (500 ms of quiet ends it). */
function burst<A extends unknown[]>(fn: (...args: A) => void, ms = 500): (...args: A) => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (...args) => {
    if (!timer) fn(...args);
    clearTimeout(timer);
    timer = setTimeout(() => (timer = undefined), ms);
  };
}

export const useStudio = create<StudioState>()(
  persist(
    temporal(
      (set) => ({
        signature: sampleSignature(ASSET_BASE_URL),
        patch: (section, values) =>
          set((state) => ({
            signature: {
              ...state.signature,
              [section]: { ...state.signature[section], ...values },
            },
          })),
        setColor: (section, key, value) =>
          set((state) => ({
            signature: {
              ...state.signature,
              style: { ...state.signature.style, palette: "custom" },
              [section]: {
                ...(section === "style"
                  ? { ...state.signature.style, palette: "custom" }
                  : state.signature.dark),
                [key]: value,
              },
            },
          })),
        setPalette: (id) => set((state) => ({ signature: applyPalette(state.signature, id) })),
        setTemplate: (template) =>
          set((state) => ({ signature: { ...state.signature, template } })),
        setDisclaimer: (disclaimer) =>
          set((state) => ({ signature: { ...state.signature, disclaimer } })),
        replace: (signature) => set({ signature }),
        reset: () => set({ signature: sampleSignature(ASSET_BASE_URL) }),
      }),
      {
        limit: 100,
        partialize: (state) => ({ signature: state.signature }),
        equality: (a, b) => a.signature === b.signature,
        handleSet: (handleSet) => burst(handleSet),
      },
    ),
    {
      name: "efg:current",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ signature: state.signature }),
      merge: (persisted, current) => ({
        ...current,
        signature: (persisted as { signature?: unknown } | undefined)?.signature
          ? parseSignature((persisted as { signature: unknown }).signature)
          : current.signature,
      }),
    },
  ),
);

export const useHistory = () => useStudio.temporal.getState();
