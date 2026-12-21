import { describe, it, expect } from 'vitest';
import { PACKS } from '../src/data/packs';
import { ZONES, SCENES, ENCOUNTERS, SPEAKERS, COMBAT_BUFFS, MAIN_QUEST, QUESTS } from '../src/data/world';
import { ENEMIES } from '../src/data/enemies';
import { EVIDENCE } from '../src/data/evidence';
import { CARDS, COMBOS } from '../src/data/cards';
import { ITEM_TEMPLATES, MATERIALS } from '../src/data/items';
import { CHARACTERS } from '../src/data/characters';
import { ELEMENTS } from '../src/data/elements';
import { MOCHI_ABILITIES, MOCHI_IDLE } from '../src/data/mochi';
import { IDENTITY_DIMS, ARCHETYPES, UNFORMED_ARCHETYPE } from '../src/data/identity';
import { DEDUCTIONS, GAMBITS } from '../src/data/minigames';
import { PUZZLES } from '../src/data/puzzles';
import { ENDINGS, EPILOGUES, STORY_QUESTS } from '../src/data/story';

// Everyday re-theme (docs/STYLE_GUIDE.md): no cyberpunk jargon in anything the player reads.
// IDs are exempt: only player-visible fields are scanned.
const BANNED: RegExp[] = [
  /\bneon\b/i, /\bneural\b/i, /\bcyber/i, /\bsynap/i, /\bmegacity\b/i, /\bholo(gram|graphic)/i, /\bdrones?\b/i,
  /\bfirmware\b/i, /\bprotocol\b/i, /\blattice\b/i, /\bmainframe\b/i, /\bservers?\b/i, /\balgorithm/i,
  /\bupload/i, /\bdownload/i, /\bglitch/i, /\bandroid\b/i, /\baugment/i, /\bnanite/i, /\bcircuit/i, /\bcorporate\b/i,
  /Kasumi-9/, /Aether Dynamics/, /\bResonance\b/, /\b[Tt]he Veil\b/, /\bVeil (side|face|form|realm|world)/,
  /Echo Archive/i, /Origin Fracture/i, /Reality Weaving/i, /\bVolt\b/, /\bVerdance\b/, /\bRadiance\b/,
  // v3: grown-up tone (docs/STYLE_GUIDE.md). Childish names and the v2 cosy mechanic labels.
  /\bcocoa\b/i, /marshmallow/i, /\bgeese\b|\bgoose\b/i, /snowman/i, /\bpuddles?\b/i, /\bnaps?\b/i, /\bhugs?\b/i, /\bdais(y|ies)\b/i,
  /\bgrandpa\b/i, /\bgrandma\b/i, /espresso/i, /\blunch\b/i, /sidewalk/i, /count to ten/i, /daydream/i, /fix-it/i,
  /sniff hunt/i, /quick fix/i, /talk it out/i, /put it together/i, /line it up/i, /follow the trail/i, /weak spot/i,
  /the real problem/i, /make peace/i, /growing keepsake/i, /seven gifts/i,
];

const TEXT_KEYS = new Set([
  'name', 'title', 'subtitle', 'text', 'label', 'description', 'telegraph', 'memory', 'origin', 'personality', 'role',
  'bio', 'silhouette', 'boundaries', 'visualClue', 'anomalyText', 'resultText', 'actionName', 'enterText', 'pitch',
  'question', 'clues', 'insight', 'kasumiView', 'veilView', 'sources', 'narrativeClues', 'visualClues',
  'discoveryConditions', 'line', 'choice', 'summary', 'epilogueIntro', 'friend', 'close', 'romance', 'reborn',
  'humanIdentity', 'realm', 'themes', 'trainedBy', 'lines', 'choices', 'steps', 'passive', 'ability', 'combo', 'bond',
  'faces', 'kasumi', 'veil', 'realities', 'intents', 'weaknesses', 'origin', 'enablesResolution', 'combatObservations',
  'mochiClue', 'phases', 'needs', 'combat',
]);

const SKIP = new Set(['id', 'speaker', 'when', 'requires', 'available', 'done', 'model', 'element', 'tags', 'reactsToTags',
  'theme', 'travel', 'zone', 'scene', 'icon', 'sfx', 'mood', 'music', 'palette', 'vsTag', 'flag', 'opens', 'lanternRoom', 'kind', 'type']);

/** Collect player-visible strings: only values reached through text-bearing keys; mechanic keys are skipped. */
function collect(v: unknown, path: string, out: { path: string; text: string }[], visible: boolean): void {
  if (typeof v === 'string') { if (visible) out.push({ path, text: v }); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => collect(x, `${path}[${i}]`, out, visible)); return; }
  if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      if (SKIP.has(k)) continue;
      collect(x, `${path}.${k}`, out, visible || TEXT_KEYS.has(k));
    }
  }
}

function offenders(obj: unknown, root: string, visible = false): string[] {
  const out: { path: string; text: string }[] = [];
  collect(obj, root, out, visible);
  return out.filter((s) => BANNED.some((b) => b.test(s.text))).map((s) => `${s.path}: ${s.text}`);
}

/** Entries contributed by packs are checked under the pack; the rest is "core". */
function core<T extends Record<string, unknown>>(reg: T, packKey: string): Record<string, unknown> {
  const fromPacks = new Set(PACKS.flatMap((p) => Object.keys((p as any)[packKey] ?? {})));
  return Object.fromEntries(Object.entries(reg).filter(([k]) => !fromPacks.has(k)));
}

describe('Plain words — no cyberpunk jargon in player-visible text', () => {
  for (const p of PACKS) {
    it(`pack ${p.id}`, () => {
      const bad: string[] = [];
      for (const [k, v] of Object.entries(p)) if (k !== 'id') bad.push(...offenders(v, `${p.id}.${k}`, false));
      expect(bad, bad.join('\n')).toEqual([]);
    });
  }

  it('core content', () => {
    const bad = [
      ...offenders(core(ZONES, 'zones'), 'zones', false),
      ...offenders(core(SCENES, 'scenes'), 'scenes', false),
      ...offenders(core(ENEMIES, 'enemies'), 'enemies', false),
      ...offenders(core(EVIDENCE, 'evidence'), 'evidence', false),
      ...offenders(core(CARDS, 'cards'), 'cards', false),
      ...offenders(core(ITEM_TEMPLATES, 'items'), 'items', false),
      ...offenders(core(MATERIALS, 'materials'), 'materials', false),
      ...offenders(core(CHARACTERS, 'characters'), 'characters', false),
      ...offenders(core(SPEAKERS, 'speakers'), 'speakers', false),
      ...offenders(core(COMBAT_BUFFS, 'buffs'), 'buffs', false),
      ...offenders(core(DEDUCTIONS, 'deductions'), 'deductions', false),
      ...offenders(core(GAMBITS, 'gambits'), 'gambits', false),
      ...offenders(core(PUZZLES, 'puzzles'), 'puzzles', false),
      ...offenders(Object.fromEntries(Object.entries(ENCOUNTERS).filter(([, e]) => !!e.minigame).map(([k, e]) => [k, { pitch: e.minigame!.pitch }])), 'encounters', false),
      ...offenders(COMBOS.filter((c) => !PACKS.some((p) => p.combos?.includes(c))), 'combos', false),
      ...offenders(MAIN_QUEST, 'main_quest', false),
      ...offenders(QUESTS.filter((q) => STORY_QUESTS.includes(q)), 'story_quests', false),
      ...offenders(Object.values(ELEMENTS).map((e: any) => e.name), 'elements', true),
      ...offenders(MOCHI_ABILITIES, 'mochi', false),
      ...offenders(MOCHI_IDLE, 'mochi_idle', true),
      ...offenders({ dims: IDENTITY_DIMS, types: ARCHETYPES, unformed: UNFORMED_ARCHETYPE }, 'identity', false),
      ...offenders(ENDINGS, 'endings', false),
      ...offenders(EPILOGUES, 'epilogues', false),
    ];
    expect(bad, bad.join('\n')).toEqual([]);
  });
});
