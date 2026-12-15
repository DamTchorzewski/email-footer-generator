import { DARK_BACKGROUND } from "@/lib/simulate/dark";
import type { ClientProfile } from "./clients";

/** The invented e-mail the signature is previewed under. */
export const SAMPLE_MESSAGE = {
  to: "alex@example.org",
  subject: "Proposal for the Q1 design sprint",
  paragraphs: [
    "Hi Alex,",
    "Thanks for the call today. The proposal is attached; let me know if anything is unclear.",
    "Best regards,",
  ],
};

/** A full document for the preview frame: the client's message font and page colour, the text, the signature. */
export function messageDocument(
  signature: string,
  client: ClientProfile,
  dark: boolean,
  { bodyOnly = false } = {},
): string {
  const background = dark ? DARK_BACKGROUND[client.dark] : "#ffffff";
  const color = dark ? "#e8eaed" : "#202124";
  const text = bodyOnly ? "" : SAMPLE_MESSAGE.paragraphs.map((p) => `<p>${p}</p>`).join("");
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="color-scheme" content="${dark ? "dark" : "light"}"><style>html,body{margin:0;background:${background};color:${color};}body{padding:20px 24px 28px;font-family:${client.font};font-size:${client.fontSize};line-height:1.5;}p{margin:0 0 12px;}.efg-sig{margin-top:18px;}a{cursor:default;}</style></head><body>${text}<div class="efg-sig">${signature}</div></body></html>`;
}
