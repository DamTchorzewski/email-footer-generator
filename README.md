<h1 align="center"><img src="docs/images/logo.svg" alt="" width="40" height="40" align="absmiddle"> Footmark</h1>

<p align="center"><b>An e-mail signature studio that runs in your browser.</b><br>
Table HTML that holds together in Gmail, Outlook and Apple Mail, a live client simulator with dark modes, a compatibility check and signatures for a whole team from one CSV. No account, no watermark, no upload.</p>

<p align="center">
  <a href="https://github.com/DamTchorzewski/email-footer-generator/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/DamTchorzewski/email-footer-generator/ci.yml?branch=main&style=flat&label=CI"></a>
  <a href="https://github.com/DamTchorzewski/email-footer-generator/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/DamTchorzewski/email-footer-generator?style=flat&color=7c5cff&include_prereleases"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-7c5cff?style=flat"></a>
  <a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-7c5cff?style=flat"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-7c5cff?style=flat"></a>
  <img alt="PWA offline" src="https://img.shields.io/badge/PWA-offline-7c5cff?style=flat">
</p>

<p align="center"><img src="docs/images/boards/hero.png" alt="Footmark on a laptop and a phone: the layout picker, the compatibility check and a signature in the Gmail preview" width="100%"></p>

## Features

- **Colour palettes**: seven ready palettes checked for WCAG AA contrast in light and in every dark mode, or your own
  colours; a team CSV can give each person a palette.
- **Six layouts** built from nested `role="presentation"` tables with inline styles: classic, vertical, compact,
  corporate with a banner, big logo, modern with an accent bar.
- **Everything a signature needs**: name, title, department, pronouns, photo, phones, e-mail, website, address,
  company logo and numbers (NIP, KRS, VAT), seven social profiles, a call-to-action button, small print.
- **Live client simulator**: Gmail, Outlook New, Outlook Classic (Word engine) and Apple Mail, desktop and mobile,
  light and dark.
- **Dark-mode simulator**: Apple Mail (honours the signature's own colours), Outlook (partial inversion) and the Gmail
  app (full inversion) side by side.
- **Compatibility check**: size against Gmail's 102 KB clipping limit, Outlook Word-engine rules (rounded corners,
  background images, flex, SVG, WebP, missing image sizes), pasted image data, width over 600 px, missing `alt`,
  unsafe links; each rule names the clients it protects.
- **Team export**: fill in the CSV template, load it, download a ZIP with one HTML file per person, a gallery and
  `links.csv` with each person's preview link. The file is read in your browser.
- **UTM builder**: tracking labels for the website, the button and (optionally) social links, with presets.
- **Export and sharing**: one-click copy for signature editors (HTML and plain text), raw or smallest HTML, a `.html`
  file, a share link that holds the whole design, saved designs in this browser, JSON import and export.
- **Images**: a link check with the real size and a retina hint, and a cropper that saves a 2x PNG to host yourself.
- **Paste guides** for Gmail, Outlook New, Outlook Classic, Apple Mail and Thunderbird; undo and redo; WCAG 2.2 AA.

## Screenshots

<p align="center"><img src="docs/images/hero.gif" alt="Footmark: a layout is picked, the name and title are typed, two colour palettes are tried, the preview switches between Gmail, Outlook Classic, Apple Mail and dark mode, then a team CSV is loaded and tracking labels are added" width="100%"></p>

<p align="center"><img src="docs/images/boards/styling.png" alt="Colour palettes: Ocean blue picked, with fine-tune colours, fonts and the Gmail preview" width="100%"></p>

<p align="center"><img src="docs/images/boards/content.png" alt="The content form: person, contact and company, next to the compatibility check and the preview" width="100%"></p>

<p align="center"><img src="docs/images/boards/utm.png" alt="Tracking labels turned on for the website and the button, with an example link" width="100%"></p>

<p align="center"><img src="docs/images/boards/phones.png" alt="Footmark on three phones: the layouts, the palettes and the live preview" width="100%"></p>

All names, addresses and numbers in the images are invented. Regenerate them with `pnpm readme:shots` and
`pnpm readme:boards`.

## How it compares

|                           | Footmark             | Typical free generator  | Paid services (per user) |
| ------------------------- | -------------------- | ----------------------- | ------------------------ |
| Account                   | none                 | usually required        | required                 |
| "Made with" badge         | none                 | often                   | none                     |
| Your data                 | stays in the browser | stored on their servers | stored on their servers  |
| Outlook Word-engine check | yes                  | rarely                  | sometimes                |
| Dark-mode preview         | three kinds          | rarely                  | sometimes                |
| Team from a CSV           | yes, free            | no                      | yes, paid                |
| Source code               | open, MIT            | closed                  | closed                   |

## Quick start

Requirements: Node.js 22.12+ and pnpm 11.

```bash
pnpm install
pnpm dev          # http://localhost:5189
pnpm check        # format, lint, types, unit tests
pnpm test:e2e     # Playwright + axe, desktop and mobile, against the production build
```

Optional settings are listed in [.env.example](.env.example) (names only); the app needs none to run.

## How it works

The compiler ([src/lib/signature/compile.ts](src/lib/signature/compile.ts)) is a pure function from a design to
e-mail-safe HTML: escaped values, only `https`, `http`, `mailto` and `tel` links, `width` and `height` on every image,
MSO conditional comments for Outlook Classic and `prefers-color-scheme` rules for dark mode. The linter and the client
transforms ([src/lib/lint](src/lib/lint), [src/lib/simulate](src/lib/simulate)) are pure too and unit-tested with
snapshots per layout and per client. Icons are PNG files from this repository served by jsDelivr. The plan and the
architecture are in [docs/plan.md](docs/plan.md).

## Privacy

Footmark has no server. Designs are kept in your browser's local storage, team lists only in memory, photos are cropped
on a canvas; a share link keeps the design in the part of the address after `#`, which browsers never send.

## Contributing

See [CONTRIBUTING.md](.github/CONTRIBUTING.md), the [code of conduct](.github/CODE_OF_CONDUCT.md) and the
[security policy](.github/SECURITY.md).

## License

[MIT](LICENSE) © DamReboot IT Damian Chabracki

---

<p align="center"><a href="https://damreboot.pl"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/damreboot/company-dark.svg"><img src="docs/images/damreboot/company-light.svg" alt="damreboot.pl: company website" height="36"></picture></a><a href="https://www.linkedin.com/in/damian-tchorzewski-3b2388275/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/damreboot/linkedin-dark.svg"><img src="docs/images/damreboot/linkedin-light.svg" alt="LinkedIn: let's connect" height="36"></picture></a><a href="mailto:damianchabracki@gmail.com"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/damreboot/email-dark.svg"><img src="docs/images/damreboot/email-light.svg" alt="E-mail: write to me" height="36"></picture></a><a href="https://github.com/DamTchorzewski/email-footer-generator/releases"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/damreboot/release-dark.svg"><img src="docs/images/damreboot/release-light.svg" alt="MIT licence and the latest release" height="36"></picture></a></p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/damreboot/engineered-dark.svg"><img src="docs/images/damreboot/engineered-light.svg" alt="" height="33" align="middle"></picture> Engineered by <b>Damian Chabracki</b> (DamReboot IT)
</p>
