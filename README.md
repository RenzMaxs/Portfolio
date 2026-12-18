# Portfolio

## Portfolio music

Add the MP3 to `assets/audio/` and append its title, credit, filename, and duration in seconds to `src/playlist.json`. The list order is the playback order. Run `npm run build` to update the static bundle.

## Gym workouts

Edit the training days, muscle groups, example exercises and mindset in `src/gym.json`. Keep the static workout list in `index.html` in sync with the split. Run `npm run build` and include the updated files in `assets/` when publishing.

## Interactive controls

Drag or swipe the portrait, or activate the badge to flip it. The three aperture buttons return to the photo. Use the SFX key on the toolkit to enable shutter, key and slash sounds. Keys 1 through 9, 0 and minus select the eleven technologies while the pad is visible.

## Add a project

1. Put your website in a folder such as `projects/weather-app/`. Its starting page should be `index.html`.
2. Add `<script src="../preview.js"></script>` before `</body>` in that page so Escape closes the preview.
3. Open [src/projects.json](src/projects.json). Add a comma after the last project and paste this example before the final `]`. Change the details to match your project.

```json
{
  "id": "weather-app",
  "name": "Weather App",
  "routeLabel": "Weather",
  "category": "Utilities",
  "description": "Check the weather in your city.",
  "stack": ["HTML", "CSS", "JavaScript"],
  "highlights": ["Search by city.", "See the current temperature."]
}
```

4. Run `npm run build` in the main portfolio folder. Refresh the site and check both views.

The ID must match the folder name exactly. Keep route labels short for phones. The list order controls the cards and driving stops. The category creates a filter automatically. The build also updates the links in the main `index.html`.

For a screenshot, add `"cover": "cover.webp",` above the description and put the picture in your project folder. You can also set `entry` to a different starting file, `href` to a hosted demo, or `github` to another repository.

### Projects that need a separate build

Previews only allow scripts. Use browser-ready files with relative paths and bundle local JavaScript modules for the preview. Open the full demo to save progress.

The ready-to-use demos for 2nd Portfolio, 3D Christmas Web and Driving Simulator are included. Only run these commands if you change their source code.

```sh
npm ci --prefix projects/2nd-Portfolio
node build-demos.mjs
npm run build
```

The embedded Quintet edition is adapted from [RenzMaxs/quintet at 356ea5e](https://github.com/RenzMaxs/quintet/tree/356ea5ea7400f0ac48072f0b5627afacd08966be). It uses local WebP photos and leaves audio to the portfolio deck. The full demo still opens the original site.

## Production build

Run `npm run build` after changing the React components, camera, theme, welcome sequence or page scripts. Publish the generated `assets/startup.js`, `assets/portfolio.js`, `assets/portfolio.css` and `assets/field-camera.js` together. Paths are relative to the portfolio directory.

## Scroll stage

The fixed `#world` canvas sits under the page content. The deferred `field-camera.js` bundle shares one copy of Three.js among the stage, camera, portrait lens and tunnel. `src/Sections.jsx` supplies the existing GSAP and ScrollTrigger instances so the world and Lenis use the same clock.

- `src/world/World.js` maps the document anchors to a five-stop camera spline. The display between Home and About has a separate reversible timeline. Reduced motion uses the final pose and redraws on demand.
- `src/world/Yamato.js` supplies the procedural display meshes and steel, braid and lacquer shaders. Keep `assets/yamato.svg` and `assets/yamato-saya.svg` for the fallback when WebGL2 is unavailable.
- `src/world/Chambers.js` draws the instanced prisms, dust, floor and contact lights. The floor projects the screen coordinates from `portfolio:key-press` onto the grid and tracks up to four simultaneous pulses.
- `src/world/Optics.js` uses the scene alpha channel to select highlights, then adds quarter-resolution bloom and a vignette. Desktop resolution is capped at DPR 2 and 2.85 million pixels. At widths up to 768 px or with a coarse pointer, the stage skips both passes, caps DPR at 1.5 and draws six prisms and 900 particles.
- The stage sleeps behind a modal. Sustained missed frames disable bloom and lower the pixel budget to 850,000 for the visit. Software rendering uses the illustrated stage, CSS portrait and 2D road.
- `src/SummaryDrive.js` sets `data-driving` on the document element while the active road intersects the viewport. The stage releases its ticker immediately and CSS fades the last frame. Showroom or scrolling out restores the stage. The road also sleeps once steering and speed settle.

## Playback and verification

The startup script owns one audio element. It restores the track, time, volume and mute settings, then attempts playback at DOM readiness unless paused or muted. If the browser requires activation, the blue indicator stays visible until the browser accepts a gesture. Pause and mute persist until a visitor explicitly plays a track. Music and sound effects use separate browser storage keys, `renzo_portfolio_music_state:v1` and `renzo_portfolio_sfx:v1`.

On compact screens the native pill works before the React playlist loads. The full interface loads on interaction, a restored scroll position, a deep link or idle time after the initial page load.

For a cold mobile audit, use a clean browser profile and serve the site under `/Portfolio/` with gzip for text and HTTP byte ranges for MP3s. Test both allowed and blocked autoplay. Select a second track, seek, adjust volume, then reload and check playback position. Pause or mute and reload again to verify the player stays paused. Check dialog focus, both project modes, and the header and dock after resizing. Page layer variables live in `tokens.css`.
