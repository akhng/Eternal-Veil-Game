import type {
  CardDef, ComboDef, EncounterDef, EnemyDef, ItemTemplate, SceneDef, ZoneDef, Condition, StatusId,
} from '../../core/types';
import type { EvidenceDef } from '../evidence';
import type { LootTable, ForgeRecipe } from '../items';
import type { CharacterDef } from '../characters';
import type { DeductionDef, GambitDef } from '../minigames';
import type { PuzzleDef } from '../puzzles';

/**
 * A content pack is one self-contained slice of the world (a realm, a district, a cast
 * of characters). Packs are merged into the global registries at load time, so adding a
 * realm means adding a file — no engine code changes. Every reference inside a pack is
 * checked by tests/content.test.ts.
 */
export interface ContentPack {
  id: string;
  zones?: Record<string, ZoneDef>;
  /** Points of interest this pack adds to zones defined elsewhere (cross-world consequences). */
  poiAdds?: Record<string, ZoneDef['pois']>;
  encounters?: Record<string, EncounterDef>;
  enemies?: Record<string, EnemyDef>;
  evidence?: Record<string, EvidenceDef>;
  scenes?: Record<string, SceneDef>;
  speakers?: Record<string, { name: string; color: string; portrait?: string }>;
  items?: Record<string, ItemTemplate>;
  materials?: Record<string, { name: string; description: string; rarity: ItemTemplate['baseRarity'] }>;
  lootTables?: Record<string, LootTable>;
  recipes?: ForgeRecipe[];
  cards?: Record<string, CardDef>;
  combos?: ComboDef[];
  characters?: Record<string, CharacterDef>;
  buffs?: Record<string, { name: string; text: string; enemyStatus?: { status: StatusId; stacks: number }; playerBlock?: number }>;
  quests?: QuestDef[];
  deductions?: Record<string, DeductionDef>;
  gambits?: Record<string, GambitDef>;
  puzzles?: Record<string, PuzzleDef>;
  lantern?: LanternBanter[];
}

/** Independent companion interactions in the Lantern sanctuary. */
export interface LanternBanter {
  id: string;
  room: 'rooftop' | 'lounge' | 'workshop' | 'engine' | 'archive' | 'training' | 'observatory' | 'mochi' | 'rooms';
  requires: import('../../core/types').Condition;
  lines: import('../../core/types').DialogueLine[];
  effects?: import('../../core/types').StoryEffect[];
  choices?: import('../../core/types').SceneDef['choices'];
}

/** Main or personal quest: the first step whose `done` condition is false is current. */
export interface QuestDef {
  id: string;
  title: string;
  kind: 'main' | 'personal';
  character?: string;
  available: Condition;          // when the quest appears in the journal
  steps: { id: string; text: string; done: Condition }[];
}
