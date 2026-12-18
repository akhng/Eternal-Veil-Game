// Procedural WebAudio: an ambient bed per world plus short SFX. No audio files are
// shipped in the slice; Phase 6 replaces the beds with composed music through this API.
type World = 'kasumi' | 'veil';

export class Audio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bed: { stop(): void } | null = null;
  private world: World | null = null;
  enabled = true;

  /** Must be called from a user gesture (mobile autoplay rules). */
  unlock() {
    if (this.ctx || !this.enabled) return;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    if (this.world) { const w = this.world; this.world = null; this.ambient(w); }
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (this.master) this.master.gain.value = on ? 0.5 : 0;
    if (on) this.unlock();
  }

  ambient(world: World) {
    if (this.world === world) return;
    this.world = world;
    if (!this.ctx || !this.master) return;
    this.bed?.stop();
    const ctx = this.ctx;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 2);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = world === 'kasumi' ? 900 : 600;
    filter.connect(out);
    out.connect(this.master);
    const notes = world === 'kasumi' ? [110, 164.8, 220, 329.6] : [98, 146.8, 155.6, 196];
    const oscs = notes.map((f, i) => {
      const o = ctx.createOscillator();
      o.type = world === 'kasumi' ? (i % 2 ? 'sawtooth' : 'triangle') : 'sine';
      o.frequency.value = f;
      o.detune.value = (i - 1.5) * 6;
      const g = ctx.createGain();
      g.gain.value = 0.12;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07 + i * 0.03;
      const lg = ctx.createGain();
      lg.gain.value = 0.08;
      lfo.connect(lg).connect(g.gain);
      o.connect(g).connect(filter);
      o.start(); lfo.start();
      return [o, lfo];
    }).flat();
    this.bed = { stop: () => { out.gain.linearRampToValueAtTime(0, ctx.currentTime + 1); oscs.forEach((o) => o.stop(ctx.currentTime + 1.1)); } };
  }

  private tone(freq: number, dur = 0.15, type: OscillatorType = 'triangle', vol = 0.25, delay = 0, slide = 0) {
    if (!this.ctx || !this.master || !this.enabled) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  sfx(kind: 'tap' | 'card' | 'combo' | 'hit' | 'hurt' | 'switch' | 'loot' | 'legendary' | 'bark' | 'discovery' | 'victory' | 'defeat', el?: string) {
    const base: Record<string, number> = { ember: 330, frost: 660, volt: 880 };
    switch (kind) {
      case 'tap': this.tone(1200, 0.05, 'sine', 0.08); break;
      case 'card': this.tone(base[el ?? ''] ?? 440, 0.18, 'triangle', 0.2, 0, 1.5); break;
      case 'combo': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.35, 'sawtooth', 0.12, i * 0.05)); break;
      case 'hit': this.tone(140, 0.18, 'square', 0.2, 0, 0.5); break;
      case 'hurt': this.tone(90, 0.3, 'sawtooth', 0.25, 0, 0.6); break;
      case 'switch': this.tone(200, 0.6, 'sine', 0.25, 0, 6); this.tone(1600, 0.6, 'sine', 0.1, 0.05, 0.2); break;
      case 'loot': [660, 880, 1320].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.15, i * 0.07)); break;
      case 'legendary': [392, 523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.6, 'triangle', 0.14, i * 0.09)); break;
      case 'bark': this.tone(520, 0.08, 'square', 0.18, 0, 0.7); this.tone(560, 0.1, 'square', 0.18, 0.12, 0.6); break;
      case 'discovery': [880, 1175].forEach((f, i) => this.tone(f, 0.4, 'sine', 0.15, i * 0.12)); break;
      case 'victory': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.15, i * 0.1)); break;
      case 'defeat': [392, 330, 262].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.15, i * 0.2)); break;
    }
  }
}
