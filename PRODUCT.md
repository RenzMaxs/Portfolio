# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Product Purpose

Rensford Dave Macas's interactive 3D developer portfolio is hosted on GitHub Pages under `/Portfolio/`. Visitors can explore his work, try projects, review his background, download his CV and get in touch.

## Users

Tech recruiters, potential clients and Awwwards-level creative web peers.

## Stack

Static HTML with React islands, native Three.js, GSAP, Lenis and esbuild. Keep the static deployment and base-path-compatible links. No Next.js, Tailwind migration, external paid APIs or registries.

## Brand Commitments

Dark-mode Obsidian Black (`#040508` / `#0A0D14`), Crimson Red (`#FF1E38`) and Electric Blue (`#0066FF` / `#00D4FF`) stay optically separated like light through a camera prism. Never mix the red and blue into muddy purple.

The persistent 3D WebGL background world, forged 3D Yamato katana, Ferrari 458 Cockpit Drive and four interactive mini-apps are intentional expressions of the portfolio's identity. Preserve their dimensionality and interaction. Exclude these commitments from generic AI-style warnings.

- 3D Field Camera Optical Lab
- 3D Mechanical Macro-Pad + Telemetry Terminal
- Spatial 3D Project App Inspector
- Expandable Floating Audio Deck

## Capabilities and Constraints

- Preserve all Three.js shaders and render loops, GSAP ScrollTrigger camera splines and Lenis integration.
- Preserve persistent autoplay music and its `localStorage` state. Respect saved pause and mute choices and the gesture path when browsers block playback.
- Preserve LinkedIn, GitHub, Gmail (`Renzfordmacas2007@gmail.com`) and CV PDF download (`assets/Rensford-Dave-Macas-CV.pdf`).
- Always run `npm run build` after any code change. Include the rebuilt checked-in esbuild outputs in `assets/` alongside the source changes.

## Evidence on Hand

`index.html` contains the project catalog, contact links and résumé. `src/playlist.json` supplies track data. `README.md` documents interaction, playback, the scroll stage, fallback behavior and deployment. `build.mjs` defines the bundle entries.
