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

// All eight core elements are playable. Flame, Frost and Storm are in the starter deck; the
// other five are found in the Dream (see data/packs).
export const ELEMENTS: Record<ElementId, ElementDef> = {
  ember:    { id: 'ember',    name: 'Flame',    themes: 'fire, anger, passion, the hearth that refuses to go out', color: '#ff6a3d', glow: 0xff5a1f, glyph: '🔥', identity: 'instinct', inSlice: true },
  frost:    { id: 'frost',    name: 'Frost',    themes: 'stillness, control, cold resolve, the held breath before a blow', color: '#7fd8ff', glow: 0x6fd0ff, glyph: '❄', identity: 'will', inSlice: true },
  volt:     { id: 'volt',     name: 'Storm',    themes: 'lightning, speed, shock, the thunder that wakes the sleeper', color: '#ffe14a', glow: 0xffe030, glyph: '⚡', identity: 'technology', inSlice: true },
  void:     { id: 'void',     name: 'Shadow',   themes: 'silence, absence, forgetting, the dark between stars', color: '#9b6bff', glow: 0x8a4dff, glyph: '🌙', identity: 'will', inSlice: true },
  verdance: { id: 'verdance', name: 'Wild',     themes: 'growth, healing, roots, the green that breaks stone', color: '#5fe08a', glow: 0x4bdc78, glyph: '🌿', identity: 'instinct', advancedAffinity: 'Rootcraft: memories that take root and keep growing', inSlice: true },
  radiance: { id: 'radiance', name: 'Light',    themes: 'truth, revelation, judgement, the dawn that shows all', color: '#fff3c2', glow: 0xfff0b0, glyph: '☀', identity: 'will', advancedAffinity: 'Revelation: the truth spoken aloud, whatever it costs', inSlice: true },
  blood:    { id: 'blood',    name: 'Blood',    themes: 'sacrifice, vitality, bonds, the price paid for another', color: '#ff3f6c', glow: 0xe0244f, glyph: '🩸', identity: 'bond', inSlice: true },
  aether:   { id: 'aether',   name: 'Time',     themes: 'delay, foresight, memory, the hour that can be folded', color: '#c9a7ff', glow: 0xb48cff, glyph: '⏳', identity: 'memory', advancedAffinity: 'Remembrance: the first memory anyone ever kept', inSlice: true },
};

export const element = (id: ElementId) => ELEMENTS[id];
