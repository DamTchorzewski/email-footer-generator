/** Browser helpers of the export: download a file, copy to the clipboard. Nothing leaves the browser. */

export function download(name: string, content: Blob | string, type = "text/html"): void {
  const blob =
    typeof content === "string" ? new Blob([content], { type: `${type};charset=utf-8` }) : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Copies the signature as rich content (what a signature editor pastes) with a plain-text twin. Browsers without
 * ClipboardItem get the HTML as text.
 */
export async function copyRich(html: string, text: string): Promise<void> {
  if (typeof ClipboardItem !== "undefined") {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([text], { type: "text/plain" }),
      }),
    ]);
    return;
  }
  await navigator.clipboard.writeText(html);
}

export async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}

/** Reads a file the user picked, as text. */
export function readText(file: File): Promise<string> {
  return file.text();
}
