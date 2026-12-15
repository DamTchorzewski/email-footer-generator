import { simulateDarkMode, type DarkMode } from "@/lib/simulate/dark";
import { simulateWordEngine } from "@/lib/simulate/word";
import type { ClientId } from "@/state/view";

/**
 * How each simulated client treats a pasted signature: its message font, which dark mode it applies, and what it
 * strips. Sources: docs/email-html.md (caniemail.com and the clients' own documentation).
 */
export interface ClientProfile {
  id: ClientId;
  label: string;
  font: string;
  fontSize: string;
  dark: DarkMode;
  /** What the client does to the signature HTML before showing it. */
  transform: (html: string) => string;
  note: string;
}

const stripStyle = (html: string) => html.replace(/<style[\s\S]*?<\/style>/gi, "");

export const CLIENTS: ClientProfile[] = [
  {
    id: "gmail",
    label: "Gmail",
    font: "Arial, Helvetica, sans-serif",
    fontSize: "14px",
    dark: "gmail",
    transform: stripStyle,
    note: "The signature editor drops <style>; the Gmail app inverts every colour in dark mode.",
  },
  {
    id: "outlook-new",
    label: "Outlook New",
    font: "Aptos, 'Segoe UI', Calibri, sans-serif",
    fontSize: "14.5px",
    dark: "outlook",
    transform: (html) => html,
    note: "Outlook New and Outlook.com keep the CSS and invert only light backgrounds and dark text.",
  },
  {
    id: "outlook-classic",
    label: "Outlook Classic",
    font: "Aptos, Calibri, 'Segoe UI', sans-serif",
    fontSize: "14.5px",
    dark: "outlook",
    transform: simulateWordEngine,
    note: "Word renders the HTML: MSO comments apply; rounded corners, shadows and max-width are ignored.",
  },
  {
    id: "apple-mail",
    label: "Apple Mail",
    font: "-apple-system, 'Helvetica Neue', Helvetica, sans-serif",
    fontSize: "14px",
    dark: "apple",
    transform: (html) => html,
    note: "Apple Mail and iOS Mail honour the signature's own prefers-color-scheme rules.",
  },
];

export function clientProfile(id: ClientId): ClientProfile {
  return CLIENTS.find((c) => c.id === id) ?? (CLIENTS[0] as ClientProfile);
}

/** The signature as the client would show it, in light or in its dark mode. */
export function renderForClient(fragment: string, id: ClientId, dark: boolean): string {
  const client = clientProfile(id);
  const shown = client.transform(fragment);
  return dark ? simulateDarkMode(shown, client.dark) : shown;
}
