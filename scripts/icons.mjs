// Renders the signature icons (social networks and contact lines) to PNG files in public/icons/ and the sample
// images of the demo to public/samples/.
// E-mail clients block or mangle inline SVG, so a signature links PNG files served from the repository through
// jsDelivr (docs/adr/0003). Run `pnpm icons` after changing the list; the PNG files are committed.
//
// Each icon is drawn at 48 × 48 px: sharp at 24 px on a 2x (retina) screen, and at the default 20 px.
// Styles: brand (the network's own colour; slate for the contact icons), dark, gray and light.
// Sources: Simple Icons (CC0) for the networks, Lucide (ISC) for the contact icons, an own LinkedIn mark
// (Simple Icons removed LinkedIn at the brand owner's request).

import { mkdirSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import * as si from "simple-icons";

const SIZE = 48;
const OUT = "public/icons";

const STYLES = { dark: "#1f2937", gray: "#6b7280", light: "#e5e7eb" };

/** Filled 24 × 24 glyphs of the networks: [path, brand colour]. */
const social = {
  linkedin: [
    "M3 3h18v18H3z M7.1 10h2.6v8H7.1z M8.4 5.9a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z M11.4 10h2.5v1.1c.4-.7 1.3-1.3 2.7-1.3 2.8 0 3.3 1.8 3.3 4.2V18h-2.6v-3.5c0-.9 0-2-1.3-2s-1.5 1-1.5 2V18h-2.6z",
    "#0A66C2",
    "evenodd",
  ],
  github: [si.siGithub.path, `#${si.siGithub.hex}`],
  x: [si.siX.path, `#${si.siX.hex}`],
  instagram: [si.siInstagram.path, `#${si.siInstagram.hex}`],
  facebook: [si.siFacebook.path, `#${si.siFacebook.hex}`],
  youtube: [si.siYoutube.path, `#${si.siYoutube.hex}`],
  whatsapp: [si.siWhatsapp.path, `#${si.siWhatsapp.hex}`],
};

/** Stroked Lucide glyphs of the contact lines. */
const contact = ["phone", "smartphone", "mail", "globe", "map-pin", "calendar"];

const filled = (d, color, rule = "nonzero") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${SIZE}" height="${SIZE}"><path fill="${color}" fill-rule="${rule}" d="${d}"/></svg>`;

async function stroked(name, color) {
  const { __iconData } = await import(`lucide-react/dist/esm/icons/${name}.mjs`);
  const body = __iconData.node
    .map(([tag, attrs]) => {
      const a = Object.entries(attrs)
        .filter(([k]) => k !== "key")
        .map(([k, v]) => `${k}="${v}"`)
        .join(" ");
      return `<${tag} ${a}/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${SIZE}" height="${SIZE}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

const png = (svg) => new Resvg(svg, { fitTo: { mode: "width", value: SIZE } }).render().asPng();

mkdirSync(OUT, { recursive: true });
let count = 0;
for (const [name, [d, brand, rule]] of Object.entries(social)) {
  for (const [style, color] of Object.entries({ brand, ...STYLES })) {
    writeFileSync(`${OUT}/${name}-${style}.png`, png(filled(d, color, rule)));
    count++;
  }
}
for (const name of contact) {
  for (const [style, color] of Object.entries({ brand: "#334155", ...STYLES })) {
    writeFileSync(`${OUT}/${name}-${style}.png`, png(await stroked(name, color)));
    count++;
  }
}
console.log(`- Icons: ${count} PNG files in ${OUT}/ (${SIZE} × ${SIZE} px)`);

// Sample images of the invented demo person and company (no real people): a 2x avatar (200 px, shown at 100 px)
// and a 2x logo (280 × 72, shown at 140 × 36). The logo text needs Arial, present on Windows and macOS.
const avatar = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#14b8a6"/></linearGradient></defs>
<rect width="200" height="200" fill="url(#g)"/>
<circle cx="100" cy="78" r="36" fill="#f5e6da"/>
<path d="M58 70c0-30 20-44 42-44s44 14 44 40c-8-10-20-14-34-14-20 0-36 6-52 18z" fill="#2b2140"/>
<path d="M30 200c6-44 36-66 70-66s64 22 70 66z" fill="#1f2a44"/>
<path d="M84 134l16 22 16-22z" fill="#f5e6da"/>
</svg>`;
const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 72" width="280" height="72">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#14b8a6"/></linearGradient></defs>
<rect x="4" y="8" width="56" height="56" rx="14" fill="url(#g)"/>
<path d="M18 50V22l28 28V22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
<text x="72" y="34" font-family="Arial" font-weight="700" font-size="24" fill="#1f2937">Northlight</text>
<text x="72" y="58" font-family="Arial" font-size="18" letter-spacing="4" fill="#6b7280">LABS</text>
</svg>`;
mkdirSync("public/samples", { recursive: true });
writeFileSync("public/samples/avatar.png", new Resvg(avatar).render().asPng());
writeFileSync(
  "public/samples/logo.png",
  new Resvg(logo, { font: { loadSystemFonts: true } }).render().asPng(),
);
console.log("- Samples: public/samples/avatar.png, public/samples/logo.png");
