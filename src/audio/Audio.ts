// Procedural WebAudio: an ambient bed per world, generative music (music.ts) and short SFX.
// No audio files are shipped; authored music can replace the composer through this API.
import { composeBar, MOODS, type Mood } from './music';
type World = 'kasumi' | 'veil';

export class Audio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bed: { stop(): void } | null = null;
  private world: World | null = null;
  enabled = true;
  musicOn = true;
  private mood: Mood | null = null;
  private musicBus: GainNode | null = null;
  private musicTimer: number | null = null;
  private nextBarTime = 0;
  private bar = 0;

  /** Must be called from a user gesture (mobile autoplay rules). */
  unlock() {
    if (this.ctx || !this.enabled) return;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = this.musicOn ? 0.55 : 0;
    this.musicBus.connect(this.master);
    if (this.world) { const w = this.world; this.world = null; this.ambient(w); }
    if (this.mood) { const m = this.mood; this.mood = null; this.setMood(m); }
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (this.master) this.master.gain.value = on ? 0.5 : 0;
    if (on) this.unlock();
  }

  setMusic(on: boolean) {
    this.musicOn = on;
    if (this.musicBus && this.ctx) this.musicBus.gain.linearRampToValueAtTime(on ? 0.55 : 0, this.ctx.currentTime + 0.5);
  }

  /** Switch the generative score (explore per world, the Lantern, combat). */
  setMood(mood: Mood) {
    if (this.mood === mood) return;
    this.mood = mood;
    if (!this.ctx) return;
    this.bar = 0;
    this.nextBarTime = this.ctx.currentTime + 0.3;
    if (this.musicTimer === null) this.musicTimer = window.setInterval(() => this.schedule(), 250);
  }

  /** Look-ahead scheduler: queues whole bars a little before they are due. */
  private schedule() {
    if (!this.ctx || !this.musicBus || !this.mood) return;
    const ctx = this.ctx;
    const def = MOODS[this.mood];
    const beat = 60 / def.bpm;
    while (this.nextBarTime < ctx.currentTime + 1.2) {
      if (this.musicOn && this.enabled) {
        for (const n of composeBar(this.mood, this.bar)) this.voice(n.voice, n.freq, this.nextBarTime + n.beat * beat, n.dur * beat);
      }
      this.nextBarTime += 4 * beat;
      this.bar++;
    }
  }

  private voice(kind: 'bass' | 'pad' | 'lead', freq: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = kind === 'bass' ? 'triangle' : kind === 'pad' ? 'sine' : 'square';
    o.frequency.value = freq;
    const g = ctx.createGain();
    const peak = kind === 'bass' ? 0.16 : kind === 'pad' ? 0.06 : 0.035;
    const attack = kind === 'pad' ? Math.min(0.8, dur / 3) : 0.01;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = kind === 'lead' ? 2200 : 1200;
    o.connect(f).connect(g).connect(this.musicBus!);
    o.start(t);
    o.stop(t + dur + 0.05);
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

  sfx(kind: 'tap' | 'card' | 'combo' | 'hit' | 'crit' | 'block' | 'turn' | 'hurt' | 'switch' | 'loot' | 'legendary' | 'bark' | 'discovery' | 'victory' | 'defeat', el?: string) {
    const base: Record<string, number> = { ember: 330, frost: 660, volt: 880 };
    switch (kind) {
      case 'tap': this.tone(1200, 0.05, 'sine', 0.08); break;
      case 'card': this.tone(base[el ?? ''] ?? 440, 0.18, 'triangle', 0.2, 0, 1.5); break;
      case 'combo': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.35, 'sawtooth', 0.12, i * 0.05)); break;
      case 'hit': this.tone(160, 0.14, 'square', 0.22, 0, 0.45); this.tone(900, 0.05, 'triangle', 0.1, 0, 0.5); break;
      case 'crit': this.tone(110, 0.3, 'square', 0.28, 0, 0.35); this.tone(1400, 0.08, 'triangle', 0.16, 0, 0.4); [660, 990].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.12, 0.06 + i * 0.06)); break;
      case 'block': this.tone(700, 0.12, 'triangle', 0.18, 0, 0.8); this.tone(1050, 0.1, 'sine', 0.1, 0.03); break;
      case 'turn': [587, 880].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.1, i * 0.08)); break;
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
