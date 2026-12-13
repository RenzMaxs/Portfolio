import { useEffect, useRef, useSyncExternalStore } from "react";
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

// Sampling playback only changes the native slider and its time labels.
function Timeline({ audio, track }) {
  const slider = useRef(null);
  const elapsed = useRef(null);
  const total = useRef(null);
  useEffect(() => {
    const input = slider.current;
    function sync() {
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      const position = audio.currentTime || 0;
      input.disabled = !duration;
      input.max = String(duration || track.seconds);
      input.value = String(position);
      const now = stamp(position);
      const end = stamp(duration || track.seconds);
      if (elapsed.current.textContent !== now) elapsed.current.textContent = now;
      if (total.current.textContent !== end) total.current.textContent = end;
      input.setAttribute("aria-valuetext", now + " of " + end);
    }
    const events = ["timeupdate", "durationchange", "loadedmetadata", "emptied", "seeking"];
    sync();
    events.forEach(name => audio.addEventListener(name, sync));
    return () => events.forEach(name => audio.removeEventListener(name, sync));
  }, [audio, track]);
  return <div className="player-timeline">
    <input ref={slider} type="range" aria-label="Song position" min="0" step=".1"
      onInput={event => { audio.currentTime = event.currentTarget.valueAsNumber; }} />
    <div><span ref={elapsed}/><span ref={total}/></div>
  </div>;
}

export default function MusicPlayer({ audio, volumeControl }) {
  const { subscribe, getSnapshot, toggle, select } = window.portfolioMusic;
  const { state, index, playing, playLabel } = useSyncExternalStore(subscribe, getSnapshot);
  const track = playlist[index];
  return <section className="music-player" aria-label="Music player">
      <div className="player-heading">
        <div className="record" data-playing={playing} aria-hidden="true"><i/></div>
        <div><h2>{track.title}</h2><p>{track.credit}</p></div>
      </div>
      <Timeline audio={audio} track={track} />
      <div className="transport">
        <button type="button" aria-label="Previous song" onClick={() => select(index - 1, !audio.paused)}><TransportIcon kind="previous"/></button>
        <button type="button" className="transport-play" aria-label={playLabel} onClick={toggle}><TransportIcon kind={playing ? "pause" : "play"}/></button>
        <button type="button" aria-label="Next song" onClick={() => select(index + 1, !audio.paused)}><TransportIcon kind="next"/></button>
      </div>
      {state === "error" && <p className="player-error">Playback failed. Press play to retry or choose another song.</p>}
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
    </section>;
}
