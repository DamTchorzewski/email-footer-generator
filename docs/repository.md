# Repository settings

What is set by hand on GitHub for `DamTchorzewski/email-footer-generator`, as an owner checklist
(`reops/standards/github-settings.md`). The app is called Footmark; the repository keeps its name.

## About

- **Description:** `Open-source e-mail signature studio: bulletproof table HTML for Gmail, Outlook and Apple Mail, a
live client simulator with dark mode, a compatibility linter and team bulk export, all in your browser.`
- **Website:** `https://email-footer-generator.damreboot.pl` (after the Firebase deploy)
- **Topics:** `email-signature`, `email-signature-generator`, `html-email`, `outlook`, `gmail`, `dark-mode`, `react`,
  `typescript`, `vite`, `tailwindcss`, `zustand`, `csv`, `utm`, `open-source`

```bash
gh repo edit DamTchorzewski/email-footer-generator --homepage https://email-footer-generator.damreboot.pl \
  --add-topic email-signature,email-signature-generator,html-email,outlook,gmail,dark-mode,react,typescript,vite,tailwindcss,zustand,csv,utm,open-source
```

## Before going public (v1.0.0)

- [x] Secret scan of the whole history (`gitleaks git --log-opts=--all`), clean on 2026-12-15; CI repeats it.
- [x] Screenshots, hero GIF and social preview from the real app (never the design mock-ups).
- [ ] Upload `docs/images/social-preview.png` in Settings → General → Social preview.
- [ ] Lighthouse on the live demo; tag `v1.0.0` after the owner's "wydanie".
