# Portfolio repair and verification

13 December 2026 · Local production build served at `/Portfolio/`

The comparison starts at `6aa13a9`. Playwright drove headless Brave (Chromium 154) on the checked-in build, then on the output of `npm run build`. The local server required the exact capitalized prefix and served compressed text and byte-range audio. No production dependencies, registries or remote services were added.

## Defects and repairs

| Area | Cause and evidence | Repair |
| --- | --- | --- |
| Marquee | The HTML put the first two spans next to one another. Separators arrived only when React replaced the strip, which could also discard focus. Keyboard focus changed its height. | Put a bullet after every item in the original HTML. Clone the complete set for motion only, keep the copy out of the tab order, and wrap at half the track width. Half-gap padding at the outer edges maintains the same spacing across the join. Shift the focused button into view without wrapping the animated strip. |
| Playlist | Compact startup waits for interaction before downloading the React island. The static placeholder could stay visible indefinitely even though the track list is bundled locally. | Render the first title immediately, then show the restored title and credit from the startup controller. The full player reads the same state. No separate playlist request is required. |
| Autoplay and track changes | The attempt waited two frames. Opening the playlist could start the first song just before a visitor chose another one. On touch, activation may arrive only at the end of the gesture. | Attempt playback at DOM readiness before camera measurement. Respect saved pause or mute. Catch blocked autoplay silently, wait for an eligible gesture and disarm listeners before retry. Leave player controls in charge of their own actions. Avoid fetching an unused blocked track, retaining metadata loading for resume. |
| Gym and other first clicks | Holding back the main script lost the first Gym activation at all four sizes. The original empty container never populated in this case. The JSON explicitly marked its PRs and weekly totals as illustrative. | Install opening, closing and Tab handling in startup. Provide a short HTML fallback and enhance even an already open dialog. Show the existing push, pull and legs split with muscle groups and exercises in a definition list. Removed sample statistics so they cannot be mistaken for measured personal results. |
| Contact | GitHub used a separate image. The CV's independent flex layout and smaller padding produced a 106 px card beside 64 px neighbors on the phone and two different row heights on tablet. | Use inline SVGs and one equal-row layout. The résumé label opens the preview and the arrow downloads the PDF through a separate 44 px target. Preserve the email copy control and mail link. |
| Calculator | The HTML catalog omitted “that”. The React views inherit this text. | Updated the source to “A pocket calculator that saves unfinished expressions between visits.” |
| Modals and stacking | Native top-layer dialogs prevented most collisions, but CSS overflow alone left Lenis active behind drawers. The project drawer also depended on the work section for its CSS variables. | Portal project drawers to the body, share their theme variables, stop and restart Lenis with modal state, and keep native scroll lock for touch. Keep the preloader and decorative canvases out of hit testing. Give the mobile dock its own layer and clear interrupted diagonal masks on resize. |
| Hero and camera | After 320 px of pinned camera travel, returning to the portrait left the panel near −192 px instead of 77 px. Repeated buffer resizing could clear an already visible image. | Subtract consumed pin travel and resync Lenis. Resize buffers only when dimensions change. Show the poster or portrait until a fresh WebGL frame is ready. |
| Drive and layout | Resizing from 1440 × 900 to 1280 × 800 changed 130 m to 175 m. Landscape could skip to Contact. Enabling reduced motion mid-drive also removed the runway without restoring the visible stage. | Recalculate the pinned scroll position from route progress, stop idle rendering on grid entry, and keep the selected milestone across mode changes. Coalesce layout refreshes after fonts, images, resize and section size changes. Update scroll limits synchronously on switches. |
| Yamato | The previous draw sent the scabbard off the right edge and reset its vertical position while out of sight. The flash was clipped at the illustration boundary. | Frame the expanding pair continuously, spread both parts around the center, then settle the scabbard below the blade. Allow the edge light to extend beyond its wrapper. Adjust phone clearance and retain the reduced-motion composition. |
| React and keypad | Each milestone rendered the hidden showroom again. Pointer movement could recompute keypad geometry several times before paint. | Memoize the showroom with a stable inspection callback and coalesce tilt work to one animation frame. The islands use client roots. No hydration exception was observed. |

## Verification

- The four checks used 1440 × 900, 1280 × 800, touch 768 × 1024 and touch 390 × 844. The resize sequence also included 844 × 390. The 130 m checkpoint held across all resizes. At 195 m both the grid round trip and changing reduced motion preserved the checkpoint. The camera panel returned to 77 px.
- The two marquee sets measured the same width to within 0.001 CSS px. Gaps including the seam varied by less than 0.04 px at each width. Keyboard checks covered opening the gym from the strip and restoring its focus, Tab and Shift+Tab wrapping, Escape, and backdrop dismissal.
- The interactions covered theme and player controls, portrait drag and flip, camera and lens, all five navigation targets, gallery controls, gym, résumé, all 12 keys, 11 numeric and punctuation shortcuts, steering, five milestones, replay, both work modes, four filters, five project drawers, clipboard contents, CV download and return to top. Holding down a shortcut generated one key activation. A dialog or open playlist suppressed keypad shortcuts.
- All 68 checked local paths responded successfully. All five MP3s served HTTP 206 with the requested byte lengths and decoded in Chromium. Both Yamato SVGs parsed, with all 35 local references resolved and no duplicate IDs within either file.
- Six audio runs covered blocked and allowed autoplay at both desktop sizes and 390 × 844. The second song resumed near 36.5 seconds at 59% volume. Pause and mute survived refresh. During rapid track replacement, seeking or reloading, Chromium sometimes canceled outstanding media or image transfers with `net::ERR_ABORTED`. These are separate from HTTP errors. No 404s, CORS failures or playback failures occurred.
- The three local demos, Quintet, GitHub profile, repository and project source links returned HTTP 200. The supplied LinkedIn address matched exactly. LinkedIn returned HTTP 999 to both a direct request and the automated browser, so public access remains unverified. The email link and copied address matched `Renzfordmacas2007@gmail.com`. No email was sent.

| Viewport | Document width | Card height | Console errors | Page errors | Failed requests during the interaction run |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1440 × 900 | 1425 | 124 | 0 | 0 | 0 |
| 1280 × 800 | 1265 | 116 | 0 | 0 | 0 |
| 768 × 1024 | 768 | 96 | 0 | 0 | 0 |
| 390 × 844 | 390 | 64 | 0 | 0 | 0 |

Widths and heights are in CSS pixels. The desktop browser reserved 15 px for its scrollbar. The interaction runs recorded both HTTP responses of 400 or higher and Playwright request failures. External site checks and the separate rapid playback and reload stress test are described above.

## Graphics and performance

The default browser used the built-in posters and Canvas 2D highway on this software graphics host. A separate Playwright pass enabled SwiftShader and bypassed the acceleration check in the test page only. The production bundles retained their hardware check. WebGL draw counters increased on the portrait, the field camera and the highway at 390, 1280 and 1440 px. They increased by zero in the settled showroom and while off screen at Contact. The rendering checks do not establish a sustained 60 fps on physical devices.

Mobile Lighthouse 12.8.2 ran six pairs against the frozen original and rebuilt copies. Each pair used the same server settings, browser flags and mobile simulation. The second set reversed the order. Accessibility, Best Practices and SEO scored 100 each and cumulative layout shift was zero in all 12 runs.

| Build | Performance, first three | Performance, reversed order | Median performance | Median LCP | Median blocking time |
| --- | --- | --- | ---: | ---: | ---: |
| Original | 69, 93, 98 | 93, 97, 86 | 93 | 2.31 s | 265 ms |
| Rebuilt | 84, 84, 96 | 95, 93, 97 | 94 | 2.31 s | 236 ms |

Lighthouse flagged slow host CPU in two original and three rebuilt runs. All scores are included in the medians. The difference is within run-to-run variability.

## Modified files

| Area | Paths |
| --- | --- |
| Static page, startup, styles and layering | `index.html`, `app.js`, `style.css`, `tokens.css`, `src/Startup.js` |
| Marquee, section mounting and music | `src/21st/InterestMarquee.jsx`, `src/Sections.jsx`, `src/musicState.js` |
| Studio dialogs and contact | `src/gym.json`, `src/Studio.jsx`, `src/Studio.css` |
| Scroll, transitions and keypad | `src/motion.js`, `src/slash.js`, `src/Yamato.jsx`, `src/Yamato.css`, `src/Toolkit.jsx` |
| Camera and portrait | `src/FieldControls.js`, `src/FieldCamera.js`, `src/HeroOptics.js` |
| Work experience | `src/SummaryDrive.js`, `src/ProjectShowcase.jsx`, `src/ProjectShowcase.css` |
| Generated by esbuild | `assets/startup.js`, `assets/portfolio.js`, `assets/portfolio.css`, `assets/field-camera.js` |
| Documentation | `README.md`, `REPAIR-REPORT.md` |
