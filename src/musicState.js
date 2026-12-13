import playlist from "./playlist.json";

const legacyKey = "renzo_portfolio_music_state";
const storageKey = legacyKey + ":v1";

function readState() {
  try {
    const raw = localStorage.getItem(storageKey);
    const saved = JSON.parse(raw ?? localStorage.getItem(legacyKey));
    if (!saved || (raw && saved.version !== 1)) return;
    const index = playlist.findIndex(track => track.file === saved.trackId);
    if (index < 0 || !Number.isFinite(saved.volume) || !Number.isFinite(saved.currentTime)) return;
    return {
      index, time: Math.max(0, saved.currentTime),
      volume: Math.max(0, Math.min(1, saved.volume)), muted: saved.muted === true,
      paused: (saved.userPaused ?? !saved.wasPlaying) || saved.muted || saved.volume <= 0,
    };
  } catch {}
}

// One controller owns the audio element for the entire visit, including the
// interval before the playlist island loads. Only discrete changes reach React.
export function startMusic(audio, button) {
  const saved = readState();
  const status = document.getElementById("audio-status");
  let index = saved?.index ?? 0;
  let pending = saved?.time ?? 0;
  let userPaused = !!saved?.paused;
  let lastSave = 0, attempt = 0, unlock, leaving = false;
  let snapshot;
  const listeners = new Set();
  audio.volume = saved?.volume ?? .38;
  audio.muted = saved?.muted ?? false;

  function save() {
    if (leaving || !audio.src) return;
    lastSave = Date.now();
    const track = playlist[index];
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        version: 1, trackId: track.file, trackIndex: index, title: track.title,
        currentTime: pending ?? audio.currentTime, wasPlaying: !userPaused, userPaused,
        volume: audio.volume, muted: audio.muted, updatedAt: lastSave,
      }));
    } catch {}
  }

  function update(state) {
    if (snapshot?.state === state && snapshot.index === index) return;
    const playing = state === "playing";
    const ready = state === "ready";
    const label = { playing: "Playing", ready: "Audio ready", paused: "Play music", error: "Retry" }[state];
    const title = playlist[index].title;
    const action = playing ? "Pause " : state === "error" ? "Retry " : "Play ";
    snapshot = { state, index, playing, playLabel: action + title };
    button.classList.toggle("ready", ready);
    button.setAttribute("aria-pressed", String(playing));
    button.setAttribute("aria-label", ready ? "Audio ready · Tap anywhere to play " + title : snapshot.playLabel);
    button.lastElementChild.textContent = label;
    status.textContent = ready ? "Audio ready · Tap anywhere" : label + " · " + title;
    listeners.forEach(notify => notify());
  }

  function arm() {
    if (unlock || userPaused) return;
    unlock = new AbortController();
    function retry(event) {
      if (event.target.closest?.("#sound, .transport, .track-list, .player-volume")) return;
      play();
    }
    // Some touch browsers only grant activation at the end of a tap.
    for (const name of ["pointerdown", "keydown", "touchstart", "pointerup", "touchend"])
      window.addEventListener(name, retry, { capture: true, passive: true, signal: unlock.signal });
  }
  function disarm() {
    unlock?.abort();
    unlock = null;
  }
  function source() {
    audio.src = "assets/audio/" + playlist[index].file;
  }
  async function play() {
    disarm();
    const id = ++attempt;
    userPaused = false;
    if (!audio.volume) audio.volume = .38;
    audio.muted = false;
    audio.preload = "auto";
    if (!audio.src || audio.error) source();
    try {
      await audio.play();
    } catch (error) {
      if (id !== attempt || userPaused || error.name === "AbortError") return;
      if (error.name === "NotAllowedError") {
        audio.preload = "metadata";
        update("ready");
        arm();
      } else update("error");
    }
  }
  function pause() {
    disarm();
    attempt++;
    userPaused = true;
    audio.pause();
    update("paused");
    save();
  }
  function toggle() {
    if (audio.paused || audio.error) play();
    else pause();
  }
  function select(next, autoplay = true) {
    const id = (next + playlist.length) % playlist.length;
    if (index !== id) {
      attempt++;
      index = id;
      pending = 0;
      source();
      update("paused");
    }
    if (autoplay) play();
    else pause();
  }

  button.onclick = toggle;
  audio.addEventListener("loadedmetadata", () => {
    if (pending !== null && Number.isFinite(audio.duration)) {
      if (pending > 0) audio.currentTime = Math.max(0, Math.min(pending, audio.duration - .01));
      pending = null;
    }
    save();
  });
  audio.addEventListener("playing", () => {
    if (audio.paused) return;
    disarm();
    userPaused = false;
    update("playing");
    save();
  });
  audio.addEventListener("pause", () => {
    if (audio.paused && !audio.ended && !leaving && !unlock && !audio.error) {
      if (!document.hidden) userPaused = true;
      update("paused");
      save();
    }
  });
  audio.addEventListener("volumechange", () => {
    if (audio.muted || !audio.volume) pause();
    else save();
  });
  audio.addEventListener("ended", () => { if (!userPaused) select(index + 1); });
  audio.addEventListener("error", () => {
    if (audio.error) { disarm(); update("error"); }
  });
  audio.addEventListener("timeupdate", () => {
    if (!audio.paused && Date.now() - lastSave >= 1000) save();
  });
  audio.addEventListener("seeked", save);
  document.addEventListener("visibilitychange", save);
  window.addEventListener("pagehide", () => { save(); leaving = true; });
  window.addEventListener("pageshow", () => { leaving = false; });

  update("paused");
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (audio.src) return;
    if (!userPaused) play();
    else { audio.preload = "metadata"; source(); }
  }));

  return {
    toggle, select,
    getSnapshot: () => snapshot,
    subscribe(notify) {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
  };
}
