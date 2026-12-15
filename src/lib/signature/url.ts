/** URL helpers of the compiler: only safe schemes reach the HTML, and UTM parameters are added in one place. */

const SAFE_SCHEMES = new Set(["https:", "http:", "mailto:", "tel:"]);

/**
 * Turns what a person types into an absolute URL: `example.com/x` → `https://example.com/x`. Returns "" for an
 * empty value or a scheme that is not https, http, mailto or tel (`javascript:`, `data:`).
 */
export function safeUrl(input: string): string {
  const value = input.trim();
  if (!value) return "";
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value)
    ? value
    : `https://${value.replace(/^\/+/, "")}`;
  try {
    const url = new URL(withScheme);
    return SAFE_SCHEMES.has(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

/** `+48 22 100-20-30` → `tel:+48221002030`; "" when there are no digits. */
export function telHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
  return /\d/.test(digits) ? `tel:${digits}` : "";
}

/** `maya@example.com` → `mailto:maya@example.com`; "" when it does not look like an address. */
export function mailtoHref(email: string): string {
  const value = email.trim();
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(value) ? `mailto:${value}` : "";
}

/** A WhatsApp value may be a link or a phone number: the number becomes `https://wa.me/<digits>`. */
export function whatsappHref(value: string): string {
  const v = value.trim();
  if (/^\+?[\d\s().-]{6,}$/.test(v)) return `https://wa.me/${v.replace(/\D/g, "")}`;
  return safeUrl(v);
}

/** The host and path a person reads: `https://www.example.com/` → `www.example.com`. */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export interface UtmParams {
  source: string;
  medium: string;
  campaign: string;
  content: string;
}

/**
 * Adds the non-empty UTM parameters to an http(s) URL, keeping its own query and hash; mailto and tel links and
 * parameters already present are left alone.
 */
export function withUtm(href: string, utm: UtmParams): string {
  if (!/^https?:/.test(href)) return href;
  const url = new URL(href);
  for (const key of ["source", "medium", "campaign", "content"] as const) {
    const name = `utm_${key}`;
    const v = utm[key].trim();
    if (v && !url.searchParams.has(name)) url.searchParams.set(name, v);
  }
  return url.href;
}
