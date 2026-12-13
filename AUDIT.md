# Portfolio audit · 13 December 2026

## Fixes

- Reserved a gutter for the desktop rail and its labels. At 1280px, hovering About covered the opening words of the biography. Kept the custom cursor label inside the viewport, cleared stale labels and stopped nearby controls from shifting under the pointer.
- Spaced the mobile Contact section and footer above the dock. Removed text showing through the sticky header, kept the playlist below the header and limited it to the space above the dock. Its desktop panel previously overlapped the header by 5px.
- Removed the unused scroll distance behind the portrait. The camera still has room for its lens animation. Preserved the red period when React replaces the static name and made keyboard-focused marquee buttons visible.
- Centered close icons, reserved space for sticky dialog bars, closed the playlist on focus exit and isolated skill shortcuts while the playlist is open. Stopped project drawers from treating keyboard clicks as backdrop clicks.
- Documented the layer order in `tokens.css`. Kept slash effects local to their headings or dialogs, with native modal dialogs in the browser top layer.
- Coordinated scroll measurements with font, image, section and mode changes. Guarded hidden canvas sizes, updated drawing buffers on resize and restored drawing after context recovery. CPU-only WebGL caused readback stalls. Software renderers now use the existing posters and canvas highway.
- Replaced competing startup and React playback paths with one controller. It attempts playback after paint, retries blocked playback on a qualifying gesture, and preserves track, timestamp, volume, mute and manual pause. The native pill works while React loads.
- Replaced the old inline Yamato illustration with two local SVGs. The old draw left a scabbard fragment at the right edge. The new scroll sequence settles both layers in view, tracks pointer light, cues enabled SFX once on a forward draw and presents a static composition with reduced motion.

## Verification

Local esbuild production bundles served at `/Portfolio/` with gzip and byte ranges. Headless Chromium-based Brave ran at 1440×900, 1280×800 and touch-emulated 390×844. Checks covered the preloader, portrait and camera, header controls, HUD anchors, gallery arrows and Viewfinder, gym and résumé dialogs, skill shortcuts, drive controls and milestones, replay, grid filters, five project drawers, copy feedback, PDF download and return to top.

- The final runs recorded zero page errors, console errors or warnings, horizontal overflow, or measured HUD, navigation and modal control collisions in the tested states.
- All 48 checked local paths responded successfully. Email, LinkedIn and GitHub click destinations were checked locally. No external site was queried and no email was sent.
- Six audio cases covered allowed and blocked autoplay at each target size. Reload tests restored the second track near 36.45 seconds at 59% volume. Pause and mute prevented new attempts on reload.
- Verified the Yamato animation at multiple scroll positions, its reduced-motion layout and its SFX event. Additional resize checks included 1051px, 844px landscape, 768px, 500px, 375px and 320px.
- Mobile Lighthouse 12.8.2 scored 100 for Accessibility, Best Practices and SEO in all three paired runs. Performance varied with host load. The median held at 87, with initial scores of 92, 83 and 87 and updated scores of 90, 87 and 75. The updated median LCP was 2.35 seconds and CLS was zero. A separate check of the final build scored 91 Performance, 100 Accessibility, 100 Best Practices and 100 SEO.
- The test host used software graphics. Hardware frame rates and physical mobile devices were outside this check.

## Files changed in this pass

| Area | Files |
| --- | --- |
| Page and documentation | `index.html`, `app.js`, `style.css`, `tokens.css`, `README.md`, `AUDIT.md` |
| Playback and startup | `src/Startup.js`, `src/musicState.js`, `src/MusicPlayer.jsx`, `src/Portfolio.jsx` |
| Layout and interaction | `src/Sections.jsx`, `src/Studio.css`, `src/Toolkit.jsx`, `src/ProjectShowcase.css`, `src/ProjectShowcase.jsx`, `src/SummaryDrive.js`, `src/motion.js`, `src/transitions.js` |
| Rendering | `src/FieldCamera.js`, `src/HeroOptics.js`, `src/Highway.js`, `src/graphics.js`, `src/react-bits/NeonGlyphs.tsx` |
| Yamato | `src/Yamato.jsx`, `src/Yamato.css`, `assets/yamato.svg`, `assets/yamato-saya.svg` |
| Generated bundles | `assets/startup.js`, `assets/portfolio.js`, `assets/portfolio.css`, `assets/field-camera.js` |
