/**
 * The product's name and addresses, in one place: a final name is a one-line change here (docs/decisions.md).
 * "Email Footer Generator" is a working name; the suggested "SigCraft" is taken by a paid signature generator.
 */
export const PRODUCT_NAME = "Email Footer Generator";
export const PRODUCT_TAGLINE = "Signature studio for real e-mail clients";
export const REPO_URL = "https://github.com/DamTchorzewski/email-footer-generator";
export const COMPANY_NAME = "DamReboot";
export const COMPANY_URL = "https://damreboot.pl";

/**
 * Where exported signatures load their images from: the files of public/ in this repository (icons/, samples/),
 * served by jsDelivr (docs/adr/0003). `@v1` follows the newest 1.x tag. jsDelivr serves public repositories only,
 * so the preview swaps this base for the app's own origin, and a self-hosted copy can be set with
 * VITE_ASSET_BASE_URL.
 */
export const DEFAULT_ASSET_BASE_URL =
  "https://cdn.jsdelivr.net/gh/DamTchorzewski/email-footer-generator@v1/public";

export const ASSET_BASE_URL: string = (
  import.meta.env.VITE_ASSET_BASE_URL || DEFAULT_ASSET_BASE_URL
).replace(/\/$/, "");
