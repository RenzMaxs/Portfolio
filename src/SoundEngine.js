// One short noise burst for the stem, a falling impact and a quieter resonant tail.
export default class SoundEngine {
  enable() {
    try {
      if (!this.context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        const ctx = this.context = new Audio();
        this.noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .013), ctx.sampleRate);
        const samples = this.noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      return this.context.resume();
    } catch (error) {
      return Promise.reject(error);
    }
  }

  play(kind) {
    const ctx = this.context;
    if (ctx?.state !== "running") return;
    const now = ctx.currentTime;
    function strike(source, volume, duration, delay = 0) {
      const now = ctx.currentTime + delay;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + .001);
      gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
      source.connect(gain).connect(ctx.destination);
      source.start(now);
      source.stop(now + duration);
    }
    if (kind === "shutter") {
      for (const delay of [0, .052]) {
        const click = ctx.createBufferSource();
        click.buffer = this.noise;
        click.playbackRate.value = delay ? .72 : 1.2;
        strike(click, delay ? .062 : .09, .018, delay);
      }
      return;
    }
    if (kind === "slash") {
      for (const pitch of [1560, 2330, 3940]) {
        const partial = ctx.createOscillator();
        partial.frequency.setValueAtTime(pitch * .74, now);
        partial.frequency.exponentialRampToValueAtTime(pitch, now + .045);
        strike(partial, .026, .46);
      }
      return;
    }
    const click = ctx.createBufferSource();
    click.buffer = this.noise;
    strike(click, .12, .013);
    const stem = ctx.createOscillator();
    stem.frequency.setValueAtTime(930, now);
    stem.frequency.exponentialRampToValueAtTime(165, now + .032);
    strike(stem, .27, .073);
    const tone = ctx.createOscillator();
    tone.frequency.value = 123.47;
    strike(tone, .105, .23);
  }

  close() {
    this.context?.close();
    this.context = null;
  }
}

// The portrait and native dialogs are interactive before the keypad mounts.
const engine = new SoundEngine();
const key = "renzo_portfolio_sfx:v1";
function readPreference() {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return localStorage.getItem("renzo_portfolio_sfx") === "true";
    const saved = JSON.parse(raw);
    return saved?.version === 1 && saved.enabled === true;
  } catch { return false; }
}
let enabled = readPreference();
export const soundEnabled = () => enabled;
export function setSound(value) {
  enabled = value;
  if (!enabled) engine.close();
  try { localStorage.setItem(key, JSON.stringify({ version: 1, enabled })); } catch {}
  document.dispatchEvent(new Event("portfolio:sound"));
}
export function strike(kind = "key") {
  if (!enabled) return;
  engine.enable().then(() => engine.play(kind)).catch(() => setSound(false));
}
document.addEventListener("portfolio:shing", () => strike("slash"));
window.addEventListener("pagehide", event => { if (!event.persisted) engine.close(); });
