# Portfolio

## Portfolio music

Add the MP3 to `assets/audio/` and append its title, credit, filename, and duration in seconds to `src/playlist.json`. The list order is the playback order. Run `npm run build` to update the static bundle.

## Gym workouts

Edit `src/gym.json` to set the training split, mindset, sessions completed this week, weekly goal (a positive number), and personal records in kilograms. Replace the example values and set `sample` to `false` to remove the sample label. Run `npm run build` and include the updated files in `assets/` when publishing.

## Production build

Run `npm run build` after changing the React components, camera, theme, welcome sequence or page scripts. Publish the generated `assets/startup.js`, `assets/portfolio.js`, `assets/portfolio.css` and `assets/field-camera.js` together. Paths are relative to the portfolio directory.

On a fresh visit the player fetches no audio. Playback position and preferences stay in this browser under `renzo_portfolio_music_state` and `renzo_portfolio_sfx`. Serve MP3s with HTTP byte-range support for accurate seeking without downloading an entire track. If the browser blocks autoplay, the Resume control shows the saved time.
