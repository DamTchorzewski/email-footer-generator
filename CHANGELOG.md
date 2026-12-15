# Changelog

All notable changes to Footmark. Generated from the commits by [git-cliff](https://git-cliff.org); versions
follow [SemVer](https://semver.org).

## [1.0.0] - 2026-12-15

### Features

- Initialize project with Vite, React and TypeScript
- Implement main app component with theme toggle and layout
- Implement form controls and signature preview components
- Implement HTML signature templates and base64 conversion
- **icons:** Render social and contact icons and the invented sample images as PNG
- **compiler:** Compile six table layouts to e-mail-safe HTML with dark mode, RTL and UTM
- **share:** Share designs in the URL hash, as JSON files and as saved versions
- **simulator:** Show the signature in a live client simulator
- **bulk:** Turn a team CSV into a ZIP of signatures and preview links
- **studio:** Build the studio, compatibility check, exports and dark-mode compare
- **palettes:** Add contrast-checked colour palettes for the signature
- **studio:** One page scroll with a pinned section nav, palette picker and export menu

### Performance

- **studio:** Load the rarely used tabs on demand and keep the CSP quiet

### Documentation

- Add comprehensive README and GitHub Actions deployment
- **plan:** Plan the rebuild into an open-source signature studio in milestones
- Name the app Footmark and write the README, status and repository notes
- Add screenshots, the hero GIF, the social preview and the launch checks
- Redo the screenshots and the hero GIF with palettes and the one-scroll studio

