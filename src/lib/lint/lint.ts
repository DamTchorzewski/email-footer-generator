/**
 * The compatibility linter: checks a signature's HTML against the rules that break signatures in real clients.
 * Pure (a DOMParser is the only browser API; jsdom in the unit tests). Each issue names the clients it protects.
 */

export type LintLevel = "error" | "warning" | "info";
export type ClientId = "gmail" | "outlook-classic" | "outlook-new" | "apple-mail" | "all";

export interface LintIssue {
  id: string;
  level: LintLevel;
  message: string;
  clients: ClientId[];
  /** How many places in the HTML the rule found. */
  count: number;
}

export interface LintReport {
  /** UTF-8 size of the HTML, the number Gmail clips at. */
  bytes: number;
  issues: LintIssue[];
}

/** Gmail cuts a message whose HTML is larger than this and hides the rest behind "View entire message". */
export const GMAIL_CLIP_BYTES = 102 * 1024;
/** A signature should leave most of the budget to the message it is added to. */
export const GMAIL_WARN_BYTES = 25 * 1024;
export const MAX_WIDTH = 600;

interface Rule {
  id: string;
  level: LintLevel;
  clients: ClientId[];
  message: string;
  /** How many places break the rule. */
  count: (doc: Document, html: string) => number;
}

const imgs = (doc: Document) => [...doc.querySelectorAll("img")];
const styled = (doc: Document) => [...doc.querySelectorAll<HTMLElement>("[style]")];
const styleHas = (doc: Document, re: RegExp) =>
  styled(doc).filter((el) => re.test(el.getAttribute("style") ?? "")).length;

const RULES: Rule[] = [
  {
    id: "base64-image",
    level: "error",
    clients: ["gmail", "outlook-classic"],
    message:
      "Embedded (Base64) images: Gmail blocks them and Outlook turns them into attachments. Host the image and link it.",
    count: (doc) => imgs(doc).filter((i) => /^\s*data:/i.test(i.getAttribute("src") ?? "")).length,
  },
  {
    id: "svg",
    level: "error",
    clients: ["gmail", "outlook-classic"],
    message: "SVG images or inline <svg>: Gmail and Outlook Classic do not show them. Use PNG.",
    count: (doc) =>
      doc.querySelectorAll("svg").length +
      imgs(doc).filter((i) => /\.svg(\?|#|$)/i.test(i.getAttribute("src") ?? "")).length,
  },
  {
    id: "webp",
    level: "warning",
    clients: ["outlook-classic"],
    message: "WebP images: Outlook Classic shows an empty box. Use PNG or JPG.",
    count: (doc) =>
      imgs(doc).filter((i) => /\.webp(\?|#|$)/i.test(i.getAttribute("src") ?? "")).length,
  },
  {
    id: "img-size-attributes",
    level: "warning",
    clients: ["outlook-classic"],
    message:
      "Images without width and height attributes: Outlook Classic shows them at their file size (a 2x retina file twice as big).",
    count: (doc) =>
      imgs(doc).filter((i) => !i.hasAttribute("width") || !i.hasAttribute("height")).length,
  },
  {
    id: "img-alt",
    level: "warning",
    clients: ["all"],
    message:
      "Images without alt text: shown as an empty box while images are blocked, and silent for screen readers.",
    count: (doc) => imgs(doc).filter((i) => !i.hasAttribute("alt")).length,
  },
  {
    id: "img-insecure",
    level: "warning",
    clients: ["gmail", "apple-mail"],
    message: "Images over plain http: blocked or shown as broken by clients that require https.",
    count: (doc) => imgs(doc).filter((i) => /^\s*http:/i.test(i.getAttribute("src") ?? "")).length,
  },
  {
    id: "too-wide",
    level: "warning",
    clients: ["all"],
    message: `Wider than ${MAX_WIDTH} px: cut or scaled down on phones and in the Outlook reading pane.`,
    count: (doc) =>
      [...doc.querySelectorAll("[width]")].filter(
        (el) => Number.parseInt(el.getAttribute("width") ?? "", 10) > MAX_WIDTH,
      ).length +
      styled(doc).filter((el) => {
        const m = /(?:^|;)\s*(?:min-)?width\s*:\s*(\d+)px/i.exec(el.getAttribute("style") ?? "");
        return m?.[1] ? Number(m[1]) > MAX_WIDTH : false;
      }).length,
  },
  {
    id: "unsafe-link",
    level: "error",
    clients: ["all"],
    message:
      "Links with a javascript: or data: address: clients remove them, and they look like phishing.",
    count: (doc) =>
      [...doc.querySelectorAll("a[href]")].filter((a) =>
        /^\s*(javascript|data|vbscript):/i.test(a.getAttribute("href") ?? ""),
      ).length,
  },
  {
    id: "empty-link",
    level: "warning",
    clients: ["all"],
    message: "Links without an address (or #): they do nothing when clicked.",
    count: (doc) =>
      [...doc.querySelectorAll("a")].filter((a) => {
        const href = (a.getAttribute("href") ?? "").trim();
        return !href || href === "#";
      }).length,
  },
  {
    id: "stripped-elements",
    level: "error",
    clients: ["all"],
    message: "<script>, <form>, <iframe>, <video> or <object>: every client removes them.",
    count: (doc) => doc.querySelectorAll("script, form, iframe, video, object, embed").length,
  },
  {
    id: "word-background-image",
    level: "warning",
    clients: ["outlook-classic"],
    message:
      "CSS background images: the Word engine of Outlook Classic ignores them (VML would be needed).",
    count: (doc) => styleHas(doc, /background(-image)?\s*:[^;]*url\(/i),
  },
  {
    id: "word-layout",
    level: "warning",
    clients: ["outlook-classic"],
    message:
      "display:flex/grid, float or position: the Word engine ignores them and the layout falls apart. Use tables.",
    count: (doc) =>
      styleHas(
        doc,
        /display\s*:\s*(flex|grid|inline-flex)|(^|;)\s*float\s*:|(^|;)\s*position\s*:/i,
      ),
  },
  {
    id: "word-border-radius",
    level: "info",
    clients: ["outlook-classic"],
    message:
      "Rounded corners (border-radius): Outlook Classic shows square corners. The design still works.",
    count: (doc) => styleHas(doc, /border-radius\s*:\s*(?!0(px)?\s*(;|$))/i),
  },
  {
    id: "word-box-shadow",
    level: "info",
    clients: ["outlook-classic", "gmail"],
    message: "Shadows (box-shadow): not shown by Outlook Classic or Gmail.",
    count: (doc) => styleHas(doc, /box-shadow\s*:/i),
  },
  {
    id: "style-block",
    level: "info",
    clients: ["gmail"],
    message:
      "A <style> block (the dark-mode rules): Apple Mail and Outlook.com use it; Gmail drops it and inverts the colours itself.",
    count: (doc) => doc.querySelectorAll("style").length,
  },
];

export function lintHtml(html: string): LintReport {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const bytes = new TextEncoder().encode(html).length;
  const issues: LintIssue[] = [];

  if (bytes >= GMAIL_CLIP_BYTES) {
    issues.push({
      id: "gmail-clip",
      level: "error",
      clients: ["gmail"],
      message: `${kb(bytes)} of HTML: over Gmail's 102 KB limit, so Gmail clips the message and hides the signature.`,
      count: 1,
    });
  } else if (bytes >= GMAIL_WARN_BYTES) {
    issues.push({
      id: "gmail-clip",
      level: "warning",
      clients: ["gmail"],
      message: `${kb(bytes)} of HTML: a long thread plus this signature can pass Gmail's 102 KB clipping limit.`,
      count: 1,
    });
  }

  for (const rule of RULES) {
    const count = rule.count(doc, html);
    if (count > 0) {
      issues.push({
        id: rule.id,
        level: rule.level,
        clients: rule.clients,
        message: rule.message,
        count,
      });
    }
  }
  const order: Record<LintLevel, number> = { error: 0, warning: 1, info: 2 };
  issues.sort((a, b) => order[a.level] - order[b.level]);
  return { bytes, issues };
}

export function kb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}
