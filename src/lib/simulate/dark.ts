import { invertLightness, parseColor, rgbToHsl, toHex, type Rgb } from "../color";

/**
 * Pure transforms of a signature's HTML that show what an e-mail client does to it. They model the documented
 * behaviour of each client, not the client itself: docs/email-html.md says to send a test e-mail before a rollout.
 */

export type DarkMode = "off" | "apple" | "outlook" | "gmail";

export const DARK_MODES: { id: DarkMode; label: string; detail: string }[] = [
  { id: "off", label: "Light", detail: "No dark mode." },
  {
    id: "apple",
    label: "Apple Mail / iOS",
    detail: "Honours the signature's own prefers-color-scheme rules.",
  },
  {
    id: "outlook",
    label: "Outlook (partial)",
    detail: "Darkens light backgrounds and lightens dark text; applies [data-ogsc] rules.",
  },
  {
    id: "gmail",
    label: "Gmail app (full)",
    detail: "Inverts every colour and ignores the signature's CSS.",
  },
];

type ColorFn = (property: string, color: Rgb) => Rgb;

const COLOR_TOKEN = /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\([^)]*\)/gi;

/** Applies `fn` to every colour in inline styles and in `bgcolor`/`color` attributes. */
export function mapColors(html: string, fn: ColorFn): string {
  const swap = (property: string, value: string) =>
    value.replace(COLOR_TOKEN, (token) => {
      const rgb = parseColor(token);
      return rgb ? toHex(fn(property, rgb)) : token;
    });
  return html
    .replace(/\sstyle="([^"]*)"/gi, (_m, style: string) => {
      const out = style
        .split(";")
        .map((decl) => {
          const i = decl.indexOf(":");
          if (i < 0) return decl;
          const prop = decl.slice(0, i).trim().toLowerCase();
          return `${decl.slice(0, i)}:${swap(prop, decl.slice(i + 1))}`;
        })
        .join(";");
      return ` style="${out}"`;
    })
    .replace(/\s(bgcolor|color)="([^"]*)"/gi, (_m, attr: string, value: string) => {
      const prop = attr.toLowerCase() === "bgcolor" ? "background-color" : "color";
      return ` ${attr}="${swap(prop, value)}"`;
    });
}

const isBackground = (prop: string) => prop.startsWith("background");

/** Outlook's partial inversion: only light backgrounds and dark text or borders change. */
function partial(prop: string, rgb: Rgb): Rgb {
  const { l } = rgbToHsl(rgb);
  if (isBackground(prop)) return l > 0.55 ? invertLightness(rgb) : rgb;
  return l < 0.45 ? invertLightness(rgb) : rgb;
}

export function simulateDarkMode(html: string, mode: DarkMode): string {
  switch (mode) {
    case "off":
      return html;
    case "apple":
      return html.replace(/@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)/gi, "@media all");
    case "outlook":
      return mapColors(html, partial).replace(/class="efg-root"/, 'data-ogsc="" class="efg-root"');
    case "gmail":
      return mapColors(html.replace(/<style[\s\S]*?<\/style>/gi, ""), (_p, rgb) =>
        invertLightness(rgb),
      );
  }
}

/** The page background each client paints in dark mode, behind the signature. */
export const DARK_BACKGROUND: Record<DarkMode, string> = {
  off: "#ffffff",
  apple: "#1c1c1e",
  outlook: "#262626",
  gmail: "#202124",
};
