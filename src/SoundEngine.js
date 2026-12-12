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

  play() {
    const ctx = this.context;
    if (ctx?.state !== "running") return;
    const now = ctx.currentTime;
    function strike(source, volume, duration) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + .001);
      gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
      source.connect(gain).connect(ctx.destination);
      source.start(now);
      source.stop(now + duration);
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
  }
}
