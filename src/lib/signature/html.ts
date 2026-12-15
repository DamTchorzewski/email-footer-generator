import { escapeHtml } from "./escape";

/**
 * Building blocks of e-mail-safe HTML. Every table is a layout table (`role="presentation"`, no padding, spacing
 * or border attributes left to the client's defaults), every image carries `width` and `height` attributes, and
 * every style is inline: the rules of docs/email-html.md.
 */

export type Attrs = Record<string, string | number | undefined | false>;

/** Joins CSS declarations, dropping empty ones: `{ color: "#000", margin: undefined }` → `color:#000;`. */
export function css(styles: Record<string, string | number | undefined | false>): string {
  return Object.entries(styles)
    .filter(([, v]) => v !== undefined && v !== false && v !== "")
    .map(([k, v]) => `${k}:${String(v)};`)
    .join("");
}

/** Writes attributes in the given order, escaped; `undefined`/`false` drops one. */
export function attrs(list: Attrs): string {
  return Object.entries(list)
    .filter(([, v]) => v !== undefined && v !== false && v !== "")
    .map(([k, v]) => ` ${k}="${escapeHtml(String(v))}"`)
    .join("");
}

const LAYOUT = { role: "presentation", cellpadding: 0, cellspacing: 0, border: 0 };

export function table(rows: string, extra: Attrs = {}): string {
  return `<table${attrs({ ...LAYOUT, ...extra })}>${rows}</table>`;
}

export function tr(cells: string): string {
  return `<tr>${cells}</tr>`;
}

export function td(content: string, extra: Attrs = {}): string {
  return `<td${attrs(extra)}>${content}</td>`;
}

/** One full-width row with one cell: the usual way to stack lines. */
export function row(content: string, extra: Attrs = {}): string {
  return tr(td(content, extra));
}

export interface ImgOptions {
  src: string;
  width: number;
  height: number;
  alt: string;
  style?: Record<string, string | number | undefined | false>;
  className?: string;
}

export function img({ src, width, height, alt, style = {}, className }: ImgOptions): string {
  return `<img${attrs({
    src,
    width,
    height,
    alt,
    class: className,
    style: css({
      display: "block",
      border: 0,
      outline: "none",
      "text-decoration": "none",
      width: `${width}px`,
      height: `${height}px`,
      ...style,
    }),
  })}>`;
}

export function link(
  href: string,
  content: string,
  style: Record<string, string | number | undefined | false>,
  className?: string,
): string {
  if (!href) return content;
  return `<a${attrs({ href, target: "_blank", rel: "noopener", class: className, style: css(style) })}>${content}</a>`;
}

/** An empty spacer row of the given height (an empty cell with a 1 px font so Outlook keeps it exact). */
export function spacer(height: number): string {
  if (height <= 0) return "";
  return row("&nbsp;", {
    height,
    style: css({ height: `${height}px`, "font-size": "1px", "line-height": "1px" }),
  });
}
