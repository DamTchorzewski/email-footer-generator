/**
 * Formatting of the compiler's own output for the "copy raw HTML" button: `minifyHtml` drops the line breaks and
 * the indentation between tags, `formatHtml` puts each table, row and cell on its own indented line. Both keep the
 * MSO conditional comments, which Outlook Classic reads, and drop any other comment.
 */

const BLOCK = /^(html|head|body|table|tbody|tr|td|style|title|meta|!doctype)$/i;

export function minifyHtml(html: string): string {
  return (
    html
      .replace(/<!--(?!\[if |<!\[endif\])[\s\S]*?-->/g, "")
      .replace(/>\s+</g, "><")
      // the compiler writes no line break inside text (a disclaimer line break is a <br>)
      .replace(/\s*\n\s*/g, "")
      .replace(/\s{2,}/g, " ")
      .trim()
  );
}

export function formatHtml(html: string): string {
  const tokens = minifyHtml(html)
    .split(/(<!--[\s\S]*?-->|<[^>]+>)/)
    .filter(Boolean);
  const out: string[] = [];
  let depth = 0;
  let line = "";
  const flush = () => {
    if (line.trim()) out.push("  ".repeat(depth) + line.trim());
    line = "";
  };
  for (const token of tokens) {
    const tag = /^<\/?([a-z!][a-z0-9]*)/i.exec(token)?.[1] ?? "";
    const isBlock = BLOCK.test(tag) || token.startsWith("<!--");
    if (!isBlock) {
      line += token;
      continue;
    }
    flush();
    if (token.startsWith("</")) {
      depth = Math.max(0, depth - 1);
      out.push("  ".repeat(depth) + token);
    } else {
      out.push("  ".repeat(depth) + token);
      const opens = !/^(meta|!doctype)$/i.test(tag) && !token.startsWith("<!--");
      if (opens) depth++;
    }
  }
  flush();
  return out.join("\n") + "\n";
}
