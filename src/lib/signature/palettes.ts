import type { Signature } from "./schema";

/**
 * Ready colour palettes for the signature. Each sets the light colours (inline in the HTML) and the dark-mode colours
 * (the prefers-color-scheme and [data-ogsc] rules). palettes.test.ts checks the contrast of every text colour against
 * white, of white text on the accent (the button), and of the dark colours against each client's dark background.
 */

export interface Palette {
  id: string;
  label: string;
  light: Pick<Signature["style"], "primary" | "text" | "muted" | "link" | "divider">;
  dark: Pick<Signature["dark"], "primary" | "text" | "muted" | "link" | "divider">;
}

export const PALETTES = [
  {
    id: "footmark",
    label: "Violet and teal",
    light: {
      primary: "#5a3ee8",
      text: "#1f2937",
      muted: "#6b7280",
      link: "#0f766e",
      divider: "#d1d5db",
    },
    dark: {
      primary: "#a78bfa",
      text: "#f3f4f6",
      muted: "#9ca3af",
      link: "#5eead4",
      divider: "#374151",
    },
  },
  {
    id: "ocean",
    label: "Ocean blue",
    light: {
      primary: "#1d4ed8",
      text: "#0f172a",
      muted: "#475569",
      link: "#0369a1",
      divider: "#cbd5e1",
    },
    dark: {
      primary: "#93c5fd",
      text: "#f1f5f9",
      muted: "#94a3b8",
      link: "#7dd3fc",
      divider: "#334155",
    },
  },
  {
    id: "forest",
    label: "Forest green",
    light: {
      primary: "#15803d",
      text: "#1c1917",
      muted: "#57534e",
      link: "#166534",
      divider: "#d6d3d1",
    },
    dark: {
      primary: "#4ade80",
      text: "#f5f5f4",
      muted: "#a8a29e",
      link: "#86efac",
      divider: "#44403c",
    },
  },
  {
    id: "sunset",
    label: "Sunset orange",
    light: {
      primary: "#c2410c",
      text: "#292524",
      muted: "#57534e",
      link: "#b45309",
      divider: "#e7e5e4",
    },
    dark: {
      primary: "#fb923c",
      text: "#fafaf9",
      muted: "#a8a29e",
      link: "#fdba74",
      divider: "#44403c",
    },
  },
  {
    id: "berry",
    label: "Berry pink",
    light: {
      primary: "#be185d",
      text: "#1f2937",
      muted: "#6b7280",
      link: "#9d174d",
      divider: "#fbcfe8",
    },
    dark: {
      primary: "#f9a8d4",
      text: "#f9fafb",
      muted: "#9ca3af",
      link: "#f472b6",
      divider: "#4b5563",
    },
  },
  {
    id: "navy-gold",
    label: "Navy and gold",
    light: {
      primary: "#1e3a8a",
      text: "#111827",
      muted: "#4b5563",
      link: "#92400e",
      divider: "#e5e7eb",
    },
    dark: {
      primary: "#fcd34d",
      text: "#f9fafb",
      muted: "#9ca3af",
      link: "#fbbf24",
      divider: "#374151",
    },
  },
  {
    id: "graphite",
    label: "Graphite",
    light: {
      primary: "#111827",
      text: "#111827",
      muted: "#4b5563",
      link: "#1f2937",
      divider: "#e5e7eb",
    },
    dark: {
      primary: "#e5e7eb",
      text: "#f9fafb",
      muted: "#9ca3af",
      link: "#d1d5db",
      divider: "#4b5563",
    },
  },
] as const satisfies readonly Palette[];

export type PaletteId = (typeof PALETTES)[number]["id"];
export function findPalette(id: string): Palette | undefined {
  return PALETTES.find((p) => p.id === id);
}

/** The design in a palette: light and dark colours replaced, everything else kept. Unknown ids change nothing. */
export function applyPalette(s: Signature, id: string): Signature {
  const p = findPalette(id);
  if (!p) return s;
  return {
    ...s,
    style: { ...s.style, ...p.light, palette: p.id },
    dark: { ...s.dark, ...p.dark },
  };
}
