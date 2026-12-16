// Audio synth: every sound is WebAudio-synthesised — market bells, find chimes, mistake thuds,
// hint shimmer, crowd murmur bed and a pentatonic plucked-string loop. No audio files.
export class MarketAudio {
  constructor() { this.ctx = null; this.muted = false; this.musicTimer = null; this.step = 0; }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }
  tone(freq, dur = 0.18, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.master); osc.start(t); osc.stop(t + dur + 0.05);
  }
  noise(dur = 0.12, gain = 0.08, freq = 900) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime, len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = gain;
    src.connect(f); f.connect(g); g.connect(this.master); src.start(t);
  }
  found(combo = 1) { const base = 660 * Math.pow(1.059, Math.min(combo, 12)); this.tone(base, 0.22, 'sine', 0.18); this.tone(base * 1.5, 0.3, 'triangle', 0.12, null, 0.06); this.noise(0.06, 0.03, 3200); }
  mistake() { this.tone(160, 0.25, 'square', 0.07, 90); this.noise(0.15, 0.06, 300); }
  hint() { [880, 1174, 1568].forEach((f, i) => this.tone(f, 0.35, 'sine', 0.08, null, i * 0.09)); }
  click() { this.tone(520, 0.07, 'triangle', 0.08); }
  bell() { this.tone(1244, 0.9, 'sine', 0.1); this.tone(1866, 0.6, 'sine', 0.05); }
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.45, 'triangle', 0.14, null, i * 0.11)); this.bell(); }
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.12, null, i * 0.16)); }
  startMusic() {
    if (this.musicTimer || this.muted) return;
    const scale = [262, 294, 330, 392, 440, 523, 587, 659];
    const pattern = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const f = scale[pattern[this.step % pattern.length]];
      this.tone(f, 0.5, 'triangle', 0.045);
      if (this.step % 8 === 0) this.tone(131, 1.2, 'sine', 0.05);
      this.step++;
    }, 340);
  }
  stopMusic() { if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; } }
}
