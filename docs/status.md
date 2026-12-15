# Status

What works, what waits, per milestone of [plan.md](plan.md). As of 2026-12-15.

| Milestone | Branch              | State | Notes                                                                                     |
| --------- | ------------------- | ----- | ----------------------------------------------------------------------------------------- |
| M0        | `chore/bootstrap`   | done  | tooling, CI, deploy, community files, PNG icons                                           |
| M1        | `chore/bootstrap`   | done  | schema, six layouts, compiler with dark mode, RTL and UTM, linter, client transforms      |
| M2        | `feat/studio`       | done  | studio tabs, undo/redo, simulator for four clients, dark-mode compare, compatibility card |
| M3        | `feat/studio`       | done  | copy, HTML file, share link, saved designs, JSON, paste guides, image check and cropper   |
| M4        | `feat/studio`       | done  | CSV template, import with row problems, ZIP with HTML per person, gallery, preview links  |
| M5        | `feat/studio`       | done  | e2e and WCAG 2.2 AA on desktop and mobile, README, Footmark name                          |
| M6        | `chore/launch`      | ready | screenshots, hero GIF, social preview, Lighthouse, secret scan, CHANGELOG for `1.0.0`     |
| M7        | `feat/palettes-nav` | done  | colour palettes (WCAG AA tested), one page scroll with a pinned section nav, export menu  |

## Checks before the launch

- **Secrets:** `gitleaks git --log-opts=--all` (gitleaks 8.30.1) found no leaks in 26 commits on 2026-12-15; CI runs
  the same scan on every pull request (secrets job). Run it again right before the switch to public.
- **Lighthouse 12.8.2, measured locally** on the production build (`vite preview`, not the live demo), 2026-12-15,
  median of three runs, after the palettes and the one-scroll layout:

  | Page | Device  | Performance | Accessibility | Best Practices | SEO |
  | ---- | ------- | ----------- | ------------- | -------------- | --- |
  | `/`  | mobile  | 86          | 100           | 100            | 100 |
  | `/`  | desktop | 99          | 100           | 100            | 100 |

  Mobile performance is held back by the first paint of a client-rendered app on simulated slow 4G (about 2.4 s to
  the first paint); the rarely used tabs, the team export and the cropper already load on demand.

- **Left for the owner:** "wydanie" (release PR to `main`, tag `v1.0.0`), the switch to public, the Firebase project
  and the live-demo Lighthouse run.

## Known limits

- Exported signatures load their icons and sample images from jsDelivr, which serves public repositories only: until
  the repository is public, a copied signature shows the images only in the preview (or set `VITE_ASSET_BASE_URL`).
- The simulator models each client's documented behaviour; send a test e-mail before a team rollout.
