import type {
  DiscoveryState, EquipSlot, IdentityDim, ItemInstance, Reality, RelDims, RelStage, WorldId, LootDrop,
} from './types';
import type { CombatState } from '../systems/combat/CombatEngine';
import { STARTER_DECK } from '../data/cards';

export const SAVE_VERSION = 4;

export interface CardInstance {
  uid: string;
  cardId: string;
  uses: Record<Reality, number>;
  history: string[];           // evolution history
}

export interface EnemyKnowledge {
  surface: DiscoveryState;
  behaviour: DiscoveryState;
  primary: DiscoveryState;
  origin: DiscoveryState;
  encounters: number;
  defeats: number;
  resolutions: number;
  anomalies: number;
  hypotheses: string[];         // element ids the player has marked as suspected
}

export interface RelationshipState extends RelDims {
  stage: RelStage;
  memories: string[];
  romance: boolean;             // only ever set by optional, character-driven story beats
}

export type ForgeMode = 'adaptive' | 'discovery' | 'collector';

export interface PendingLoot {
  source: string;
  outcome: 'victory' | 'resolved';
  drops: LootDrop[];
  decided: Record<number, 'adventure' | 'forge' | 'preserve-adventure' | 'preserve-forge'>;
  xp: number;
  evolutions: { from: string; to: string }[];
  scene?: string;
}

export interface GameState {
  version: number;
  createdAt: number;
  updatedAt: number;
  seed: number;
  player: {
    name: string;
    level: number;
    xp: number;
    maxHpBase: number;
    identity: Record<IdentityDim, number>;
  };
  location: { world: WorldId; zone: string; x: number; z: number };
  flags: Record<string, boolean | number | string>;
  deck: CardInstance[];
  codex: { combos: string[]; cardsSeen: string[] };
  archive: {
    evidence: Record<string, { at: number }>;
    enemies: Record<string, EnemyKnowledge>;
  };
  inventory: { items: ItemInstance[]; materials: Record<string, number> };
  equipment: Record<EquipSlot, string | null>;
  forge: { mode: ForgeMode; log: string[]; crafted: string[] };
  relationships: Record<string, RelationshipState>;
  companions: { recruited: string[]; active: string | null };
  companionXp: Record<string, number>;
  aspects: string[];                     // primordial aspects recovered (story)
  quests: Record<string, string[]>;      // personal quest id -> completed step ids
  lantern: { visits: number; seen: string[] }; // the Lantern sanctuary: banter already heard
  mochi: { treats: number; assists: number; discoveries: string[] };
  minigamesDone: Record<string, boolean>;
  combat: CombatState | null;
  pendingLoot: PendingLoot | null;
  stats: { battles: number; victories: number; defeats: number; combos: number; realitySwitches: number };
  settings: { quality: 'auto' | 'low' | 'medium' | 'high'; audio: boolean; reducedMotion: boolean; textSpeed: number; textScale: number; highContrast: boolean; music: boolean; colourAssist: boolean };
}

export function newGame(seed = Date.now() >>> 0): GameState {
  let n = 0;
  const deck: CardInstance[] = STARTER_DECK.map((cardId) => ({
    uid: `c${++n}`, cardId, uses: { kasumi: 0, veil: 0 }, history: [],
  }));
  const knuckles: ItemInstance = { uid: 'i_start_1', templateId: 'street_knuckles', rarity: 'common', level: 1, stats: { power: { ember: 1 } }, preserved: false, archived: false, unique: false, acquiredFrom: 'start' };
  const jacket: ItemInstance = { uid: 'i_start_2', templateId: 'thrift_jacket', rarity: 'common', level: 1, stats: { maxHp: 4 }, preserved: false, archived: false, unique: false, acquiredFrom: 'start' };
  const now = Date.now();
  return {
    version: SAVE_VERSION,
    createdAt: now,
    updatedAt: now,
    seed,
    player: { name: 'Ren', level: 1, xp: 0, maxHpBase: 56, identity: { technology: 0, arcana: 0, instinct: 0, memory: 0, bond: 0, will: 0 } },
    location: { world: 'kasumi', zone: 'lantern_row', x: -11, z: 1 },
    flags: {},
    deck,
    codex: { combos: [], cardsSeen: [...new Set(STARTER_DECK)] },
    archive: { evidence: {}, enemies: {} },
    inventory: { items: [knuckles, jacket], materials: {} },
    equipment: { weapon: knuckles.uid, armour: jacket.uid, neuralCore: null, memoryRelic: null, resonanceRing: null, companionBond: null },
    forge: { mode: 'adaptive', log: [], crafted: [] },
    relationships: {},
    companions: { recruited: ['mochi'], active: null },
    companionXp: {},
    aspects: [],
    quests: {},
    lantern: { visits: 0, seen: [] },
    mochi: { treats: 0, assists: 0, discoveries: [] },
    minigamesDone: {},
    combat: null,
    pendingLoot: null,
    stats: { battles: 0, victories: 0, defeats: 0, combos: 0, realitySwitches: 0 },
    settings: { quality: 'auto', audio: true, reducedMotion: false, textSpeed: 1, textScale: 1, highContrast: false, music: true, colourAssist: false },
  };
}

export function blankKnowledge(): EnemyKnowledge {
  return { surface: 'unknown', behaviour: 'unknown', primary: 'unknown', origin: 'unknown', encounters: 0, defeats: 0, resolutions: 0, anomalies: 0, hypotheses: [] };
}

export function knowledge(state: GameState, enemyId: string): EnemyKnowledge {
  return (state.archive.enemies[enemyId] ??= blankKnowledge());
}

export function hasEvidence(state: GameState, id: string): boolean {
  return !!state.archive.evidence[id];
}
