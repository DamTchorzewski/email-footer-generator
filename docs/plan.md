# Email Footer Generator plan

Roadmap from the old private three-template page (one company's footer, Base64 images) to the public `v1.0.0` of an
open-source signature studio, written on 2026-12-15. Each architecture choice is an ADR in [adr/](adr/); what works
today is in [status.md](status.md). Standards: `reops/standards/` (above all `open-source.md`, `git.md`, `env.md`,
`workflows.md`, `testing.md`, `accessibility.md`). Agreed spec: `reops/.scratch/email-footer-generator-spec.md` plus
the owner's 2026 list in `reops/.scratch/design-concepts/README.md`.

## Product

**Email Footer Generator** (working name, kept in one constant: `src/config/product.ts`; the suggested "SigCraft" is
taken by a paid signature generator, the owner picks the final name) builds e-mail signatures that survive real
clients: nested tables, inline styles, MSO conditional comments, `width`/`height` on every image, no Base64, dark-mode
CSS inside the HTML. It shows the result in a live simulator of Gmail, Outlook New, Outlook Classic and Apple Mail
(desktop and mobile, light and three kinds of dark mode), lints it for the rules that break signatures, and exports
one signature or a whole team's from a CSV. Everything runs in the browser; nothing is uploaded.

- Repository: `email-footer-generator` (history of the old page kept), MIT, holder DamReboot IT Damian Chabracki,
  private until `v1.0.0`.
- About: `Open-source e-mail signature studio: bulletproof table HTML for Gmail, Outlook and Apple Mail, a live client
simulator with dark mode, a compatibility linter and team bulk export, all in your browser.`
- Topics: `email-signature`, `email-signature-generator`, `html-email`, `outlook`, `gmail`, `dark-mode`, `react`,
  `typescript`, `vite`, `tailwindcss`, `zustand`, `csv`, `utm`, `open-source`.
- Competes with: paid generators (WiseStamp, Exclaimer, MySignature, Newoldstamp) and free ones full of upsells and
  "made with" badges. The edge: no account, no badge, no upload, a real Outlook Word-engine check, a dark-mode
  simulator, team export from a CSV, a shareable link that holds the whole design.
- Live demo: `email-footer-generator.damreboot.pl` on Firebase Hosting (CSP and caching headers in `firebase.json`).

## Scope of v1.0

Every line names the milestone that builds it.

**HTML compiler** (M1)

- Six layouts: classic horizontal, vertical with divider, compact minimal, corporate with banner, big logo, modern
  with accent bar.
- Sections: person (name, title, department, pronouns, avatar), contact (phone, mobile, e-mail, website, address),
  company (logo, name, legal ids such as NIP/KRS), social (LinkedIn, GitHub, X, Instagram, Facebook, YouTube,
  WhatsApp), CTA button (Calendly and the like), disclaimer / GDPR clause in small print.
- Style: primary, text, link and divider colours; e-mail-safe fonts (Arial, Verdana, Georgia, Trebuchet MS, Tahoma);
  font size; avatar shape (square, rounded, circle) and size; icon style; spacing; RTL (`dir="rtl"`).
- Output rules: `role="presentation"` tables with `cellpadding`/`cellspacing`/`border` 0, inline styles, an MSO
  wrapper fixing the width in Outlook Classic, `width`/`height` attributes on every `<img>`, at most 600 px wide, every
  user value escaped, only `https:`, `http:`, `mailto:` and `tel:` links.
- Dark mode in the HTML: `color-scheme` meta tags, `@media (prefers-color-scheme: dark)` and `[data-ogsc]` rules with
  the user's dark colours.
- Social and contact icons as 48 px PNG files from the repository through jsDelivr, never inline SVG.
- UTM parameters on the website, social links and the CTA (on/off per target).

**Linter and simulators** (M1, M2)

- Gmail clipping: the size against Gmail's 102 KB limit.
- Outlook Classic (Word engine): `border-radius`, `background-image`, `box-shadow`, `display:flex/grid`, `position`,
  `float`, SVG and WebP images, missing `width`/`height`.
- General: Base64 images, width over 600 px, missing `alt`, plain-`http` images, empty or unsafe links.
- Dark-mode simulator: no change, Apple Mail / iOS Mail (honours our CSS), Outlook (partial inversion), Gmail app (full
  inversion), each a pure transform of the HTML.

**Studio** (M2)

- Controls on the left in tabs (Templates, Content, Style, Team CSV, UTM), live simulator on the right: Gmail, Outlook
  New, Outlook Classic, Apple Mail; desktop and mobile; light and dark.
- Undo/redo (Zustand + zundo, Ctrl+Z / Ctrl+Shift+Z), invented sample data, a reset.

**Export and sharing** (M3)

- One-click copy of the rendered signature (`ClipboardItem` with `text/html` and `text/plain`), copy of the raw HTML
  (optionally minified), download of a `.html` file, export and import of a `.json` config (validated with Zod).
- Shareable link: the whole state in the URL hash, compressed with lz-string.
- Several saved versions in `localStorage`.
- Paste guides: Gmail, Outlook Classic, Outlook New, Apple Mail, Thunderbird.
- Images: HTTPS URL with a load check and its natural size; crop and resize to 2x retina (shown 100 px, file 200 px) to
  download and host yourself.

**Team bulk generator** (M4)

- A CSV template to download; PapaParse reads the uploaded file; each row overrides the person and contact fields of
  the current design; row errors are listed.
- A ZIP (JSZip) with one `.html` per person, an `index.html` gallery, and `links.csv` with each person's preview link
  (the design with their data in the hash).

**Killer features**

1. **The client simulator** with the Outlook Word-engine and three dark-mode behaviours side by side.
2. **The linter** that names the client a rule protects (Gmail clipping, Outlook Classic, everyone).
3. **Team export**: one CSV in, a ZIP of signatures and preview links out, in the browser.

**Not in v1.0**: hosting images for the user (they must host their own), Google Workspace / Microsoft 365 deployment
APIs (need a server and admin consent), analytics of clicks, animated GIF banners (ideas for `1.x`).

## Architecture

```
src/config/            product name, links, icon CDN base (one place each)
src/lib/signature/     framework-free core: schema + defaults, templates, compiler, escaping, UTM, minifier
src/lib/lint/          compatibility linter (pure; DOMParser)
src/lib/simulate/      dark-mode and Word-engine transforms (pure)
src/lib/share/         URL hash (lz-string), JSON import/export, saved versions
src/lib/bulk/          CSV parsing and ZIP building (lazy-loaded)
src/state/             Zustand store with zundo history
src/components/ui/     shadcn/ui components (Radix primitives + Tailwind)
src/features/          studio panels, simulator, export, team, guides
tests/e2e/             Playwright + axe (desktop + mobile)
public/icons/          the PNG icons the signatures link (generated by scripts/icons.mjs)
```

## Milestones

Each milestone is a working branch or a part of one; several share one pull request into `develop` to save CI runs
(`standards/git.md`). A release PR to `main` and the tag wait for the owner's "wydanie".

| #   | Branch            | Delivers                                                                                                                                        | Done when                                                        |
| --- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| M0  | `chore/bootstrap` | pnpm, ESLint, Prettier, husky, commitlint, Vitest, Playwright + axe, CI/deploy/weekly/release workflows, community files, docs, ADRs, PNG icons | `pnpm check` green; plan and ADRs written                        |
| M1  | `chore/bootstrap` | schema and defaults, six templates, compiler (escaping, MSO, dark CSS, RTL, UTM), minifier, linter, dark-mode and Word-engine transforms        | snapshot of every template; rule tests for each output rule      |
| M2  | `feat/studio`     | studio shell (navy, violet → teal), tabs, store with undo/redo, live simulator (four clients, desktop/mobile, dark modes), linter panel         | e2e edits a field and sees it in the preview; axe clean          |
| M3  | `feat/studio`     | copy rich/raw/minified, `.html` download, JSON import/export, URL hash, saved versions, paste guides, image check and cropper                   | unit tests of hash and import; e2e copies, shares and reloads    |
| M4  | `feat/studio`     | CSV template, PapaParse import with row errors, ZIP with HTML per person, gallery and preview links                                             | unit tests of the CSV mapping and ZIP content; e2e uploads a CSV |
| M5  | `feat/studio`     | e2e and a11y pass, size budget, README, architecture, privacy, deployment docs, status                                                          | `pnpm check` and `pnpm test:e2e` green; work PR merged           |
| M6  | `chore/launch`    | screenshots, hero GIF, social preview, comparison table, Lighthouse on the demo, `v1.0.0`                                                       | `open-source.md` launch checklist complete                       |

## Risks

| Risk                                                               | Answer                                                                                                      |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| jsDelivr cannot serve a private repository: icons 404 until launch | the preview uses the app's own `/icons/`; export uses the CDN; `VITE_ICON_BASE_URL` overrides it            |
| clients strip `<style>` (Gmail web): dark CSS lost                 | colours chosen to survive inversion; the simulator shows the Gmail result; the linter warns on low contrast |
| the simulator is not the real client                               | transforms follow documented client behaviour; the docs say to send a test e-mail before rolling out        |
| the old history holds one real company's footer data and logos     | removed from the tree in M0; whether to rewrite history before going public is an owner decision            |

## Owner steps

Firebase project and the DNS record for `email-footer-generator.damreboot.pl`, GitHub settings, the final product
name, the history decision, switching to public at the launch: all in [repository.md](repository.md).
