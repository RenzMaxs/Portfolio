/*
  What this file does:
  The shapes that the two music "drivers" share. A driver is a small helper that really plays the music:
    - fileDriver.ts    plays your own MP3 file from the public folder,
    - youtubeDriver.ts plays a YouTube video.
  Both follow the same rules (the MusicDriver shape below), so the rest of the site does not care which one is used.
  You choose the mode in content.ts: music, mode ("file" or "youtube").
*/

// What the music is doing now.
//   idle    = nothing started yet (before ENTER)
//   loading = starting or buffering
//   playing = you hear it
//   paused  = stopped on purpose (or the browser asked for another click)
//   error   = it cannot play (for example the file is missing)
export type MusicStatus = "idle" | "loading" | "playing" | "paused" | "error";

// The functions a driver CALLS to tell the site what is going on.
export interface DriverCallbacks {
  // "message" is an optional short text for the person, for example "Music file not found".
  onStatus: (status: MusicStatus, message?: string) => void;
  // The audio analyser feeds the equalizer bars. It is null when it is not available.
  onAnalyser: (analyser: AnalyserNode | null) => void;
}

// The starting volume (0 to 1) and mute choice, remembered from the last visit.
export interface InitialAudioState {
  volume: number;
  muted: boolean;
}

// The functions a driver GIVES to the site.
export interface MusicDriver {
  play: () => void; // the first call must come from a click (browsers block music that starts alone)
  pause: () => void;
  setVolume: (volume: number) => void; // from 0 to 1
  setMuted: (muted: boolean) => void;
  destroy: () => void; // stop everything and clean up
}
