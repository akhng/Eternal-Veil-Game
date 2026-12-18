import type { GameState } from '../core/state';
import type { StoryEffect } from '../core/types';
import type { EventBus } from '../core/events';
import { recordEvidence } from './archive';
import { applyRelationship } from './relationships';
import { ZONES, MAIN_QUEST } from '../data/world';
import { check } from './conditions';

export function applyStoryEffects(game: GameState, effects: StoryEffect[] | undefined, bus?: EventBus): void {
  for (const fx of effects ?? []) {
    switch (fx.type) {
      case 'flag': game.flags[fx.key] = fx.value; break;
      case 'evidence': recordEvidence(game, fx.id, bus); break;
      case 'relationship': applyRelationship(game, fx.character, fx.deltas, fx.memory); break;
      case 'recruit': if (!game.companions.recruited.includes(fx.character)) game.companions.recruited.push(fx.character); break;
      case 'travel': travel(game, fx.world, fx.zone); break;
      case 'mochiTreat': game.mochi.treats += fx.amount; game.player.identity.bond += 1; break;
    }
  }
}

export function travel(game: GameState, world: 'kasumi' | 'veil', zone: string): void {
  const z = ZONES[zone];
  if (!z || z.world !== world) throw new Error(`Bad travel target ${world}/${zone}`);
  game.location = { world, zone, x: z.spawn[0], z: z.spawn[1] };
  if (world === 'veil') game.flags.visited_veil = true;
}

export function currentObjective(game: GameState): string {
  return (MAIN_QUEST.find((q) => !check(game, q.done)) ?? MAIN_QUEST[MAIN_QUEST.length - 1]).text;
}

export function visiblePois(game: GameState) {
  const z = ZONES[game.location.zone];
  return z.pois.filter((p) => check(game, p.requires) && !(p.hiddenWhen && check(game, p.hiddenWhen)));
}
