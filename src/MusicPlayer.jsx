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
    <input id="song-position" ref={slider} type="range" min="0" step=".1"
      onInput={event => { audio.currentTime = event.currentTarget.valueAsNumber; }} />
    <div><span ref={elapsed}/><label htmlFor="song-position">Song position</label><span ref={total}/></div>
  </div>;
}

// One MediaElementSource for the lifetime of the persistent music element.
// Attach only after a user gesture has actually unlocked the audio context.
const graphs = new WeakMap();
function Spectrum({ audio }) {
  const meter = useRef(null);
  useEffect(() => {
    const el = meter.current;
    const bars = [...el.children];
    const menu = el.closest("details");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const options = { signal: events.signal };
    let frame, last = 0;
    function connect() {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context || motion.matches || (!menu.open && this === menu)) return;
      try {
        let graph = graphs.get(audio);
        if (!graph) {
          const context = new Context();
          const analyser = context.createAnalyser();
          analyser.fftSize = 512;
          analyser.smoothingTimeConstant = .78;
          graph = { context, analyser, bins: new Uint8Array(analyser.frequencyBinCount) };
          graphs.set(audio, graph);
        }
        const { context, analyser } = graph;
        context.resume().then(() => {
          if (!graph.source && context.state === "running" && !events.signal.aborted) {
            graph.source = context.createMediaElementSource(audio);
            graph.source.connect(analyser);
            analyser.connect(context.destination);
          }
          sync();
        }).catch(() => { if (!events.signal.aborted) sync(); });
      } catch { sync(); }
    }
    function draw(now) {
      const { analyser, bins } = graphs.get(audio);
      if (now - last >= 32) {
        last = now;
        analyser.getByteFrequencyData(bins);
        bars.forEach((bar, i) => {
          const bin = Math.floor(Math.pow(150, i / bars.length));
          bar.style.transform = "scaleY(" + (.08 + bins[bin] / 280) + ")";
        });
      }
      frame = requestAnimationFrame(draw);
    }
    function sync() {
      if (events.signal.aborted) return;
      cancelAnimationFrame(frame);
      const graph = graphs.get(audio);
      const run = menu.open && !audio.paused && !motion.matches && !document.hidden;
      const live = run && graph?.source && graph.context.state === "running";
      el.dataset.mode = live ? "live" : run ? "fallback" : "idle";
      if (live) frame = requestAnimationFrame(draw);
      else bars.forEach(bar => bar.style.removeProperty("transform"));
    }
    menu.querySelector("summary").addEventListener("click", connect, options);
    menu.addEventListener("pointerdown", connect, options);
    menu.addEventListener("toggle", () => {
      // Metadata makes seeking available even if autoplay was blocked.
      if (menu.open && audio.paused && !audio.readyState) audio.preload = "metadata";
      sync();
    }, options);
    motion.addEventListener("change", sync, options);
    document.addEventListener("visibilitychange", sync, options);
    for (const event of ["playing", "pause", "emptied", "waiting"])
      audio.addEventListener(event, sync, options);
    sync();
    return () => {
      events.abort();
      cancelAnimationFrame(frame);
    };
  }, [audio]);
  return <div ref={meter} className="spectrum" aria-hidden="true">
    {Array.from({ length: 36 }, (_, i) =>
      <i key={i} style={{ "--beat": (i * 137 % 440) + "ms" }}/>)}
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
      <Spectrum audio={audio}/>
      <Timeline audio={audio} track={track} />
      <div className="transport">
        <button type="button" aria-label="Previous song" onClick={() => select(index - 1, !audio.paused)}><TransportIcon kind="previous"/></button>
        <button type="button" className="transport-play" aria-label={playLabel} onClick={toggle}><TransportIcon kind={playing ? "pause" : "play"}/></button>
        <button type="button" aria-label="Next song" onClick={() => select(index + 1, !audio.paused)}><TransportIcon kind="next"/></button>
      </div>
      {state === "error" && <p className="player-error">Playback failed. Press play to retry or choose another song.</p>}
      <div className="player-volume">{volumeControl}</div>
      <ol className="track-list" aria-label="Playlist">
        {playlist.map((song, i) => <li key={song.file}>
          <button type="button" aria-current={i === index ? "true" : undefined}
            aria-label={"Play " + song.title + ", " + song.credit} onClick={() => select(i, true)}>
            <span className="track-number">{String(i + 1).padStart(2, "0")}</span>
            <span>{song.title}</span><time>{stamp(song.seconds)}</time>
          </button>
        </li>)}
      </ol>
    </section>;
}
