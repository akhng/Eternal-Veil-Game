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
  inSlice: boolean;     // playable in the vertical slice
}

// All eight core elements are registered. Three are playable in the vertical slice;
// the others are registered so content can reference them as data without code changes.
export const ELEMENTS: Record<ElementId, ElementDef> = {
  ember:    { id: 'ember',    name: 'Ember',    themes: 'heat, aggression, destruction, combustion', color: '#ff6a3d', glow: 0xff5a1f, glyph: '✹', identity: 'instinct', inSlice: true },
  frost:    { id: 'frost',    name: 'Frost',    themes: 'stillness, preservation, suppression, crystallisation', color: '#7fd8ff', glow: 0x6fd0ff, glyph: '❄', identity: 'will', inSlice: true },
  volt:     { id: 'volt',     name: 'Volt',     themes: 'technology, electricity, acceleration, neural systems', color: '#ffe14a', glow: 0xffe030, glyph: 'ϟ', identity: 'technology', inSlice: true },
  void:     { id: 'void',     name: 'Void',     themes: 'absence, distortion, erasure, disruption', color: '#9b6bff', glow: 0x8a4dff, glyph: '◌', identity: 'will', inSlice: false },
  verdance: { id: 'verdance', name: 'Verdance', themes: 'growth, adaptation, regeneration, life', color: '#5fe08a', glow: 0x4bdc78, glyph: '❦', identity: 'instinct', advancedAffinity: 'Spirit discipline (living memory)', inSlice: false },
  radiance: { id: 'radiance', name: 'Radiance', themes: 'truth, revelation, purification, order', color: '#fff3c2', glow: 0xfff0b0, glyph: '✦', identity: 'will', advancedAffinity: 'Divine discipline (purified order)', inSlice: false },
  blood:    { id: 'blood',    name: 'Blood',    themes: 'sacrifice, vitality, emotion, transformation', color: '#ff3f6c', glow: 0xe0244f, glyph: '♦', identity: 'bond', inSlice: false },
  aether:   { id: 'aether',   name: 'Aether',   themes: 'space, time, memory, dimensional manipulation', color: '#c9a7ff', glow: 0xb48cff, glyph: '✧', identity: 'memory', advancedAffinity: 'Spirit discipline (memory of the First Consciousness)', inSlice: false },
};

export const element = (id: ElementId) => ELEMENTS[id];
