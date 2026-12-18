import { LANTERN_CAST } from './lantern_cast';
import { FORGOTTEN_REALM } from './forgotten_realm';
import { SERAPHINE_PACK } from './seraphine';
import { LANTERN_PACK } from './lantern';
import type { ContentPack } from './types';
import { LIVING_FOREST } from './living_forest';
import { DISTRICTS_PACK } from './districts';
import { SHATTERED_CITY } from './shattered_city';
import { DROWNED_KINGDOM } from './drowned_kingdom';
import { ASTRAL_DOMINION } from './astral_dominion';
import { FROZEN_EXPANSE } from './frozen_expanse';

// Every content pack in the game. Order matters only for display (journal lists).
export const PACKS: ContentPack[] = [LIVING_FOREST, DISTRICTS_PACK, SHATTERED_CITY, DROWNED_KINGDOM, ASTRAL_DOMINION, FROZEN_EXPANSE, FORGOTTEN_REALM, SERAPHINE_PACK, LANTERN_PACK, LANTERN_CAST];
