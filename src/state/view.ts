import { create } from "zustand";

/** What the simulator shows. Not part of the design, so not in the undo history or the shared link. */

export type ClientId = "gmail" | "outlook-new" | "outlook-classic" | "apple-mail";
export type Device = "desktop" | "mobile";

interface ViewState {
  client: ClientId;
  device: Device;
  dark: boolean;
  /** The three dark-mode behaviours side by side under the preview. */
  compareDark: boolean;
  setClient: (client: ClientId) => void;
  setDevice: (device: Device) => void;
  setDark: (dark: boolean) => void;
  setCompareDark: (compareDark: boolean) => void;
}

export const useView = create<ViewState>()((set) => ({
  client: "gmail",
  device: "desktop",
  dark: false,
  compareDark: false,
  setClient: (client) => set({ client }),
  setDevice: (device) => set({ device }),
  setDark: (dark) => set({ dark }),
  setCompareDark: (compareDark) => set({ compareDark }),
}));
