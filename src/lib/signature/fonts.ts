import type { FontId } from "./schema";

/** The e-mail-safe fonts: installed on Windows, macOS, iOS and Android, so no web font is needed. */
export const FONTS: Record<FontId, { label: string; stack: string }> = {
  arial: { label: "Arial", stack: "Arial, Helvetica, sans-serif" },
  verdana: { label: "Verdana", stack: "Verdana, Geneva, sans-serif" },
  georgia: { label: "Georgia", stack: "Georgia, 'Times New Roman', Times, serif" },
  trebuchet: { label: "Trebuchet MS", stack: "'Trebuchet MS', Arial, Helvetica, sans-serif" },
  tahoma: { label: "Tahoma", stack: "Tahoma, Verdana, Geneva, sans-serif" },
};
