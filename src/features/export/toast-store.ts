import { create } from "zustand";

/** One short status line ("Copied"), read by a polite live region so screen readers hear it too. */

interface ToastState {
  message: string;
  tone: "ok" | "bad";
  show: (message: string, tone?: "ok" | "bad") => void;
}

let timer: ReturnType<typeof setTimeout> | undefined;

export const useToast = create<ToastState>()((set) => ({
  message: "",
  tone: "ok",
  show: (message, tone = "ok") => {
    clearTimeout(timer);
    set({ message, tone });
    timer = setTimeout(() => set({ message: "" }), 3500);
  },
}));

export const toast = (message: string, tone?: "ok" | "bad") =>
  useToast.getState().show(message, tone);
