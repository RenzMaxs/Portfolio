# Portfolio

## Portfolio music

Add the MP3 to `assets/audio/` and append its title, credit, filename, and duration in seconds to `src/playlist.json`. The list order is the playback order. Run `npm run build` to update the static bundle.

## Gym workouts

Edit `src/gym.json` to set the training split, mindset, sessions completed this week, weekly goal (a positive number), and personal records in kilograms. Replace the example values and set `sample` to `false` to remove the sample label. Run `npm run build` and include the updated files in `assets/` when publishing.

## Production build

Run `npm run build` after changing the React components, camera, theme, welcome sequence or page scripts. Publish the generated `assets/startup.js`, `assets/portfolio.js`, `assets/portfolio.css` and `assets/field-camera.js` together. Paths are relative to the portfolio directory.

Keep the locally served SVG illustrations `assets/yamato.svg` and `assets/yamato-saya.svg` with the other assets. They use a shared 1400 × 300 viewBox. The animation uses transforms and clipping on HTML wrappers. Reduced motion shows the final arrangement immediately.

## Playback and verification

The startup script owns one audio element. It restores the track, time, volume and mute settings, then attempts playback after the first paint. If the browser requires activation, the blue indicator stays visible until the browser accepts a gesture. Pause and mute persist until a visitor explicitly plays a track. Music and sound effects use separate browser storage keys, `renzo_portfolio_music_state:v1` and `renzo_portfolio_sfx:v1`.

On compact screens the native pill works before the React playlist loads. The first interaction, a restored scroll position or a deep link loads the full interface. The highway draws only when visible.

For a cold mobile audit, use a clean browser profile and serve the site under `/Portfolio/` with gzip for text and HTTP byte ranges for MP3s. Test both allowed and blocked autoplay. Select a second track, seek, adjust volume, then reload and check playback position. Pause or mute and reload again to verify the player stays paused. Check dialog focus, both project modes, and the header and dock after resizing. Page layer variables live in `tokens.css`.
