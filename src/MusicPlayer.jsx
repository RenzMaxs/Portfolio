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

export default function MusicPlayer({ audio, theme, volumeControl }) {
  const [index, setIndex] = useState(0);
  const current = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const track = playlist[index];

  const select = useCallback(async (next, shouldPlay) => {
    const id = (next + playlist.length) % playlist.length;
    const src = new URL("assets/audio/" + playlist[id].file, document.baseURI).href;
    current.current = id;
    setIndex(id);
    setFailed(false);
    if (audio.src !== src || audio.error) {
      audio.src = src;
      audio.load();
    }
    if (!shouldPlay) return;
    try { await audio.play(); }
    catch (error) {
      if (error.name !== "AbortError" && audio.src === src) setFailed(true);
    }
  }, [audio]);

  useEffect(() => {
    const sync = () => setPlaying(!audio.paused && !audio.ended);
    const ended = () => select(current.current + 1, true);
    const error = () => { if (audio.error) { setFailed(true); setPlaying(false); } };
    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);
    audio.addEventListener("ended", ended);
    audio.addEventListener("error", error);
    return () => {
      audio.removeEventListener("play", sync);
      audio.removeEventListener("pause", sync);
      audio.removeEventListener("ended", ended);
      audio.removeEventListener("error", error);
    };
  }, [audio, select]);

  function toggle() {
    if (!audio.paused && !failed) audio.pause();
    else select(current.current, true);
  }
  const playLabel = (playing ? "Pause " : failed ? "Retry " : "Play ") + track.title;
  return <>
    <SpecularButton id="sound" className="sound" size="sm" radius={24} proximity={80}
      textColor={theme === "light" ? "#201d28" : "#f4f2f0"}
      lineColor={theme === "light" ? "#8064aa" : "#bfadff"}
      aria-pressed={playing} aria-label={playLabel} onClick={toggle}>
      <span className="sound-bars" aria-hidden="true"><i/><i/><i/><i/><i/></span>
      <span className="sound-label">{failed ? "Retry sound" : playing ? "Sound on" : "Sound off"}</span>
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
    {createPortal(failed ? "Playback failed. Open the playlist to retry or choose another song." : playing ? "Playing " + track.title : "", document.getElementById("audio-status"))}
  </>;
}
