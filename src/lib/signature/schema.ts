import { z } from "zod";

// Zod would probe `new Function` for its JIT, which the app's CSP (no unsafe-eval) reports as a violation.
z.config({ jitless: true });

/**
 * The whole design of one signature: what the studio edits, what the URL hash and the JSON export carry, what the
 * compiler turns into HTML. Every field has a default, so an old or partial config (a shared link, an imported
 * file, a CSV row) always parses into a complete one.
 */

export const TEMPLATE_IDS = [
  "classic",
  "vertical",
  "compact",
  "corporate",
  "big-logo",
  "modern",
] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const FONT_IDS = ["arial", "verdana", "georgia", "trebuchet", "tahoma"] as const;
export type FontId = (typeof FONT_IDS)[number];

export const SOCIAL_IDS = [
  "linkedin",
  "github",
  "x",
  "instagram",
  "facebook",
  "youtube",
  "whatsapp",
] as const;
export type SocialId = (typeof SOCIAL_IDS)[number];

export const ICON_STYLES = ["brand", "dark", "gray", "light"] as const;
export type IconStyle = (typeof ICON_STYLES)[number];

export const AVATAR_SHAPES = ["square", "rounded", "circle"] as const;
export type AvatarShape = (typeof AVATAR_SHAPES)[number];

/** The widest signature the compiler writes: wider ones are cut or scaled on phones and in Outlook. */
export const MAX_WIDTH = 600;

const text = (max = 200) => z.string().max(max).catch("").default("");
const color = (fallback: string) =>
  z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .catch(fallback)
    .default(fallback);
const int = (min: number, max: number, fallback: number) =>
  z.number().int().min(min).max(max).catch(fallback).default(fallback);
const bool = (fallback: boolean) => z.boolean().catch(fallback).default(fallback);
const pick = <T extends readonly [string, ...string[]]>(values: T, fallback: T[number]) =>
  z.enum(values).catch(fallback).default(fallback);

export const personSchema = z
  .object({
    name: text(),
    title: text(),
    department: text(),
    pronouns: text(40),
    avatarUrl: text(2000),
  })
  .prefault({});

export const contactSchema = z
  .object({
    phone: text(60),
    mobile: text(60),
    email: text(254),
    website: text(2000),
    address: text(300),
  })
  .prefault({});

export const companySchema = z
  .object({
    name: text(),
    logoUrl: text(2000),
    logoWidth: int(16, 600, 140),
    logoHeight: int(8, 400, 40),
    legal: text(300),
  })
  .prefault({});

export const socialSchema = z
  .object(
    Object.fromEntries(SOCIAL_IDS.map((id) => [id, text(2000)])) as Record<
      SocialId,
      ReturnType<typeof text>
    >,
  )
  .prefault({});

export const ctaSchema = z
  .object({
    enabled: bool(false),
    text: text(80),
    url: text(2000),
  })
  .prefault({});

export const styleSchema = z
  .object({
    /** The ready palette the colours came from (palettes.ts), or "custom". The colours below are what compiles. */
    palette: z.string().max(40).catch("custom").default("custom"),
    primary: color("#5a3ee8"),
    text: color("#1f2937"),
    muted: color("#6b7280"),
    link: color("#0f766e"),
    divider: color("#d1d5db"),
    font: pick(FONT_IDS, "arial"),
    fontSize: int(11, 18, 14),
    avatarShape: pick(AVATAR_SHAPES, "circle"),
    avatarSize: int(48, 140, 96),
    iconStyle: pick(ICON_STYLES, "brand"),
    iconSize: int(14, 24, 20),
    spacing: int(0, 32, 12),
    width: int(280, MAX_WIDTH, 520),
    rtl: bool(false),
  })
  .prefault({});

/** Colours the HTML switches to in clients that honour `prefers-color-scheme: dark` (Apple Mail, Outlook.com). */
export const darkSchema = z
  .object({
    enabled: bool(true),
    text: color("#f3f4f6"),
    muted: color("#9ca3af"),
    link: color("#5eead4"),
    primary: color("#a78bfa"),
    divider: color("#374151"),
  })
  .prefault({});

export const utmSchema = z
  .object({
    enabled: bool(false),
    source: text(100),
    medium: text(100),
    campaign: text(100),
    content: text(100),
    website: bool(true),
    social: bool(false),
    cta: bool(true),
  })
  .prefault({});

export const signatureSchema = z.object({
  version: z.literal(1).catch(1).default(1),
  template: pick(TEMPLATE_IDS, "classic"),
  person: personSchema,
  contact: contactSchema,
  company: companySchema,
  social: socialSchema,
  cta: ctaSchema,
  disclaimer: text(1500),
  style: styleSchema,
  dark: darkSchema,
  utm: utmSchema,
});

export type Signature = z.infer<typeof signatureSchema>;
export type SignatureInput = z.input<typeof signatureSchema>;

/** Parses anything into a complete signature; unknown keys are dropped, invalid values fall back to defaults. */
export function parseSignature(input: unknown): Signature {
  return signatureSchema.parse(typeof input === "object" && input !== null ? input : {});
}

/**
 * The sample the studio opens with. Invented: the person, the company and the numbers do not exist; the addresses
 * use the reserved example.com domain and the images are the app's own illustrations.
 */
export function sampleSignature(assetBase: string): Signature {
  return parseSignature({
    template: "classic",
    style: { palette: "footmark" },
    person: {
      name: "Maya Lindqvist",
      title: "Head of Product Design",
      department: "Design Studio",
      pronouns: "she/her",
      avatarUrl: `${assetBase}/samples/avatar.png`,
    },
    contact: {
      phone: "+48 22 100 20 30",
      mobile: "+48 600 100 200",
      email: "maya@example.com",
      website: "https://example.com",
      address: "ul. Przykładowa 1, 00-001 Warszawa",
    },
    company: {
      name: "Northlight Labs",
      logoUrl: `${assetBase}/samples/logo.png`,
      logoWidth: 140,
      logoHeight: 36,
      legal: "NIP 000-000-00-00 · KRS 0000000000",
    },
    social: {
      linkedin: "https://www.linkedin.com/company/example",
      github: "https://github.com/example",
      x: "https://x.com/example",
    },
    cta: {
      enabled: true,
      text: "Book a 20-minute call",
      url: "https://calendly.com/example/20min",
    },
    disclaimer:
      "This message may contain confidential information. If you are not the intended recipient, please tell the sender and delete it.",
  });
}
