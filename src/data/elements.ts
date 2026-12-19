import type { ElementId, IdentityDim } from '../core/types';

export interface ElementDef {
  id: ElementId;
  name: string;
  themes: string;
  color: string;        // UI colour
  glow: number;         // three.js emissive colour
  glyph: string;        // compact UI glyph
  identity: IdentityDim; // Identity Matrix dimension this element trains
  advancedAffinity?: string; // how legacy Spirit / Divine concepts are expressed
  inSlice: boolean;     // playable (all eight since Phase 2)
}

// All eight core elements are playable. Warmth, Calm and Spark are in the starter deck; the
// other five are found in the Dream (see data/packs).
export const ELEMENTS: Record<ElementId, ElementDef> = {
  ember:    { id: 'ember',    name: 'Warmth',   themes: 'hot drinks, sunshine, a hug, cooking', color: '#ff6a3d', glow: 0xff5a1f, glyph: '☕', identity: 'instinct', inSlice: true },
  frost:    { id: 'frost',    name: 'Calm',     themes: 'deep breaths, cold water, ice packs, quiet patience', color: '#7fd8ff', glow: 0x6fd0ff, glyph: '🧊', identity: 'will', inSlice: true },
  volt:     { id: 'volt',     name: 'Spark',    themes: 'alarm clocks, coffee, music, a sudden shout', color: '#ffe14a', glow: 0xffe030, glyph: '⚡', identity: 'technology', inSlice: true },
  void:     { id: 'void',     name: 'Quiet',    themes: 'naps, silence, switching off, letting go', color: '#9b6bff', glow: 0x8a4dff, glyph: '🌙', identity: 'will', inSlice: true },
  verdance: { id: 'verdance', name: 'Growth',   themes: 'plants, gardens, learning, healing', color: '#5fe08a', glow: 0x4bdc78, glyph: '🌱', identity: 'instinct', advancedAffinity: 'Gardening: memories that keep growing', inSlice: true },
  radiance: { id: 'radiance', name: 'Joy',      themes: 'laughter, honesty, a bright idea, the truth', color: '#fff3c2', glow: 0xfff0b0, glyph: '☀️', identity: 'will', advancedAffinity: 'Honesty: saying the kind, true thing', inSlice: true },
  blood:    { id: 'blood',    name: 'Kindness', themes: 'helping, sharing, giving something up for someone', color: '#ff3f6c', glow: 0xe0244f, glyph: '❤️', identity: 'bond', inSlice: true },
  aether:   { id: 'aether',   name: 'Patience', themes: 'waiting, counting to ten, "not yet"', color: '#c9a7ff', glow: 0xb48cff, glyph: '⏳', identity: 'memory', advancedAffinity: 'Remembering: the very first memory anyone kept', inSlice: true },
};

export const element = (id: ElementId) => ELEMENTS[id];
