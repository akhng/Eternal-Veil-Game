// Shared type definitions for THE ETERNAL VEIL.
// All game content is data-driven: these types describe the data files in /src/data.

export type ElementId =
  | 'ember' | 'frost' | 'void' | 'verdance'
  | 'radiance' | 'blood' | 'volt' | 'aether';

/** Legacy concepts preserved as card disciplines (see docs/CARD_SYSTEM.md). */
export type Discipline = 'spirit' | 'divine' | 'tech' | 'instinct' | 'memory';

export type Reality = 'kasumi' | 'veil';
export type WorldId = Reality;

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'eternal';
export const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'eternal'];

export type IdentityDim = 'technology' | 'arcana' | 'instinct' | 'memory' | 'bond' | 'will';

export type EquipSlot = 'weapon' | 'armour' | 'neuralCore' | 'memoryRelic' | 'resonanceRing' | 'companionBond';
export const EQUIP_SLOTS: EquipSlot[] = ['weapon', 'armour', 'neuralCore', 'memoryRelic', 'resonanceRing', 'companionBond'];

// ---------------------------------------------------------------- Cards

/** A single effect primitive. Cards, combos and abilities are compositions of these. */
export type Effect =
  | { kind: 'damage'; amount: number; element?: ElementId; vsTag?: { tag: string; mult: number } }
  | { kind: 'block'; amount: number }
  | { kind: 'heal'; amount: number }
  | { kind: 'status'; status: StatusId; stacks: number; target: 'enemy' | 'player' }
  | { kind: 'stripBlock' }
  | { kind: 'interrupt'; tags: string[] }          // cancels an enemy intent carrying any of these tags
  | { kind: 'resonance'; amount: number }
  | { kind: 'draw'; amount: number }
  | { kind: 'preserve' };                          // halts enemy memory-burn regeneration

export type StatusId = 'burn' | 'chill' | 'staggered' | 'exposed' | 'disrupted' | 'preserved';

export interface CardRealityFace {
  text: string;
  effects: Effect[];
}

export interface CardDef {
  id: string;
  name: string;
  element: ElementId;
  discipline: Discipline;
  cost: number;
  rarity: Rarity;
  origin: string;          // narrative origin of the memory
  memory: string;          // flavour: the memory it carries
  personality: string;     // how the card "feels"
  companion?: string;      // companion connection, if any
  faces: Record<Reality, CardRealityFace>;
  evolvesTo?: { cardId: string; condition: EvolutionCondition };
}

export interface EvolutionCondition {
  uses: number;
  reality?: Reality;       // if set, only uses in this reality count
  label: string;
}

export interface ComboDef {
  id: string;
  name: string;
  elements: [ElementId, ElementId];   // order independent
  reality?: Reality;                  // optional: only triggers in this reality
  text: string;
  effects: Effect[];
}

// ---------------------------------------------------------------- Enemies

export type WeaknessLayer = 'surface' | 'behaviour' | 'primary' | 'origin';
export type DiscoveryState = 'unknown' | 'suspected' | 'confirmed';

export interface IntentDef {
  id: string;
  name: string;
  tags: string[];                    // e.g. 'attack','charging','tech','arcane'
  damage?: number;
  block?: number;
  heal?: number;
  selfStatus?: { status: StatusId; stacks: number };
  telegraph: string;                 // human readable description
  followUp?: string;                 // intent id forced next turn (charging attacks)
}

export interface PhaseDef {
  id: string;
  name: string;
  hpBelow: number;                   // phase activates when hp fraction <= this (1 = start)
  pattern: string[];                 // intent ids in order (cycled)
  regenPerTurn?: number;             // e.g. memory-burning regeneration
  enterText?: string;
}

export interface RealityTraits {
  tags: string[];
  resist: Partial<Record<ElementId, number>>;   // multiplier; <0 means absorbed (heals)
  damageTakenMult?: number;
  damageDealtMult?: number;
  description: string;
}

export interface WeaknessDef {
  layer: WeaknessLayer;
  element: ElementId;
  reality?: Reality;                 // only valid in this reality
  mult: number;                      // damage multiplier when exploited
  description: string;               // revealed once discovered
  visualClue?: string;               // surface: always visible in Enemy Intel
  reactsToTags?: string[];           // behaviour: intent tags it interrupts
  requiresEvidence?: string[];       // primary: ANY of these evidence ids unlocks full effect / discovery
  anomalyText?: string;              // shown when exploited before being understood
}

export interface OriginFractureDef {
  element: ElementId;
  reality: Reality;
  requiresEvidence: string[];        // ALL of these are needed (the deepest truth needs every piece)
  actionName: string;                // consumes one card of `element` from hand                // contextual action that appears once eligible
  actionCost: number;
  hpBelow: number;                   // fraction of hp at which the action becomes available
  description: string;
  resultText: string;
  removesResist?: ElementId[];
  stopsRegen?: boolean;
  enemyDamageMult?: number;
  enablesResolution?: { actionName: string; hpBelow: number; text: string };
}

export interface EnemyDef {
  id: string;
  name: string;
  title: string;
  realm: string;
  tier: 'standard' | 'elite' | 'boss' | 'secret';
  maxHp: number;
  affinities: ElementId[];
  realities: Record<Reality, RealityTraits>;
  phases: PhaseDef[];
  intents: Record<string, IntentDef>;
  weaknesses: WeaknessDef[];          // surface, behaviour, primary
  origin?: OriginFractureDef;
  visualClues: string[];
  narrativeClues: string[];
  discoveryConditions: string[];
  combatObservations: { id: string; when: ObservationTrigger; evidence: string; text: string }[];
  mochiClue?: { evidence: string; text: string };
  lootTable: string;
  reawakening?: { characterId: string; humanIdentity: string };
  model: string;                     // render model key
}

export type ObservationTrigger =
  | { type: 'statusInReality'; status: StatusId; reality: Reality }
  | { type: 'intentSeen'; intent: string }
  | { type: 'phaseEntered'; phase: string }
  | { type: 'inReality'; reality: Reality };

// ---------------------------------------------------------------- Items

export interface StatBlock {
  power?: Partial<Record<ElementId, number>>;
  maxHp?: number;
  startBlock?: number;
  resonance?: number;
  mochiGauge?: number;
}

export interface ItemTemplate {
  id: string;
  name: string;
  slot: EquipSlot;
  category: 'equipment' | 'relic' | 'companionTreasure';
  baseRarity: Rarity;
  unique?: boolean;
  base: StatBlock;
  description: string;
  living?: { tracks: 'element' | 'mochi' | 'reality'; label: string };
}

export interface ItemInstance {
  uid: string;
  templateId: string;
  rarity: Rarity;
  level: number;
  stats: StatBlock;
  preserved: boolean;
  archived: boolean;      // sent to Auto-Forge
  unique: boolean;
  acquiredFrom: string;
  livingXp?: number;
}

export type LootDrop =
  | { kind: 'item'; item: ItemInstance }
  | { kind: 'card'; cardId: string }
  | { kind: 'material'; material: string; amount: number }
  | { kind: 'memory'; evidence: string };

// ---------------------------------------------------------------- Narrative

export interface DialogueLine {
  speaker: string;           // character id or 'narrator'
  text: string;
  mood?: 'happy' | 'sad' | 'smug' | 'alert' | 'wise' | 'hungry' | 'neutral';
}

export type StoryEffect =
  | { type: 'flag'; key: string; value: boolean | number | string }
  | { type: 'evidence'; id: string }
  | { type: 'relationship'; character: string; deltas: Partial<RelDims>; memory?: string }
  | { type: 'recruit'; character: string }
  | { type: 'travel'; world: WorldId; zone: string }
  | { type: 'mochiTreat'; amount: number };

export interface SceneDef {
  id: string;
  title?: string;
  cinematic?: boolean;
  lines: DialogueLine[];
  effects?: StoryEffect[];
}

export type Condition =
  | { flag: string; equals?: boolean | number | string }
  | { notFlag: string }
  | { evidence: string }
  | { all: Condition[] }
  | { any: Condition[] };

export interface PoiDef {
  id: string;
  label: string;
  kind: 'evidence' | 'encounter' | 'portal' | 'npc' | 'discovery' | 'boss';
  pos: [number, number];           // x, z on the zone ground plane
  requires?: Condition;
  hiddenWhen?: Condition;
  scene?: string;
  sceneAfter?: { when: Condition; scene: string };
  encounter?: string;
  minigame?: 'neuralBreach' | 'mochiDiscovery';
  travel?: { world: WorldId; zone: string };
  repeatable?: boolean;
}

export interface ZoneDef {
  id: string;
  world: WorldId;
  name: string;
  subtitle: string;
  spawn: [number, number];
  bounds: [number, number, number, number]; // minX, maxX, minZ, maxZ
  pois: PoiDef[];
}

export interface EncounterDef {
  id: string;
  enemy: string;
  tier: EnemyDef['tier'];
  startReality: Reality;
  minigame?: { type: 'neuralBreach' | 'mochiDiscovery'; reward: { evidence?: string; combatBuff?: string }; pitch: string };
  introScene?: string;
  victoryScene?: string;
  resolvedScene?: string;
  victoryFlags?: string[];
  resolvedFlags?: string[];
  repeatable?: boolean;
}

// ---------------------------------------------------------------- Relationships

export interface RelDims { trust: number; attachment: number; understanding: number; compatibility: number }
export type RelStage = 'stranger' | 'recognition' | 'trust' | 'attachment' | 'unspoken' | 'devotion';
