import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import SpecularButton from "./react-bits/SpecularButton";
import playlist from "./playlist.json";

const stamp = seconds => {
  const whole = Math.max(0, Math.floor(seconds || 0));
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
};

function TransportIcon({ kind }) {
  const paths = {
    play: "M7 4l13 8-13 8z",
    pause: "M6 4h4v16H6z M14 4h4v16h-4z",
    next: "M4 5l11 7-11 7z M17 5h3v14h-3z",
    previous: "M20 5L9 12l11 7z M4 5h3v14H4z",
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d={paths[kind]} /></svg>;
}

// Keep frequent media time updates inside the small timeline.
function Timeline({ audio, track }) {
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  useEffect(() => {
    const sync = () => {
      setPosition(audio.currentTime || 0);
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const events = ["timeupdate", "durationchange", "loadedmetadata", "emptied"];
    sync();
    events.forEach(name => audio.addEventListener(name, sync));
    return () => events.forEach(name => audio.removeEventListener(name, sync));
  }, [audio]);
  return <div className="player-timeline">
    <input type="range" aria-label="Song position" min="0" max={duration || track.seconds}
      disabled={!duration} value={Math.min(position, duration || track.seconds)} step=".1"
      aria-valuetext={stamp(position) + " of " + stamp(duration || track.seconds)}
      onChange={event => { audio.currentTime = Number(event.target.value); setPosition(audio.currentTime); }} />
    <div><span>{stamp(position)}</span><span>{stamp(duration || track.seconds)}</span></div>
  </div>;
}

const storageKey = "renzo_portfolio_music_state";

function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const index = playlist.findIndex(track => track.file === saved?.trackId);
    if (index >= 0) return { ...saved, trackIndex: index };
  } catch {}
  return null;
}

export default function MusicPlayer({ audio, theme, volumeControl }) {
  const [saved] = useState(readState);
  const [index, setIndex] = useState(saved?.trackIndex ?? 0);
  const current = useRef(index);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [resume, setResume] = useState(null);
  const track = playlist[index];
  const pending = useRef(saved);
  const wantsPlay = useRef(saved?.wasPlaying === true);

  const select = useCallback(async (next, shouldPlay) => {
    const id = (next + playlist.length) % playlist.length;
    const src = new URL("assets/audio/" + playlist[id].file, document.baseURI).href;
    if (current.current !== id) pending.current = null;
    current.current = id;
    wantsPlay.current = shouldPlay;
    setIndex(id);
    setResume(null);
    setFailed(false);
    if (audio.src !== src || audio.error) {
      audio.src = src;
      audio.load();
    }
    if (!shouldPlay) return;
    try { await audio.play(); }
    catch (error) {
      if (error.name === "AbortError" || audio.src !== src) return;
      if (error.name === "NotAllowedError") setResume(audio.currentTime);
      else { wantsPlay.current = false; setFailed(true); }
    }
  }, [audio]);

  useEffect(() => {
    const events = new AbortController();
    const listen = (target, name, fn) =>
      target.addEventListener(name, fn, { signal: events.signal });
    let lastSave = 0;
    let leaving = false;
    function save() {
      if (leaving || !audio.src || pending.current) return;
      lastSave = Date.now();
      const song = playlist[current.current];
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          trackId: song.file, trackIndex: current.current, title: song.title,
          currentTime: audio.currentTime, wasPlaying: wantsPlay.current,
          volume: audio.volume, muted: audio.muted, updatedAt: lastSave,
        }));
      } catch {}
    }
    listen(audio, "loadedmetadata", () => {
      const restore = pending.current;
      pending.current = null;
      if (restore && Number.isFinite(audio.duration) && Number.isFinite(restore.currentTime)) {
        audio.currentTime = Math.max(0, Math.min(restore.currentTime, audio.duration - .01));
      }
      if (restore && wantsPlay.current && audio.paused) select(current.current, true);
      save();
    });
    listen(audio, "play", () => {
      wantsPlay.current = true;
      setResume(null);
      setPlaying(true);
      save();
    });
    listen(audio, "pause", () => {
      if (!audio.paused || leaving) return;
      wantsPlay.current = false;
      setPlaying(false);
      save();
    });
    listen(audio, "ended", () => {
      select(current.current + 1, true);
      save();
    });
    listen(audio, "error", () => {
      if (!audio.error) return;
      wantsPlay.current = false;
      setFailed(true);
      setPlaying(false);
    });
    listen(audio, "timeupdate", () => {
      if (!audio.paused && Date.now() - lastSave >= 950) save();
    });
    for (const name of ["seeked", "volumechange", "emptied"]) listen(audio, name, save);
    listen(document, "visibilitychange", save);
    listen(window, "pagehide", () => { save(); leaving = true; });
    listen(window, "pageshow", () => { leaving = false; });

    // A fresh visit makes no audio request until the user chooses a song.
    if (saved) {
      if (Number.isFinite(saved.volume)) audio.volume = Math.max(0, Math.min(1, saved.volume));
      audio.muted = saved.muted === true;
      audio.src = new URL("assets/audio/" + playlist[saved.trackIndex].file, document.baseURI).href;
    }
    return () => events.abort();
  }, [audio, saved, select]);

  useEffect(() => {
    if (resume === null) return;
    const events = new AbortController();
    function retry(event) {
      // Let transport buttons handle their own click without toggling twice.
      if (event.target.closest?.("#sound, .transport, .track-list")) return;
      if (event.type === "pointerdown" && event.pointerType !== "mouse") return;
      if (audio.paused) select(current.current, true);
    }
    for (const name of ["pointerdown", "pointerup", "keydown"])
      window.addEventListener(name, retry, { signal: events.signal, capture: true });
    return () => events.abort();
  }, [audio, resume, select]);

  function toggle() {
    if (!audio.paused && !failed) audio.pause();
    else select(current.current, true);
  }
  const prompt = resume !== null ? "Resume " + stamp(resume).padStart(5, "0") : "";
  const playLabel = prompt ? prompt + " · " + track.title : (playing ? "Pause " : failed ? "Retry " : "Play ") + track.title;
  return <>
    <SpecularButton id="sound" className={prompt ? "sound resume" : "sound"} size="sm" radius={24} proximity={80}
      textColor={"var(--ink)"}
      lineColor={theme === "light" ? "#004bc2" : "#00d4ff"}
      aria-pressed={playing} aria-label={playLabel} onClick={toggle}>
      <span className="sound-bars" aria-hidden="true"><i/><i/><i/><i/><i/></span>
      <span className="sound-label">{prompt || (failed ? "Retry sound" : playing ? "Sound on" : "Sound off")}</span>
    </SpecularButton>
    {createPortal(<section className="music-player" aria-label="Music player">
      <div className="player-heading">
        <div className="record" data-playing={playing} aria-hidden="true"><i/></div>
        <div><h2>{track.title}</h2><p>{track.credit}</p></div>
      </div>
      <Timeline audio={audio} track={track} />
      <div className="transport">
        <button type="button" aria-label="Previous song" onClick={() => select(current.current - 1, !audio.paused)}><TransportIcon kind="previous"/></button>
        <button type="button" className="transport-play" aria-label={playLabel} onClick={toggle}><TransportIcon kind={playing ? "pause" : "play"}/></button>
        <button type="button" aria-label="Next song" onClick={() => select(current.current + 1, !audio.paused)}><TransportIcon kind="next"/></button>
      </div>
      {failed && <p className="player-error">Playback failed. Press play to retry or choose another song.</p>}
      <ol className="track-list" aria-label="Playlist">
        {playlist.map((song, i) => <li key={song.file}>
          <button type="button" aria-current={i === index ? "true" : undefined}
            aria-label={"Play " + song.title + ", " + song.credit} onClick={() => select(i, true)}>
            <span className="track-number">{String(i + 1).padStart(2, "0")}</span>
            <span>{song.title}</span><time>{stamp(song.seconds)}</time>
          </button>
        </li>)}
      </ol>
      <div className="player-volume">{volumeControl}</div>
    </section>, document.getElementById("volume-control"))}
    {createPortal(prompt || (failed ? "Playback failed. Open the playlist to retry or choose another song." : playing ? "Playing " + track.title : ""), document.getElementById("audio-status"))}
  </>;
}
