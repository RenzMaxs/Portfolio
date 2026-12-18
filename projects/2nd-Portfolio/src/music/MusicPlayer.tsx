/*
  What this file does:
  The floating MUSIC PLAYER in the bottom-right corner of the screen:
    - a Play / Pause button,
    - the equalizer bars,
    - a Mute button,
    - a volume slider (the volume and the mute choice are remembered for the next visit).
  If the music cannot play (for example the MP3 is missing), a small note explains why, so you can fix it.
  The song itself, the mode (file or YouTube) and the default volume are set in content.ts (music).

  Tailwind classes used here:
    fixed right-4 bottom-4 z-[47] = stay in the bottom-right corner, above the windows (41 to 45) and the taskbar (46)
    max-w-[calc(100vw-2rem)]      = never wider than the screen minus a small margin
    accent-accent                 = the slider uses the turquoise accent color
    w-20 sm:w-28                  = the slider is 5rem wide, and 7rem from the "sm" screen size up
*/

import type { ChangeEvent as ReactChangeEvent } from "react";
import { PauseIcon, PlayIcon, VolumeIcon, VolumeOffIcon } from "../components/icons";
import { content } from "../data/content";
import Equalizer from "./Equalizer";
import { useMusic } from "./MusicContext";

export default function MusicPlayer() {
  const { status, message, volume, muted, analyser, togglePlay, setVolume, toggleMute } = useMusic();

  const playing = status === "playing";
  const percent = Math.round(volume * 100);

  return (
    <section
      aria-label={`Music player: ${content.music.title}`}
      className="fixed right-4 bottom-4 z-[47] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2"
    >
      {/* A note about a problem (or about a click the browser asked for). role="status" makes screen readers say it. */}
      {message !== "" && (
        <p role="status" className="max-w-xs border border-accent bg-panel p-3 text-sm text-ink shadow-glow">
          {message}
        </p>
      )}

      <div className="flex items-center gap-2 border border-accent bg-surface/95 p-2 shadow-glow backdrop-blur">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing || status === "loading" ? "Pause music" : "Play music"}
          title={content.music.title}
          className="inline-flex size-11 shrink-0 items-center justify-center bg-accent text-accent-ink transition-transform hover:scale-105 active:scale-95"
        >
          {playing || status === "loading" ? <PauseIcon className="size-5" /> : <PlayIcon className="size-5" />}
        </button>

        <Equalizer playing={playing} analyser={analyser} />

        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute" : "Mute"}
          aria-pressed={muted}
          className="inline-flex size-11 shrink-0 items-center justify-center border border-line text-ink transition-colors hover:border-accent hover:text-accent"
        >
          {muted ? <VolumeOffIcon className="size-5" /> : <VolumeIcon className="size-5" />}
        </button>

        {/* The slider goes from 0 to 100. We turn it into 0 to 1 for the music. */}
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={percent}
          onChange={(event: ReactChangeEvent<HTMLInputElement>) => setVolume(Number(event.target.value) / 100)}
          aria-label="Volume"
          aria-valuetext={`${percent} percent`}
          className="h-2 w-20 cursor-pointer accent-accent sm:w-28"
        />
      </div>

      {/* Screen readers hear the state of the music here. */}
      <span className="sr-only" role="status">
        {playing ? "Music playing" : "Music paused"}
      </span>
    </section>
  );
}
