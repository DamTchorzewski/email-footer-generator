# Repository settings

What is set by hand on GitHub for `DamTchorzewski/email-footer-generator`, as an owner checklist
(`reops/standards/github-settings.md`). The app is called Footmark; the repository keeps its name.

## About

- **Description:** `Footmark: open-source e-mail signature studio: table HTML for Gmail, Outlook and Apple Mail, a
live client and dark-mode simulator, a compatibility linter, a UTM builder and team CSV-to-ZIP export, in your
browser.` (set on 2026-12-15)
- **Topics (15):** `email-signature`, `email-signature-generator`, `html-email`, `outlook`, `gmail`, `apple-mail`,
  `dark-mode`, `utm`, `csv`, `react`, `typescript`, `vite`, `tailwindcss`, `zustand`, `open-source` (set on
  2026-12-15)
- **Website:** not set yet; `https://email-footer-generator.damreboot.pl` after the Firebase deploy.

```bash
gh repo edit DamTchorzewski/email-footer-generator \
  --description "Footmark: open-source e-mail signature studio: table HTML for Gmail, Outlook and Apple Mail, a live client and dark-mode simulator, a compatibility linter, a UTM builder and team CSV-to-ZIP export, in your browser." \
  --add-topic email-signature,email-signature-generator,html-email,outlook,gmail,apple-mail,dark-mode,utm,csv,react,typescript,vite,tailwindcss,zustand,open-source
# after the Firebase deploy:
gh repo edit DamTchorzewski/email-footer-generator --homepage https://email-footer-generator.damreboot.pl
```

## Deploy to Firebase Hosting (keyless)

The deploy logs in without any JSON key (the Google organisation blocks key creation): GitHub Actions trades its
OIDC token for a short-lived token of a deploy service account (Workload Identity Federation). One-time owner steps:

1. In Google Cloud Shell run `reops/.scratch/firebase-keyless-setup.sh` with this repository's values:
   `PROJECT_ID="damreboot-footmark"`, `REPO="email-footer-generator"`, `EXTRA_ROLE=""`. It prints three values.
2. In Settings → Environments → `production` (deployment branches: `main` only) set three **variables** (none is a
   secret):
   - `FIREBASE_PROJECT` = `damreboot-footmark`
   - `GCP_SERVICE_ACCOUNT` = the deploy service account e-mail printed by the script
   - `GCP_WORKLOAD_IDENTITY_PROVIDER` = the provider path printed by the script

The custom domain `email-footer-generator.damreboot.pl` is already connected in Firebase Hosting and serves with a
valid certificate. The first deploy runs on the release push to `main`.

## Before going public (v1.0.0)

- [x] Secret scan of the whole history (`gitleaks git --log-opts=--all`), clean on 2026-12-15; CI repeats it.
- [x] Screenshots, hero GIF and social preview from the real app (never the design mock-ups).
- [ ] Upload `docs/images/social-preview.png` in Settings → General → Social preview.
- [ ] Lighthouse on the live demo; tag `v1.0.0` after the owner's "wydanie".
