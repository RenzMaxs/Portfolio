/*
  What this file does:
  The music driver for YOUTUBE mode: it plays a YouTube video with the official YouTube IFrame API.
  You paste the video link in content.ts (music, youtubeUrl) and set mode to "youtube".
    - It loads the YouTube script and creates the player. The player loops.
    - It needs a click first (the ENTER button), like every browser music.
    - YouTube does not give us the sound, so the equalizer uses its simple animation in this mode.

  IMPORTANT, please read: YouTube's rules for embedded players say the player must be at least 200 x 200 pixels
  and visible to the visitor, and that the sound must not be separated from the video.
  By default this driver keeps the player OUT OF SIGHT (as planned for this site). To follow the YouTube
  rules, change YOUTUBE_PLAYER_VISIBLE to true below: a small 200 x 200 player then shows in the bottom-left corner.
  The default FILE mode does not use YouTube at all.
*/

import type { DriverCallbacks, InitialAudioState, MusicDriver } from "./types";

// false = the player is hidden (moved far off the screen). true = a small visible player in the bottom-left corner.
export const YOUTUBE_PLAYER_VISIBLE = false;

// ---- A tiny description of the parts of the YouTube API that we use (so TypeScript can check our code) ----
interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  setVolume(volume: number): void; // 0 to 100
  mute(): void;
  unMute(): void;
  destroy(): void;
}

interface YTEvent {
  data: number;
}

interface YTPlayerOptions {
  width: number;
  height: number;
  videoId: string;
  playerVars: Record<string, string | number>;
  events: {
    onReady: () => void;
    onStateChange: (event: YTEvent) => void;
    onError: (event: YTEvent) => void;
  };
}

interface YTNamespace {
  Player: new (element: HTMLElement, options: YTPlayerOptions) => YTPlayer;
}

// "declare global" tells TypeScript that the browser window can have these two extra names.
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

// The numbers YouTube uses for the state of the player.
const STATE_ENDED = 0;
const STATE_PLAYING = 1;
const STATE_PAUSED = 2;
const STATE_BUFFERING = 3;

const API_TIMEOUT_MS = 10000; // give up loading the YouTube script after 10 seconds
const START_TIMEOUT_MS = 6000; // if the music has not started 6 seconds after play, ask for another click

// We load the YouTube script only once, even if the driver is created again.
let apiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (apiPromise !== null) return apiPromise;

  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    // YouTube calls this function by name when its script is ready.
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT) resolve(window.YT);
      else reject(new Error("The YouTube API did not start."));
    };

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => reject(new Error("Could not load the YouTube script."));
    document.head.appendChild(script);

    window.setTimeout(() => reject(new Error("The YouTube script took too long.")), API_TIMEOUT_MS);
  });

  // If loading failed, forget the result so the next try can start again.
  apiPromise.catch(() => {
    apiPromise = null;
  });

  return apiPromise;
}

export function createYouTubeDriver(
  videoId: string,
  initial: InitialAudioState,
  callbacks: DriverCallbacks,
): MusicDriver {
  let player: YTPlayer | null = null;
  let ready = false;
  let wantPlay = false; // the visitor asked for music (it starts as soon as the player is ready)
  let isPlaying = false;
  let destroyed = false;
  let volume = initial.volume;
  let muted = initial.muted;
  let startTimer = 0;
  let failure: string | null = null; // the reason, once the YouTube player has failed for good

  // The box that holds the YouTube player.
  const container = document.createElement("div");
  if (YOUTUBE_PLAYER_VISIBLE) {
    Object.assign(container.style, {
      position: "fixed",
      left: "16px",
      bottom: "88px",
      width: "200px",
      height: "200px",
      zIndex: "47",
      border: "1px solid var(--c-accent)",
      background: "#000",
    });
  } else {
    container.setAttribute("aria-hidden", "true");
    Object.assign(container.style, {
      position: "fixed",
      left: "-9999px",
      top: "0",
      width: "200px",
      height: "200px",
      opacity: "0",
      pointerEvents: "none",
    });
  }
  const mount = document.createElement("div"); // YouTube replaces this box with its own iframe
  container.appendChild(mount);
  document.body.appendChild(container);

  const clearStartTimer = () => window.clearTimeout(startTimer);

  // Send our volume and mute choice to the player (YouTube volume goes from 0 to 100).
  const applyAudio = () => {
    if (!ready || player === null) return;
    player.setVolume(Math.round(volume * 100));
    if (muted) player.mute();
    else player.unMute();
  };

  loadYouTubeApi()
    .then((YT) => {
      if (destroyed) return;

      player = new YT.Player(mount, {
        width: 200,
        height: 200,
        videoId,
        playerVars: {
          autoplay: 0, // we start it ourselves, after the click
          controls: YOUTUBE_PLAYER_VISIBLE ? 1 : 0,
          disablekb: 1,
          loop: 1,
          playlist: videoId, // YouTube needs this for loop to work with one video
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: () => {
            ready = true;
            applyAudio();
            if (wantPlay) player?.playVideo();
          },
          onStateChange: (event) => {
            if (destroyed) return;
            if (event.data === STATE_PLAYING) {
              isPlaying = true;
              clearStartTimer();
              callbacks.onStatus("playing");
            } else if (event.data === STATE_PAUSED) {
              isPlaying = false;
              callbacks.onStatus("paused");
            } else if (event.data === STATE_BUFFERING && wantPlay) {
              callbacks.onStatus("loading");
            } else if (event.data === STATE_ENDED) {
              // The song ended: play it again (this is our loop).
              player?.playVideo();
            }
          },
          onError: () => {
            if (destroyed) return;
            wantPlay = false;
            clearStartTimer();
            failure =
              "This YouTube video cannot be played here. It may be private, removed, or not allowed to be embedded.";
            callbacks.onStatus("error", failure);
          },
        },
      });
    })
    .catch(() => {
      failure = "Could not load the YouTube player. Check your internet connection.";
      if (!destroyed) callbacks.onStatus("error", failure);
    });

  return {
    play: () => {
      // If the player has already failed, say why again, instead of waiting for something that cannot happen.
      if (failure !== null) {
        callbacks.onStatus("error", failure);
        return;
      }

      wantPlay = true;
      callbacks.onStatus("loading");
      if (ready) player?.playVideo();

      // If nothing plays after a few seconds, the browser probably blocked it. Ask for another click.
      clearStartTimer();
      startTimer = window.setTimeout(() => {
        if (!destroyed && wantPlay && !isPlaying) {
          wantPlay = false;
          callbacks.onStatus("paused", "The browser did not start the music. Press play to try again.");
        }
      }, START_TIMEOUT_MS);
    },

    pause: () => {
      wantPlay = false;
      clearStartTimer();
      if (ready) player?.pauseVideo();
      else callbacks.onStatus("paused");
    },

    setVolume: (next) => {
      volume = next;
      applyAudio();
    },

    setMuted: (next) => {
      muted = next;
      applyAudio();
    },

    destroy: () => {
      destroyed = true;
      clearStartTimer();
      try {
        player?.destroy();
      } catch {
        // Nothing to do. We are closing anyway.
      }
      container.remove();
    },
  };
}
