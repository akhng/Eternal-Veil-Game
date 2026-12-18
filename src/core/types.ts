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
  | { kind: 'damage'; amount: number; element?: ElementId; vsTag?: { tag: string; mult: number }; drain?: number } // drain: heal this fraction of damage dealt
  | { kind: 'block'; amount: number }
  | { kind: 'heal'; amount: number }
  | { kind: 'status'; status: StatusId; stacks: number; target: 'enemy' | 'player' }
  | { kind: 'stripBlock' }
  | { kind: 'interrupt'; tags: string[] }          // cancels an enemy intent carrying any of these tags
  | { kind: 'resonance'; amount: number }
  | { kind: 'draw'; amount: number }
  | { kind: 'preserve' }                           // halts enemy memory-burn regeneration
  | { kind: 'selfDamage'; amount: number }         // Blood: pay with vitality (never below 1 HP)
  | { kind: 'reveal'; turns: number }              // Radiance: reveal upcoming enemy intents
  | { kind: 'delay' };                             // Aether: push the enemy's current intent into next turn

/** Enemy statuses: burn, chill, staggered, exposed, disrupted (next block/heal/regen nullified), preserved.
 *  Player statuses: regrowth (heal N at the start of your turn, then N-1). */
export type StatusId = 'burn' | 'chill' | 'staggered' | 'exposed' | 'disrupted' | 'preserved' | 'regrowth';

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
  /** Adaptive AI: after the player leans on one element `threshold` times in a battle, the
   *  enemy adapts — that element deals `mult` damage for the rest of the fight. */
  adaptive?: { threshold: number; mult: number; text: string; counterIntent?: string };
  aspect?: string;                   // primordial aspect awarded on Origin resolution (story)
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
  living?: LivingDef;
}

/** Living Treasures grow from how you play (and, optionally, from story choices). */
export interface LivingDef {
  tracks: 'element' | 'mochi' | 'reality' | 'companion';
  element?: ElementId;
  label: string;
  perLevel: number;                   // living XP needed per level
  maxLevel: number;
  narrative?: { flag: string; text: string; bonus: StatBlock };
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
  awakened?: boolean;     // Living Treasure narrative bonus applied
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
  | { type: 'mochiTreat'; amount: number }
  | { type: 'card'; cardId: string; count?: number }   // a memory becomes a Resonance Card
  | { type: 'item'; templateId: string }               // a gift (always protected if unique)
  | { type: 'aspect'; id: string }                     // a primordial aspect (story)
  | { type: 'quest'; id: string; step: string }        // advance a personal quest
  | { type: 'romance'; character: string };            // an optional, player-chosen romantic turn (only if the character is open to it and the bond is deep enough)

export interface SceneDef {
  id: string;
  title?: string;
  cinematic?: boolean;
  lines: DialogueLine[];
  effects?: StoryEffect[];
  /** Effects normally apply only the first time a scene is seen (no farming). Set for small,
   *  harmless repeatable rewards such as Mochi's treats. */
  repeatEffects?: boolean;
  /** Optional reply at the end of a scene. Every option continues the story; none is ever required. */
  choices?: { label: string; effects?: StoryEffect[] }[];
}

export type Condition =
  | { flag: string; equals?: boolean | number | string }
  | { notFlag: string }
  | { evidence: string }
  | { all: Condition[] }
  | { any: Condition[] }
  | { stage: { character: string; atLeast: RelStage } }
  | { recruited: string }
  | { romance: string }
  | { aspects: number }
  | { count: { of: Condition[]; atLeast: number } }
  | { level: number };

export interface PoiDef {
  id: string;
  label: string;
  kind: 'evidence' | 'encounter' | 'portal' | 'npc' | 'discovery' | 'boss' | 'puzzle';
  pos: [number, number];           // x, z on the zone ground plane
  requires?: Condition;
  hiddenWhen?: Condition;
  scene?: string;
  sceneAfter?: { when: Condition; scene: string } | { when: Condition; scene: string }[]; // last matching wins
  encounter?: string;
  minigame?: MinigameId;
  minigameReward?: { evidence?: string; flag?: string; scene?: string; repeatScene?: string };
  travel?: { world: WorldId; zone: string };
  repeatable?: boolean;
  puzzle?: string;                 // environmental puzzle id (see data/puzzles)
  npc?: string;                    // render an NPC/creature model at this marker
  ending?: boolean;                // the Last Memory Protocol: choosing an ending
  lanternRoom?: string;            // a room of the Lantern: plays the next unseen companion interaction
  opens?: 'quests' | 'evidence' | 'enemies' | 'codex' | 'deck' | 'gear' | 'identity' | 'bonds'; // opens a journal view after the scene
}

export type MinigameId = 'neuralBreach' | 'mochiDiscovery' | 'echoDeduction' | 'resonanceAlign' | 'shadowPursuit' | 'socialGambit';

export interface ZoneDef {
  id: string;
  world: WorldId;
  theme?: string;                  // environment theme key (render)
  mirror?: string;                 // theme shown when combat here shifts into the other reality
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
  minigame?: { type: MinigameId; reward: { evidence?: string; combatBuff?: string }; pitch: string };
  introScene?: string;
  victoryScene?: string;
  resolvedScene?: string;
  victoryFlags?: string[];
  resolvedFlags?: string[];
  repeatable?: boolean;
  flagBuffs?: { flag: string; buff: string }[];   // optional advantages earned elsewhere (exploration)
}

// ---------------------------------------------------------------- Relationships

export interface RelDims { trust: number; attachment: number; understanding: number; compatibility: number }
export type RelStage = 'stranger' | 'recognition' | 'trust' | 'attachment' | 'unspoken' | 'devotion';
