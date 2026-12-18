// Generative music: a small, deterministic composer. Each mood has a key, a scale, a chord
// progression and a tempo; every bar is derived from (mood, bar index), so the music never
// loops audibly but is fully reproducible (and testable without an AudioContext).

export type Mood = 'kasumi' | 'veil' | 'combat' | 'lantern';

export interface NoteEvent { beat: number; freq: number; dur: number; voice: 'bass' | 'pad' | 'lead' }

interface MoodDef { root: number; scale: number[]; progression: number[]; bpm: number; density: number }

export const MOODS: Record<Mood, MoodDef> = {
  // A minor pentatonic over a city pulse.
  kasumi: { root: 220, scale: [0, 3, 5, 7, 10], progression: [0, 5, 3, 4], bpm: 84, density: 0.45 },
  // G dorian, slow and wide.
  veil: { root: 196, scale: [0, 2, 3, 5, 7, 9, 10], progression: [0, 3, 4, 0], bpm: 62, density: 0.3 },
  // D phrygian, driving.
  combat: { root: 146.83, scale: [0, 1, 3, 5, 7, 8, 10], progression: [0, 1, 0, 6], bpm: 118, density: 0.7 },
  // F major pentatonic, warm.
  lantern: { root: 174.61, scale: [0, 2, 4, 7, 9], progression: [0, 3, 4, 2], bpm: 72, density: 0.35 },
};

const semis = (root: number, n: number) => root * Math.pow(2, n / 12);

/** A tiny integer hash so bars are pseudo-random but deterministic. */
function hash(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Four beats of music for one bar. */
export function composeBar(mood: Mood, bar: number): NoteEvent[] {
  const m = MOODS[mood];
  const degree = m.progression[bar % m.progression.length];
  const pick = (i: number) => m.scale[((i % m.scale.length) + m.scale.length) % m.scale.length] + 12 * Math.floor(i / m.scale.length);
  const chordRoot = pick(degree);
  const out: NoteEvent[] = [
    { beat: 0, freq: semis(m.root / 2, chordRoot), dur: 3.5, voice: 'bass' },
    { beat: 0, freq: semis(m.root, pick(degree)), dur: 4, voice: 'pad' },
    { beat: 0, freq: semis(m.root, pick(degree + 2)), dur: 4, voice: 'pad' },
  ];
  if (mood === 'combat') out.push({ beat: 2, freq: semis(m.root / 2, chordRoot), dur: 1.5, voice: 'bass' });
  for (let step = 0; step < 8; step++) {
    if (hash(bar, step) > m.density) continue;
    const idx = degree + Math.floor(hash(bar * 7 + 3, step) * 5);
    out.push({ beat: step / 2, freq: semis(m.root * 2, pick(idx)), dur: 0.45, voice: 'lead' });
  }
  return out;
}
