/*
  What this file does:
  The MUSIC MANAGER. It
    - creates the right driver for the mode you chose in content.ts (music, mode: "file" or "youtube"),
    - remembers the volume and the mute choice in localStorage, so they are the same on the next visit,
    - shares the controls with the rest of the site: start (used by the ENTER button), togglePlay,
      setVolume and toggleMute.
  The music only starts when someone clicks (ENTER or the play button), because browsers block music that starts alone.

  How a component uses it:   const { status, togglePlay } = useMusic();
*/

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { content } from "../data/content";
import { assetUrl } from "../lib/assetUrl";
import { safeGetItem, safeSetItem } from "../lib/safeStorage";
import { getYouTubeId } from "../lib/youtube";
import { createFileDriver } from "./fileDriver";
import type { DriverCallbacks, MusicDriver, MusicStatus } from "./types";
import { createYouTubeDriver } from "./youtubeDriver";

interface MusicContextValue {
  status: MusicStatus;
  message: string; // a short note for the person (for example a problem), or an empty text
  volume: number; // 0 to 1
  muted: boolean;
  analyser: AnalyserNode | null; // feeds the equalizer (only in file mode)
  start: () => void; // the ENTER button calls this
  togglePlay: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
}

// The names of the boxes in localStorage where we remember the choices.
const VOLUME_KEY = "rdm-music-volume";
const MUTED_KEY = "rdm-music-muted";

// Keep a number between a minimum and a maximum.
function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// The saved volume. If nothing valid is saved, we use defaultVolume from content.ts.
function readVolume(fallback: number): number {
  const saved = safeGetItem(VOLUME_KEY);
  const number = saved === null ? Number.NaN : Number(saved);
  return Number.isFinite(number) ? clamp(number, 0, 1) : clamp(fallback, 0, 1);
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const settings = content.music;

  const [status, setStatus] = useState<MusicStatus>("idle");
  const [message, setMessage] = useState("");
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [volume, setVolumeState] = useState<number>(() => readVolume(settings.defaultVolume));
  const [muted, setMutedState] = useState<boolean>(() => safeGetItem(MUTED_KEY) === "1");

  // The driver is not part of the screen, so we keep it in a ref (it does not cause a redraw).
  const driverRef = useRef<MusicDriver | null>(null);

  // The newest volume and mute choice, for when a driver is created.
  const audioStateRef = useRef({ volume, muted });
  useEffect(() => {
    audioStateRef.current = { volume, muted };
  }, [volume, muted]);

  // Create the driver for the chosen mode. The cleanup (the returned function) shuts it down.
  useEffect(() => {
    const callbacks: DriverCallbacks = {
      onStatus: (nextStatus, nextMessage) => {
        setStatus(nextStatus);
        setMessage(nextMessage ?? "");
      },
      onAnalyser: setAnalyser,
    };

    let driver: MusicDriver;
    if (settings.mode === "youtube") {
      const videoId = getYouTubeId(settings.youtubeUrl);
      if (videoId === null) {
        setStatus("error");
        setMessage("The YouTube link in src/data/content.ts (music, youtubeUrl) is not a valid YouTube link.");
        return;
      }
      driver = createYouTubeDriver(videoId, audioStateRef.current, callbacks);
    } else {
      driver = createFileDriver(assetUrl(settings.filePath), settings.filePath, audioStateRef.current, callbacks);
    }
    driverRef.current = driver;

    return () => {
      driver.destroy();
      driverRef.current = null;
      setAnalyser(null);
      setStatus("idle");
      setMessage("");
    };
  }, [settings.mode, settings.filePath, settings.youtubeUrl]);

  // Whenever the volume or the mute choice changes, tell the driver.
  useEffect(() => {
    driverRef.current?.setVolume(volume);
  }, [volume]);
  useEffect(() => {
    driverRef.current?.setMuted(muted);
  }, [muted]);

  const start = useCallback(() => {
    driverRef.current?.play();
  }, []);

  const togglePlay = useCallback(() => {
    if (status === "playing" || status === "loading") driverRef.current?.pause();
    else driverRef.current?.play();
  }, [status]);

  const setMuted = useCallback((next: boolean) => {
    setMutedState(next);
    safeSetItem(MUTED_KEY, next ? "1" : "0");
  }, []);

  const setVolume = useCallback(
    (next: number) => {
      const safe = clamp(next, 0, 1);
      setVolumeState(safe);
      safeSetItem(VOLUME_KEY, String(safe));
      // Moving the slider up while the sound is muted means "I want to hear it".
      if (safe > 0 && muted) setMuted(false);
    },
    [muted, setMuted],
  );

  const toggleMute = useCallback(() => setMuted(!muted), [muted, setMuted]);

  const value = useMemo<MusicContextValue>(
    () => ({ status, message, volume, muted, analyser, start, togglePlay, setVolume, toggleMute }),
    [status, message, volume, muted, analyser, start, togglePlay, setVolume, toggleMute],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

// The hook the other components use.
export function useMusic(): MusicContextValue {
  const value = useContext(MusicContext);
  if (value === null) {
    throw new Error("useMusic must be used inside <MusicProvider>.");
  }
  return value;
}
