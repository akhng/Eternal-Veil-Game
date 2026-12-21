// Tarot-style emblem set (playtest v3: "less text, more pictures or symbols").
// Every symbol is a small vector drawing on a 64×64 grid, stroked in the current text colour,
// so one set serves map stops, cards, effects, statuses, intents and the HUD, in any colour.
// No emoji: emoji render differently on every phone and read as childish.

const S = (d: string) => `<path d="${d}"/>`;
const F = (d: string) => `<path class="f" d="${d}"/>`;
const C = (cx: number, cy: number, r: number, fill = false) => `<circle${fill ? ' class="f"' : ''} cx="${cx}" cy="${cy}" r="${r}"/>`;

export const EMBLEMS = {
  // ---- elements
  flame: F('M32 6c3 10 14 15 14 30a14 14 0 0 1-28 0c0-8 4-12 7-16 1 5 3 7 6 8-2-9 0-16 1-22z') + S('M32 52a6 6 0 0 1-6-6c0-4 3-6 6-10 3 4 6 6 6 10a6 6 0 0 1-6 6z'),
  frost: S('M32 6v52M9.5 19l45 26M9.5 45l45-26M26 10l6 6 6-6M26 54l6-6 6 6M10 27l8-2-2-8M54 37l-8 2 2 8M10 37l8 2-2 8M54 27l-8-2 2-8'),
  storm: F('M37 4L14 36h15l-5 24 26-34H35z'),
  wild: S('M32 58V30M32 40c-12 0-20-8-22-22 12 0 20 6 22 18M32 32c2-14 10-22 24-24-2 16-10 24-24 24'),
  shadow: F('M40 8a24 24 0 1 0 16 40A20 20 0 0 1 40 8z') + C(50, 16, 2, true) + C(56, 26, 1.5, true),
  light: C(32, 32, 10, true) + S('M32 6v8M32 50v8M6 32h8M50 32h8M13.6 13.6l5.7 5.7M44.7 44.7l5.7 5.7M13.6 50.4l5.7-5.7M44.7 19.3l5.7-5.7'),
  blood: F('M32 6C24 20 16 30 16 40a16 16 0 0 0 32 0C48 30 40 20 32 6z') + S('M26 42a6 6 0 0 0 6 6'),
  time: S('M16 6h32M16 58h32M20 6c0 14 12 18 12 26S20 44 20 58M44 6c0 14-12 18-12 26s12 12 12 26') + F('M24 54c2-6 6-9 8-10 2 1 6 4 8 10z'),
  // ---- effects and stats
  sword: F('M57 7l-3 13-27 27-10-10 27-27z') + S('M13 35l16 16M20 44l-9 9') + C(9, 55, 3.2, true),
  swords: S('M10 6l30 30M54 6L24 36M8 4l6 0 0 6M56 4l-6 0 0 6M34 42l10-10M30 42L20 32M40 46l8 8M24 46l-8 8M44 38l6 6M20 38l-6 6'),
  shield: S('M32 6l22 8v14c0 16-10 26-22 30C20 54 10 44 10 28V14z') + F('M32 14l14 5v9c0 11-6 18-14 21z'),
  heart: F('M32 56S8 42 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 18-24 32-24 32z'),
  energy: F('M32 6l16 26-16 26-16-26z') + S('M32 6v52M16 32h32'),
  draw: S('M14 14h22v34H14zM24 8h22v34') + F('M18 20h14v4H18z'),
  hammer: S('M30 30L8 52l4 4 22-22M24 14l14-8 20 20-8 14z') + F('M38 6l20 20-8 14-20-20z'),
  stop: S('M22 34V14a4 4 0 0 1 8 0v16M30 30V10a4 4 0 0 1 8 0v20M38 30V14a4 4 0 0 1 8 0v22c0 12-8 20-18 20-8 0-12-4-16-10l-6-10a4 4 0 0 1 7-4l5 6V22a4 4 0 0 1 4-4'),
  seal: S('M18 28h28v28H18zM24 28v-8a8 8 0 0 1 16 0v8') + F('M30 38h4v10h-4z'),
  eye: S('M4 32s10-18 28-18 28 18 28 18-10 18-28 18S4 32 4 32z') + C(32, 32, 8, true),
  hp_loss: F('M32 6C24 20 16 30 16 40a16 16 0 0 0 32 0C48 30 40 20 32 6z') + S('M24 40h16'),
  // ---- statuses
  target: C(32, 32, 24) + C(32, 32, 14) + C(32, 32, 4, true),
  spiral: S('M32 32a4 4 0 0 1 8 0 8 8 0 0 1-16 0 12 12 0 0 1 24 0 16 16 0 0 1-32 0 20 20 0 0 1 40 0'),
  broken: S('M10 32h18l-4-8 8 16 4-8h18') + C(32, 32, 26),
  sprout: S('M32 58V34M32 42c-10 0-16-6-18-16 10 0 16 4 18 12M32 36c2-10 8-16 18-18-2 12-8 18-18 18') + F('M20 58h24v-4H20z'),
  // ---- map stops and places
  door: S('M14 58V20a18 18 0 0 1 36 0v38M8 58h48') + F('M22 58V24a10 10 0 0 1 20 0v34z') + C(38, 42, 2),
  arch_back: S('M50 32H14M26 20L14 32l12 12'),
  flag: S('M14 58V6') + F('M14 8h34l-8 10 8 10H14z'),
  crown: F('M8 46L4 16l16 14 12-20 12 20 16-14-4 30z') + S('M8 54h48'),
  mask: S('M8 14c8 4 16 4 24 0 8 4 16 4 24 0 0 22-10 40-24 40S8 36 8 14z') + F('M18 28c2-3 8-3 10 0-2 3-8 3-10 0zM36 28c2-3 8-3 10 0-2 3-8 3-10 0z') + S('M24 42c5 4 11 4 16 0'),
  paw: F('M32 34c8 0 16 8 16 16 0 6-6 8-16 8s-16-2-16-8c0-8 8-16 16-16z') + C(14, 28, 6, true) + C(50, 28, 6, true) + C(24, 14, 6, true) + C(40, 14, 6, true),
  keyhole: C(32, 26, 12) + F('M28 30l-4 26h16l-4-26z') + C(32, 24, 6, true),
  star: F('M32 4l7 20h21L43 36l7 22-18-13-18 13 7-22L4 24h21z'),
  scroll: S('M16 10h32v44H16zM16 10a6 6 0 0 0 0 12h4M48 54a6 6 0 0 0 0-12h-4M24 22h16M24 30h16M24 38h10'),
  book: S('M32 14c-6-4-14-6-24-6v42c10 0 18 2 24 6 6-4 14-6 24-6V8c-10 0-18 2-24 6zM32 14v42'),
  gear: C(32, 32, 9) + S('M32 6v8M32 50v8M6 32h8M50 32h8M13.6 13.6l5.7 5.7M44.7 44.7l5.7 5.7M13.6 50.4l5.7-5.7M44.7 19.3l5.7-5.7') + C(32, 32, 18),
  moon: F('M40 8a24 24 0 1 0 16 40A20 20 0 0 1 40 8z'),
  sun: C(32, 32, 11, true) + S('M32 4v10M32 50v10M4 32h10M50 32h10M12 12l7 7M45 45l7 7M12 52l7-7M45 19l7-7'),
  check: S('M10 34l14 14 30-30'),
  lock: S('M16 28h32v28H16zM22 28v-8a10 10 0 0 1 20 0v8') + C(32, 42, 4, true),
  anvil: F('M6 18h40c0 8 6 12 12 12v4H40l-4 10h8v8H20v-8h8l-4-10H14C8 34 6 26 6 18z'),
  ring: C(32, 38, 16) + F('M24 10h16l-4 10h-8z'),
  coat: S('M22 8l10 8 10-8 14 8-6 14-6-2v30H20V28l-6 2-6-14z'),
  question: S('M22 22a10 10 0 1 1 14 9c-3 2-4 4-4 8') + C(32, 50, 3, true),
  fist: F('M14 26a6 6 0 0 1 12 0v-6a6 6 0 0 1 12 0v4a6 6 0 0 1 12 0v12c0 12-8 20-18 20S14 48 14 38z') + S('M26 26v8M38 24v10'),
  bolt_charge: S('M32 32a20 20 0 1 0 20 20') + F('M36 8L20 32h10l-4 20 18-26H34z'),
  people: C(22, 18, 7, true) + C(44, 20, 6, true) + S('M8 54c0-12 6-20 14-20s14 8 14 20M34 54c2-10 5-16 10-16s10 6 12 16'),
  compass: C(32, 32, 26) + F('M32 10l6 22-6 22-6-22z') + C(32, 32, 3),
  cup: S('M12 20h32v14a16 16 0 0 1-32 0zM44 24h4a6 6 0 0 1 0 12h-6M22 6c-2 4 2 6 0 10M30 6c-2 4 2 6 0 10'),
  bag: S('M14 22h36l-4 34H18zM24 22v-6a8 8 0 0 1 16 0v6'),
} as const;

export type EmblemId = keyof typeof EMBLEMS;

/** An inline SVG emblem element. */
export function emblem(id: EmblemId, cls = ''): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', `emb emb-${id}${cls ? ' ' + cls : ''}`);
  svg.innerHTML = EMBLEMS[id];
  return svg;
}

// ---- lookups used across the UI
export const ELEMENT_EMBLEM: Record<string, EmblemId> = {
  ember: 'flame', frost: 'frost', volt: 'storm', verdance: 'wild', void: 'shadow', radiance: 'light', blood: 'blood', aether: 'time',
};
export const STATUS_EMBLEM: Record<string, EmblemId> = {
  burn: 'flame', chill: 'frost', exposed: 'target', staggered: 'spiral', disrupted: 'broken', preserved: 'seal', regrowth: 'sprout',
};
export const POI_EMBLEM: Record<string, EmblemId> = {
  evidence: 'eye', encounter: 'swords', portal: 'door', npc: 'mask', discovery: 'paw', boss: 'crown', puzzle: 'keyhole',
};
export const SLOT_EMBLEM: Record<string, EmblemId> = {
  weapon: 'sword', armour: 'coat', neuralCore: 'gear', memoryRelic: 'star', resonanceRing: 'ring', companionBond: 'people',
};

/** Roman numerals for tarot card corners. */
export function roman(n: number): string {
  const t: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of t) while (n >= v) { out += s; n -= v; }
  return out || '0';
}
