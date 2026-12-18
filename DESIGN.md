---
name: Rensford Dave Macas Portfolio
description: Interactive developer portfolio with a persistent 3D world and optical controls.
colors:
  bg-void: "#040508"
  bg-surface: "#0A0D14"
  bg-elevated: "#111622"
  border-subtle: "rgba(255, 255, 255, 0.08)"
  accent-red: "#FF1E38"
  accent-blue: "#0066FF"
  accent-cyan: "#00D4FF"
  accent-text: "#FF5266"
  accent-hover: "#FF6375"
  accent-paper: "#AAC9FA"
  text-primary: "#F4F6FA"
  text-muted: "#8E98B0"
  control-line: "#66748B"
typography:
  hero:
    fontFamily: "Barlow Semi Condensed, Barlow Condensed, sans-serif"
    fontSize: "min(8.25vw, 117px)"
    fontWeight: 800
    lineHeight: 0.91
    letterSpacing: "-0.045em"
  section-heading:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "clamp(2.5rem, 5vw, 4.8rem)"
    fontWeight: 600
    lineHeight: 1.07
    letterSpacing: "-0.055em"
  body:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  mono:
    fontFamily: "Courier New, monospace"
rounded:
  button: "5px"
  social-card: "14px"
  skill-readout: "17px"
  work-tile: "18px"
  audio-deck: "20px"
  studio-panel: "22px"
  inspector: "24px"
spacing:
  section: "clamp(68px, 7vw, 108px)"
  work-grid: "18px"
  player-gap: "6px"
  social-card: "clamp(14px, 1.6vw, 24px)"
components:
  button-primary:
    backgroundColor: "{colors.accent-red}"
    textColor: "{colors.bg-void}"
    rounded: "{rounded.button}"
    padding: "0 22px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  social-card:
    rounded: "{rounded.social-card}"
    padding: "{spacing.social-card}"
    textColor: "{colors.text-primary}"
---

# Design System — Rensford Dave Macas

## Overview

The camera prism is the reference for this experience. Separate red and blue light frames the portrait, blade, instruments and car. The name and project titles carry the reading order. Small monospaced labels identify controls and measurements.

This inventory describes the portfolio shell. Read `tokens.css` for primitives, `style.css` for global rules and later overrides, and `src/*.css` and `src/react-bits/` for island styles compiled into `assets/portfolio.css`. The four demos in `projects/` have independent styles inside their own documents.

## Colors

- **Obsidian Black** uses void for the page, surface for panels and elevated for hardware and cards. Dark aliases are `--bg`, `--panel`, `--ink`, `--muted` and `--line`. White at 8% marks dividers. Controls use the stronger control line.
- **Crimson Red** carries primary actions and current navigation. Use the lighter accent text for italic emphasis and eyebrows. The hover token brightens buttons. The pale blue paper token backs the marquee.
- **Electric Blue** lights the optical scene. Cyan marks focus and detail. The progress spectrum holds red through 35%, crosses near-white at 49%, reaches blue at 65% and ends in cyan. The rim uses opposite glows with a transparent center from 26% to 74%.
- **Local colors** include ice `#84C6FF`, crimson `#FF6476`, secondary text `#BEC9DD` and glass edges `#FFFFFF32` in Selected Work. Toolkit LEDs pair `#FF163B` with `#FF7888` or `#007AFF` with `#69BCFF`.
- **Existing light theme** remaps page/panel to `#F6F8FC`/white, ink/muted to `#111622`/`#495770`, action to `#AE112A` with white text and focus to `#004BC2`. Hardware, studio dialogs and project tiles retain dark materials.

## Typography

The scale uses separate fluid ranges by role. Frontmatter records desktop defaults.

| Role | Current treatment |
| --- | --- |
| Name | Uppercase italic, two lines. At ≤690px use `clamp(54px, 15vw, 87px)` and reduce bottom margin from 24 to 14px. |
| Role and intro | Role 600 at `clamp(17px, 1.55vw, 23px)`. Intro measures up to 41ch at 1.6 line height, 15px at ≤850px. |
| Section headings | Upright DM Sans with a Barlow Semi Condensed italic 800 accent. Eyebrow uses 0.15em tracking, a 27×2px rule and a 21px bottom margin. |
| About | Lead `clamp(17px, 1.55vw, 22px)` at 1.5, followed by muted 16px copy after 15px. |
| Telemetry | Barlow display 800 at `clamp(42px, 4.6vw, 68px)` with 1.04 line height and a separate long-title rule. Standard titles reach 30px at ≤600px. |
| Selected Work | Heading `clamp(2.6rem, 4.6vw, 4.4rem)`, 36px at ≤780px and 30px at ≤390px. Short screens have additional height rules. Project descriptions are 14px/1.4. |
| Studio and contact | Studio titles use `clamp(21px, 4cqw, 42px)`. Contact uses `clamp(44px, 12vw, 175px)` with −0.07em tracking, switching to 14vw at ≤480px. |
| Labels | Courier New for the 11px clock, 13px rail numbers, 12px cockpit HUD and 0.84rem coursework. Dock names use DM Sans 600 at 12px. Footer is 10px, then 9px at ≤690px. |

The wordmark and printed details use Barlow Condensed with Arial Narrow fallback. At ≤768px or with a coarse pointer, the display variable switches to Barlow Semi Condensed.

## Layout

- The centered shell caps at 1180px. Above 1050px reserve 200px total for the rail and margins. At ≤1050px use 87.5% width, then 90% at ≤850px. Selected Work has 14px side gutters at ≤780px.
- Section padding moves from the fluid range to 65px at ≤850px and 50px at ≤690px. Toolkit top padding is 24px at ≤600px. Contact uses 30px vertically at ≤480px.
- Hero columns are 1fr and 1.05fr with a 1% gap. At ≤690px copy precedes the camera with a 4px grid gap and dock clearance below. About uses two equal columns with 9% between them and 28px between rows. At ≤690px the order is title, bio, profile. The portrait cap changes from 320 to 300px.
- Toolkit uses 1.14fr and 1fr with a 6% gap. At ≤850px it stacks with 22px between rows, then 14px at ≤600px. Coursework sits 32px below with a top rule, 22px inset and 8px chip gaps.
- Showroom spans 2/6 per tile then 3/6 from the fourth. At ≤1080px use two columns with the fifth tile spanning both. At ≤600px use one column. The inspector stacks at ≤830px, reducing its gutter to 14px.
- Contact cards step from four columns to two at ≤1060px and one at ≤600px. Gaps use `clamp(10px, 1.5vw, 22px)`. Footer padding is 17px vertically.

Measured in the dark theme with the checked-in bundles under `/Portfolio/` and the illustrated fallback active. Values below are CSS pixels.

| Viewport | Name size / line height | Header row | About padding per end | Hero button height | Footer type |
| --- | --- | --- | --- | --- | --- |
| 1440 × 900 | 117 / 106.47 | 76 | 99.75 | 47 | 10 |
| 390 × 844 | 58.5 / 53.24 | 63 | 50 | 47 | 9 |

## Elevation & Depth

The body isolates the page. These are the declared `--z-*` values in `tokens.css`. A child stays in its parent's stacking context.

| Layer | Value | Scope |
| --- | ---: | --- |
| canvas / content | −1 / 0 | Fixed world and main content |
| sticky / particles | 2 / 5 | Local sticky bars, sparks and dock fade |
| hud / dock | 10 / 15 | Fixed rail or bottom navigation |
| header / music | 20 / 25 | Sticky header and its nested playback controls |
| skip / dialog | 30 / 40 | Skip link and dialog declaration |
| slash / preloader / cursor | 50 / 60 / 70 | Local blade effect, welcome screen and pointer |

Native `showModal()` puts dialogs in the browser top layer. The slash remains local to an isolated heading or dialog. The rail uses `0 8px 30px #0003` and 16px blur. The deck uses `0 24px 55px #0006, inset 0 1px #ffffff2a` and 24px blur. The inspector uses `0 38px 90px #0009, inset 0 1px #ffffff26`. The macro-pad builds depth with stepped edges, inset highlights and cast shadows.

## Shapes

Fine 1px borders separate panels. Buttons use shallow corners, equipment uses larger rounded frames and icon controls use circles. The default profile radius is 16px with a 10px larger outer frame. The macro-pad has 23px corners. Coursework pills use 30px radii with 6px × 13px padding. The carbon lattice is 28px by default and 32px on the skills surface.

## Components

- **Header and audio** use a 76px inner row, 63px at ≤690px. The deck opens 16px below its trigger, up to 340px wide, with 18px padding and internal scrolling. At ≤360px padding drops to 12px. The rail becomes a bottom dock at ≤1050px, reserving 72px plus the bottom safe area. Coarse pointers or ≤768px use an opaque HUD.
- **Actions** use 14px semibold type and a 47px minimum height for buttons and text links. Hero button side padding drops from 22px to 15px at ≤390px and from 691 to 780px. Primary buttons rise 2px on hover. Default focus is a 3px ring offset 5px. The shared easing is `cubic-bezier(.2,.75,.25,1)`.
- **Optics and Yamato** keep 48×46px minimum aperture controls on the stationary frame. Pressed keys use an inset blue edge. The interactive chamber occupies 148svh with motion enabled and the world available. Fallback height is `clamp(142px, 25vw, 364px)` or `max(142px, 34vw)` at ≤690px. The active world hides the illustrated stage.
- **Studio** uses a dark 96vw panel capped at 1180px and 96dvh. Gallery controls wrap at a 500px container width. The gym panel caps at 730px or 94vw and its training layout changes at 550px container width. The résumé is a square-edged right drawer up to 590px wide and 100dvh tall with a sticky title bar.
- **Telemetry** uses a lined dark surface, a 1px `#414551` edge and `clamp(18px, 2vw, 30px)` padding. At ≤850px it loses the perspective tilt and uses 18px padding. The selected key, snippet border and meter share a signal color.
- **Selected Work** keeps the mode switch sticky in the grid. Tiles use a `#121927` to `#090C13` gradient, alternating blue/red glow and `clamp(16px, 1.55vw, 24px)` padding. The 94vw inspector caps at 1140px and 94dvh. Its device straightens during live preview. On compact screens the live bezel grows to `min(53dvh, 505px)`.
- **Contact** uses elevated-to-void gradients and `#394253` borders. Hover and focus within pick up the alternating warm or cyan edge. Compact rows are at least 64px high. The résumé card has a separate 44px download target.

## Do's and Don'ts

### Do

- **Do** preserve the contrast between upright prose, italic display accents and monospaced instrument labels.
- **Do** account for the sticky header, dock, safe areas and native dialog layer when checking controls.
- **Do** retain reduced-motion poses and illustrated fallbacks alongside the live scenes.

### Don't

- **Don't** blend the red and blue light into purple or flatten the 3D objects.
- **Don't** treat local z-index values as global priorities or apply the generic section heading size to the contact finale.
- **Don't** edit generated bundles by hand. Follow the rebuild rule in PRODUCT.md.
