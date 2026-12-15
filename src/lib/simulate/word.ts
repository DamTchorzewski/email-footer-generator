/**
 * What the Word engine of Outlook Classic (Windows) does to a signature, as a pure transform: it reads the MSO
 * conditional comments, and ignores rounded corners, shadows, max-width, background images and flex/grid.
 */

const IGNORED = [
  /border-radius\s*:[^;"]*;?/gi,
  /box-shadow\s*:[^;"]*;?/gi,
  /max-width\s*:[^;"]*;?/gi,
  /background-image\s*:[^;"]*;?/gi,
  /display\s*:\s*(flex|grid|inline-flex)\s*;?/gi,
];

export function simulateWordEngine(html: string): string {
  let out = html.replace(/<!--\[if mso\]>([\s\S]*?)<!\[endif\]-->/gi, "$1");
  out = out.replace(/\sstyle="([^"]*)"/gi, (_m, style: string) => {
    let s = style;
    for (const re of IGNORED) s = s.replace(re, "");
    return ` style="${s}"`;
  });
  return out;
}
