import { escapeHtml } from "./escape";
import { FONTS } from "./fonts";
import { css, img, link, row, spacer, table, td, tr } from "./html";
import type { Signature, SocialId, TemplateId } from "./schema";
import { MAX_WIDTH } from "./schema";
import { displayUrl, mailtoHref, safeUrl, telHref, whatsappHref, withUtm } from "./url";

/**
 * The compiler: a pure function from a signature design to e-mail-safe HTML. No DOM, no React, no clock: the same
 * design always gives the same bytes (snapshot-tested in compile.test.ts). Rules: docs/email-html.md.
 */

export interface CompileOptions {
  /** Base URL of the icons/ and samples/ folders (src/config/product.ts). */
  assetBase: string;
}

export interface CompiledSignature {
  /** A complete HTML document: meta tags, dark-mode CSS, the signature. For `.html` files and Outlook Classic. */
  document: string;
  /** The `<style>` and the signature table only: what is copied into a client's signature editor. */
  fragment: string;
  /** A plain-text version for the clipboard and text-only e-mails. */
  text: string;
}

export const SOCIAL_LABELS: Record<SocialId, string> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  x: "X",
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
};

/** Class names the dark-mode CSS targets (clients that drop `<style>` keep the inline light colours). */
const C = {
  root: "efg-root",
  text: "efg-text",
  muted: "efg-muted",
  link: "efg-link",
  primary: "efg-primary",
  divider: "efg-divider",
} as const;

interface Ctx {
  s: Signature;
  base: string;
  font: string;
  fs: number;
  sp: number;
  /** The side a line starts on and the side it ends on (swapped for right-to-left). */
  start: "left" | "right";
  end: "left" | "right";
  href: (url: string, target: "website" | "social" | "cta") => string;
}

function context(s: Signature, { assetBase }: CompileOptions): Ctx {
  const rtl = s.style.rtl;
  return {
    s,
    base: assetBase.replace(/\/$/, ""),
    font: FONTS[s.style.font].stack,
    fs: s.style.fontSize,
    sp: s.style.spacing,
    start: rtl ? "right" : "left",
    end: rtl ? "left" : "right",
    href: (url, target) =>
      s.utm.enabled && s.utm[target] && url ? withUtm(url, utmParams(s)) : url,
  };
}

const textStyle = (c: Ctx, size: number, color: string, extra: Record<string, string> = {}) => ({
  "font-family": c.font,
  "font-size": `${size}px`,
  "line-height": `${Math.round(size * 1.4)}px`,
  color,
  "text-align": c.start,
  ...extra,
});

function icon(
  c: Ctx,
  name: string,
  label: string,
  size = c.s.style.iconSize,
  inline = false,
): string {
  return img({
    src: `${c.base}/icons/${name}-${c.s.style.iconStyle}.png`,
    width: size,
    height: size,
    alt: label,
    style: inline ? { display: "inline-block", "vertical-align": "middle" } : {},
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Blocks

function avatar(c: Ctx): string {
  const { avatarUrl, name } = c.s.person;
  const src = safeUrl(avatarUrl);
  if (!src) return "";
  const size = c.s.style.avatarSize;
  const radius = { square: "0", rounded: "12px", circle: "50%" }[c.s.style.avatarShape];
  return img({
    src,
    width: size,
    height: size,
    alt: name || "Photo",
    style: { "border-radius": radius === "0" ? undefined : radius },
  });
}

function logo(c: Ctx): string {
  const { logoUrl, logoWidth, logoHeight, name } = c.s.company;
  const src = safeUrl(logoUrl);
  if (!src) return "";
  const image = img({ src, width: logoWidth, height: logoHeight, alt: name || "Logo" });
  return link(c.href(safeUrl(c.s.contact.website), "website"), image, {
    "text-decoration": "none",
  });
}

/** Name (with pronouns), then title · department, then the company unless the layout shows a logo instead. */
function identity(c: Ctx, { company = true, compact = false } = {}): string {
  const { name, pronouns, title, department } = c.s.person;
  const { style } = c.s;
  const rows: string[] = [];
  if (name || pronouns) {
    const pron = pronouns
      ? ` <span class="${C.muted}" style="${css({ color: style.muted, "font-weight": "normal", "font-size": `${c.fs - 2}px` })}">(${escapeHtml(pronouns)})</span>`
      : "";
    rows.push(
      row(`${escapeHtml(name)}${pron}`, {
        class: C.text,
        style: css(
          textStyle(c, compact ? c.fs + 1 : c.fs + 5, style.text, { "font-weight": "bold" }),
        ),
      }),
    );
  }
  const role = [title, department, company ? c.s.company.name : ""].filter(Boolean);
  if (role.length) {
    rows.push(
      row(role.map(escapeHtml).join(" | "), {
        class: C.primary,
        style: css(textStyle(c, c.fs, style.primary)),
      }),
    );
  }
  return rows.length ? table(rows.join("")) : "";
}

interface ContactItem {
  icon: string;
  label: string;
  text: string;
  href: string;
}

function contactItems(c: Ctx): ContactItem[] {
  const { phone, mobile, email, website, address } = c.s.contact;
  const site = safeUrl(website);
  const items: ContactItem[] = [];
  if (phone) items.push({ icon: "phone", label: "Phone", text: phone, href: telHref(phone) });
  if (mobile)
    items.push({ icon: "smartphone", label: "Mobile", text: mobile, href: telHref(mobile) });
  if (email) items.push({ icon: "mail", label: "E-mail", text: email, href: mailtoHref(email) });
  if (site)
    items.push({
      icon: "globe",
      label: "Website",
      text: displayUrl(site),
      href: c.href(site, "website"),
    });
  if (address) items.push({ icon: "map-pin", label: "Address", text: address, href: "" });
  return items;
}

function itemText(c: Ctx, item: ContactItem): string {
  const label = escapeHtml(item.text);
  return item.href
    ? link(item.href, label, { color: c.s.style.link, "text-decoration": "none" }, C.link)
    : label;
}

/** One line per item, an icon cell before the text. */
function contactStack(c: Ctx, icons = true): string {
  const items = contactItems(c);
  if (!items.length) return "";
  const size = c.s.style.iconSize;
  const rows = items.map((item, i) => {
    const pad = i < items.length - 1 ? 4 : 0;
    const iconCell = icons
      ? td(icon(c, item.icon, item.label, size), {
          width: size,
          valign: "middle",
          style: css({
            width: `${size}px`,
            [`padding-${c.end}`]: "8px",
            "padding-bottom": `${pad}px`,
          }),
        })
      : "";
    return tr(
      iconCell +
        td(itemText(c, item), {
          valign: "middle",
          class: C.text,
          style: css({ ...textStyle(c, c.fs - 1, c.s.style.text), "padding-bottom": `${pad}px` }),
        }),
    );
  });
  return table(rows.join(""));
}

/** All items on one line, separated by a muted bar; small inline icons optional. */
function contactInline(c: Ctx, icons = false): string {
  const items = contactItems(c);
  if (!items.length) return "";
  const size = Math.min(c.s.style.iconSize, 16);
  const sep = `<span class="${C.muted}" style="${css({ color: c.s.style.divider })}">&nbsp;&nbsp;|&nbsp;&nbsp;</span>`;
  const parts = items.map(
    (item) =>
      (icons ? `${icon(c, item.icon, item.label, size, true)}&nbsp;` : "") + itemText(c, item),
  );
  return table(
    row(parts.join(sep), { class: C.text, style: css(textStyle(c, c.fs - 1, c.s.style.text)) }),
  );
}

function socialRow(c: Ctx): string {
  const size = c.s.style.iconSize + 2;
  const cells = (Object.keys(SOCIAL_LABELS) as SocialId[])
    .map((id) => {
      const value = c.s.social[id];
      const url = id === "whatsapp" ? whatsappHref(value) : safeUrl(value);
      return url ? { id, url: c.href(url, "social") } : undefined;
    })
    .filter((x) => x !== undefined)
    .map(({ id, url }, i, all) =>
      td(link(url, icon(c, id, SOCIAL_LABELS[id], size), { "text-decoration": "none" }), {
        style: css({ [`padding-${c.end}`]: i < all.length - 1 ? "8px" : undefined }),
      }),
    );
  return cells.length ? table(tr(cells.join(""))) : "";
}

/** A "bulletproof" button: the colour is on the cell (Outlook paints `bgcolor`), the link inside it. */
function cta(c: Ctx): string {
  const { enabled, text, url } = c.s.cta;
  const href = safeUrl(url);
  if (!enabled || !text || !href) return "";
  const { primary } = c.s.style;
  return table(
    row(
      link(c.href(href, "cta"), escapeHtml(text), {
        color: "#ffffff",
        "font-family": c.font,
        "font-size": `${c.fs - 1}px`,
        "font-weight": "bold",
        "line-height": `${c.fs + 4}px`,
        "text-decoration": "none",
        display: "inline-block",
      }),
      {
        bgcolor: primary,
        align: "center",
        style: css({
          "background-color": primary,
          "border-radius": "6px",
          padding: "8px 16px",
        }),
      },
    ),
  );
}

function legal(c: Ctx): string {
  const { legal: text } = c.s.company;
  if (!text) return "";
  return table(
    row(escapeHtml(text), {
      class: C.muted,
      style: css(textStyle(c, Math.max(10, c.fs - 3), c.s.style.muted)),
    }),
  );
}

function disclaimer(c: Ctx): string {
  if (!c.s.disclaimer) return "";
  const size = Math.max(10, c.fs - 4);
  return table(
    row(escapeHtml(c.s.disclaimer).replace(/\r?\n/g, "<br>"), {
      class: C.muted,
      style: css(textStyle(c, size, c.s.style.muted)),
    }),
    { width: "100%" },
  );
}

function hr(c: Ctx): string {
  return table(
    row("&nbsp;", {
      height: 1,
      class: C.divider,
      style: css({
        "border-top": `1px solid ${c.s.style.divider}`,
        "font-size": "1px",
        "line-height": "1px",
        height: "1px",
      }),
    }),
    { width: "100%" },
  );
}

/** Stacks the non-empty blocks as rows, `gap` px apart. */
function stack(blocks: string[], gap: number): string {
  return blocks
    .filter(Boolean)
    .map((b, i) => (i ? spacer(gap) : "") + row(b))
    .join("");
}

// ---------------------------------------------------------------------------------------------------------------
// Layouts

const footer = (c: Ctx) => [cta(c), legal(c), disclaimer(c)];

const templates: Record<TemplateId, (c: Ctx) => string> = {
  /** Photo on the start side, name, contact lines and social icons next to it; logo under the text. */
  classic(c) {
    const photo = avatar(c);
    const main = table(stack([identity(c), contactStack(c), socialRow(c), logo(c)], c.sp));
    const top = table(
      tr(
        (photo
          ? td(photo, {
              valign: "top",
              width: c.s.style.avatarSize,
              style: css({ [`padding-${c.end}`]: `${c.sp + 6}px` }),
            })
          : "") + td(main, { valign: "top" }),
      ),
    );
    return stack([top, ...footer(c)], c.sp);
  },

  /** Everything in one column with a rule under the name. */
  vertical(c) {
    return stack(
      [avatar(c), identity(c), hr(c), contactStack(c), socialRow(c), logo(c), ...footer(c)],
      c.sp,
    );
  },

  /** No images but the social icons: name and role on two lines, contact on one. */
  compact(c) {
    return stack(
      [identity(c, { compact: true }), contactInline(c), socialRow(c), cta(c), disclaimer(c)],
      Math.round(c.sp / 2),
    );
  },

  /** A colour band with the company name and website, then the person and the contact in two columns. */
  corporate(c) {
    const { primary } = c.s.style;
    const site = safeUrl(c.s.contact.website);
    const bandText = (content: string, align: string) =>
      td(content, {
        align,
        valign: "middle",
        style: css({
          ...textStyle(c, c.fs, "#ffffff", { "font-weight": "bold", "text-align": align }),
          padding: `10px ${c.sp + 4}px`,
        }),
      });
    const band = table(
      tr(
        bandText(escapeHtml(c.s.company.name), c.start) +
          (site
            ? bandText(
                link(c.href(site, "website"), escapeHtml(displayUrl(site)), {
                  color: "#ffffff",
                  "text-decoration": "none",
                }),
                c.end,
              )
            : ""),
      ),
      { width: "100%", bgcolor: primary, style: css({ "background-color": primary }) },
    );
    const columns = table(
      tr(
        td(table(stack([identity(c, { company: false }), socialRow(c)], c.sp)), {
          valign: "top",
          style: css({ [`padding-${c.end}`]: `${c.sp * 2}px` }),
        }) +
          td(contactStack(c), {
            valign: "top",
            class: C.divider,
            style: css({
              [`border-${c.start}`]: `2px solid ${c.s.style.divider}`,
              [`padding-${c.start}`]: `${c.sp * 2}px`,
            }),
          }),
      ),
    );
    return stack([band, columns, logo(c), ...footer(c)], c.sp);
  },

  /** A big logo on the start side, a vertical rule, then the person. */
  "big-logo"(c) {
    const mark = logo(c);
    const main = table(
      stack([identity(c, { company: !mark }), contactStack(c), socialRow(c)], c.sp),
    );
    const top = table(
      tr(
        (mark
          ? td(mark, {
              valign: "middle",
              style: css({ [`padding-${c.end}`]: `${c.sp * 2}px` }),
            })
          : "") +
          td(main, {
            valign: "middle",
            class: mark ? C.divider : undefined,
            style: mark
              ? css({
                  [`border-${c.start}`]: `2px solid ${c.s.style.divider}`,
                  [`padding-${c.start}`]: `${c.sp * 2}px`,
                })
              : undefined,
          }),
      ),
    );
    return stack([top, ...footer(c)], c.sp);
  },

  /** A thin accent bar in the primary colour, photo and name side by side, contact on one line with icons. */
  modern(c) {
    const photo = avatar(c);
    const head = table(
      tr(
        (photo
          ? td(photo, {
              valign: "middle",
              width: c.s.style.avatarSize,
              style: css({ [`padding-${c.end}`]: `${c.sp + 4}px` }),
            })
          : "") + td(identity(c), { valign: "middle" }),
      ),
    );
    const body = table(stack([head, contactInline(c, true), socialRow(c), cta(c)], c.sp));
    const accent = table(
      tr(
        td("&nbsp;", {
          width: 4,
          bgcolor: c.s.style.primary,
          style: css({
            width: "4px",
            "background-color": c.s.style.primary,
            "font-size": "1px",
            "line-height": "1px",
          }),
        }) + td(body, { valign: "top", style: css({ [`padding-${c.start}`]: `${c.sp + 4}px` }) }),
      ),
    );
    return stack([accent, logo(c), legal(c), disclaimer(c)], c.sp);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Output

/** Dark-mode rules with the user's colours: Apple Mail and iOS Mail read the media query, Outlook.com `[data-ogsc]`. */
function darkCss(s: Signature): string {
  if (!s.dark.enabled) return "";
  const d = s.dark;
  const rules = (prefix: string) =>
    [
      `${prefix}.${C.text}{color:${d.text} !important;}`,
      `${prefix}.${C.muted}{color:${d.muted} !important;}`,
      `${prefix}.${C.link}{color:${d.link} !important;}`,
      `${prefix}.${C.primary}{color:${d.primary} !important;}`,
      `${prefix}.${C.divider}{border-color:${d.divider} !important;}`,
    ].join("");
  return `<style type="text/css">@media (prefers-color-scheme: dark){${rules("")}}${rules("[data-ogsc] ")}</style>`;
}

function body(c: Ctx): string {
  const width = Math.min(c.s.style.width, MAX_WIDTH);
  const dir = c.s.style.rtl ? "rtl" : "ltr";
  const inner = templates[c.s.template](c);
  const root = table(inner, {
    width,
    dir,
    class: C.root,
    style: css({
      width: "100%",
      "max-width": `${width}px`,
      "border-collapse": "collapse",
      "font-family": c.font,
      "font-size": `${c.fs}px`,
      color: c.s.style.text,
    }),
  });
  return (
    `<!--[if mso]><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="${width}"><tr><td><![endif]-->` +
    root +
    `<!--[if mso]></td></tr></table><![endif]-->`
  );
}

/** The plain-text twin: one fact per line, links spelled out. */
export function toPlainText(s: Signature): string {
  const lines: string[] = [];
  const { person, contact, company } = s;
  lines.push([person.name, person.pronouns && `(${person.pronouns})`].filter(Boolean).join(" "));
  lines.push([person.title, person.department, company.name].filter(Boolean).join(" | "));
  if (contact.phone) lines.push(`Phone: ${contact.phone}`);
  if (contact.mobile) lines.push(`Mobile: ${contact.mobile}`);
  if (contact.email) lines.push(`E-mail: ${contact.email}`);
  const site = safeUrl(contact.website);
  if (site) lines.push(displayUrl(site));
  if (contact.address) lines.push(contact.address);
  for (const id of Object.keys(SOCIAL_LABELS) as SocialId[]) {
    const url = id === "whatsapp" ? whatsappHref(s.social[id]) : safeUrl(s.social[id]);
    if (url) lines.push(`${SOCIAL_LABELS[id]}: ${url}`);
  }
  const ctaUrl = safeUrl(s.cta.url);
  if (s.cta.enabled && s.cta.text && ctaUrl) lines.push(`${s.cta.text}: ${ctaUrl}`);
  if (company.legal) lines.push(company.legal);
  if (s.disclaimer) lines.push("", s.disclaimer);
  return lines
    .filter((l, i) => l || (i > 0 && lines[i - 1] !== ""))
    .join("\n")
    .trim();
}

export function compileSignature(s: Signature, options: CompileOptions): CompiledSignature {
  const c = context(s, options);
  const style = darkCss(s);
  const fragment = style + body(c);
  const title = s.person.name ? `Signature: ${s.person.name}` : "E-mail signature";
  const scheme = s.dark.enabled ? "light dark" : "light";
  const document =
    `<!DOCTYPE html>\n` +
    `<html lang="en" dir="${s.style.rtl ? "rtl" : "ltr"}" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">\n` +
    `<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n` +
    `<meta name="color-scheme" content="${scheme}">\n<meta name="supported-color-schemes" content="${scheme}">\n` +
    `<title>${escapeHtml(title)}</title>\n` +
    `<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->\n` +
    `${style}\n</head>\n<body style="margin:0;padding:0;">\n${body(c)}\n</body>\n</html>\n`;
  return { document, fragment, text: toPlainText(s) };
}

function utmParams({ utm }: Signature) {
  return { source: utm.source, medium: utm.medium, campaign: utm.campaign, content: utm.content };
}
