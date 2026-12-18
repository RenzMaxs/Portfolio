/*
  What this file does:
  The music driver for FILE mode: it plays your own MP3 file from the public folder
  (public/audio/fall-from-the-sky-slowed-reverb.mp3 by default, set in content.ts).
    - It uses the browser's Audio element. The music LOOPS.
    - Browsers do not allow music that starts by itself, so play() must first be called from a click
      (the ENTER button does that).
    - It also uses the Web Audio API: an "analyser" listens to the music and feeds the equalizer bars.
      If the Web Audio API is not available or is blocked, the music still plays, only the bars become a simple animation.
    - If the file is missing, it tells the site with a friendly message instead of failing quietly.
*/

import type { DriverCallbacks, InitialAudioState, MusicDriver } from "./types";

// Some older Safari versions call it "webkitAudioContext". This function finds whichever name exists.
type AudioContextConstructor = typeof AudioContext;

function getAudioContextClass(): AudioContextConstructor | null {
  const globalWindow = window as unknown as {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return globalWindow.AudioContext ?? globalWindow.webkitAudioContext ?? null;
}

// url = the web address of the file. displayPath = the same path as you wrote it in content.ts (for messages).
export function createFileDriver(
  url: string,
  displayPath: string,
  initial: InitialAudioState,
  callbacks: DriverCallbacks,
): MusicDriver {
  const audio = new Audio();
  audio.preload = "auto";
  audio.loop = true; // start again when the song ends
  audio.volume = initial.volume;
  audio.muted = initial.muted;
  audio.src = url;

  let context: AudioContext | null = null;
  let analyserTried = false; // we try to connect the analyser only once
  let destroyed = false;

  // The note we show when the file cannot be played (most often: the MP3 is not in the public/audio folder yet).
  const fileProblem = `The music file was not found or cannot be played: ${displayPath}. Put your MP3 in the public/audio folder with that name.`;

  // The audio context must be created (or resumed) during the click, so the browser allows it.
  const prepareContext = () => {
    if (context !== null) {
      void context.resume();
      return;
    }
    const ContextClass = getAudioContextClass();
    if (ContextClass === null) return;
    try {
      context = new ContextClass();
      void context.resume();
    } catch {
      context = null;
    }
  };

  // Connect: audio element -> analyser -> speakers. We do this only when the context is really running,
  // because once the element is connected, its sound goes through the context.
  const connectAnalyser = async () => {
    const readyContext = context;
    if (analyserTried || readyContext === null) return;
    analyserTried = true;

    try {
      await readyContext.resume();
      if (destroyed || readyContext.state !== "running") return;

      const source = readyContext.createMediaElementSource(audio);
      const analyser = readyContext.createAnalyser();
      analyser.fftSize = 64; // 32 frequency bars is plenty for a small equalizer
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyser.connect(readyContext.destination);
      callbacks.onAnalyser(analyser);
    } catch {
      // The music keeps playing. The equalizer just uses its simple animation.
    }
  };

  // The audio element tells us what is happening. We pass it on (unless we are already shut down).
  audio.addEventListener("playing", () => {
    if (!destroyed) callbacks.onStatus("playing");
  });
  audio.addEventListener("pause", () => {
    if (!destroyed) callbacks.onStatus("paused");
  });
  audio.addEventListener("waiting", () => {
    if (!destroyed) callbacks.onStatus("loading");
  });
  audio.addEventListener("error", () => {
    if (!destroyed) callbacks.onStatus("error", fileProblem);
  });

  return {
    play: () => {
      callbacks.onStatus("loading");
      prepareContext();

      // audio.play() gives a "Promise": we wait for it with .then and handle problems with .catch.
      const attempt = audio.play();
      if (attempt === undefined) return;

      attempt
        .then(() => connectAnalyser())
        .catch((error: unknown) => {
          if (destroyed) return;
          const name = error instanceof DOMException ? error.name : "";
          if (name === "NotAllowedError") {
            callbacks.onStatus("paused", "The browser did not start the music. Press play to try again.");
          } else if (name !== "AbortError") {
            // AbortError only means "pause was pressed while loading", which is fine.
            callbacks.onStatus("error", fileProblem);
          }
        });
    },

    pause: () => audio.pause(),

    setVolume: (volume) => {
      audio.volume = Math.min(Math.max(volume, 0), 1);
    },

    setMuted: (muted) => {
      audio.muted = muted;
    },

    destroy: () => {
      destroyed = true;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      if (context !== null) void context.close();
    },
  };
}
