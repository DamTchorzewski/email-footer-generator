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

## Before going public (v1.0.0)

- [x] Secret scan of the whole history (`gitleaks git --log-opts=--all`), clean on 2026-12-15; CI repeats it.
- [x] Screenshots, hero GIF and social preview from the real app (never the design mock-ups).
- [ ] Upload `docs/images/social-preview.png` in Settings → General → Social preview.
- [ ] Lighthouse on the live demo; tag `v1.0.0` after the owner's "wydanie".
