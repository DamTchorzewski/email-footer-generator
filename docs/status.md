# Status

What works, what waits, per milestone of [plan.md](plan.md). As of 2026-12-15.

| Milestone | Branch            | State   | Notes                                                                                     |
| --------- | ----------------- | ------- | ----------------------------------------------------------------------------------------- |
| M0        | `chore/bootstrap` | done    | tooling, CI, deploy, community files, PNG icons                                           |
| M1        | `chore/bootstrap` | done    | schema, six layouts, compiler with dark mode, RTL and UTM, linter, client transforms      |
| M2        | `feat/studio`     | done    | studio tabs, undo/redo, simulator for four clients, dark-mode compare, compatibility card |
| M3        | `feat/studio`     | done    | copy, HTML file, share link, saved designs, JSON, paste guides, image check and cropper   |
| M4        | `feat/studio`     | done    | CSV template, import with row problems, ZIP with HTML per person, gallery, preview links  |
| M5        | `feat/studio`     | done    | e2e and WCAG 2.2 AA on desktop and mobile, README, Footmark name                          |
| M6        | `chore/launch`    | waiting | screenshots, hero GIF, social preview, Lighthouse, secret scan, `v1.0.0` on "wydanie"     |

## Known limits

- Exported signatures load their icons and sample images from jsDelivr, which serves public repositories only: until
  the repository is public, a copied signature shows the images only in the preview (or set `VITE_ASSET_BASE_URL`).
- The simulator models each client's documented behaviour; send a test e-mail before a team rollout.
