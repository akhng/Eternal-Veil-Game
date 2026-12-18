import type { GameState } from '../core/state';
import type { StoryEffect } from '../core/types';
import type { EventBus } from '../core/events';
import { recordEvidence } from './archive';
import { applyRelationship, canBecomeRomantic } from './relationships';
import { ZONES, MAIN_QUEST } from '../data/world';
import { check } from './conditions';
import { CARDS } from '../data/cards';
import { CHARACTERS } from '../data/characters';
import { ITEM_TEMPLATES } from '../data/items';
import { makeItem, ownsUnique } from './loot';
import { createRng } from '../core/rng';

/** Adds a card instance to the deck (story gifts, signature cards, loot). */
export function addCardToDeck(game: GameState, cardId: string): void {
  if (!CARDS[cardId]) throw new Error(`Unknown card ${cardId}`);
  let n = game.deck.length + 1;
  while (game.deck.some((d) => d.uid === `c${n}`)) n++;
  game.deck.push({ uid: `c${n}`, cardId, uses: { kasumi: 0, veil: 0 }, history: [] });
  if (!game.codex.cardsSeen.includes(cardId)) game.codex.cardsSeen.push(cardId);
}

/** Recruits a companion: they join the Lantern, bring their signature cards, and (if no one
 *  else is fighting beside you) become your active companion. Mochi is always recruited. */
export function recruit(game: GameState, id: string, bus?: EventBus): boolean {
  if (game.companions.recruited.includes(id)) return false;
  game.companions.recruited.push(id);
  const c = CHARACTERS[id];
  for (const cardId of c?.combat?.cards ?? []) addCardToDeck(game, cardId);
  if (c?.combat && !game.companions.active) game.companions.active = id;
  bus?.emit({ type: 'log', text: `${c?.name ?? id} joins you.`, tone: 'good' });
  return true;
}

export function applyStoryEffects(game: GameState, effects: StoryEffect[] | undefined, bus?: EventBus): void {
  for (const fx of effects ?? []) {
    switch (fx.type) {
      case 'flag': game.flags[fx.key] = fx.value; break;
      case 'evidence': recordEvidence(game, fx.id, bus); break;
      case 'relationship': applyRelationship(game, fx.character, fx.deltas, fx.memory); break;
      case 'recruit': recruit(game, fx.character, bus); break;
      case 'card': for (let i = 0; i < (fx.count ?? 1); i++) addCardToDeck(game, fx.cardId); break;
      case 'item': {
        const t = ITEM_TEMPLATES[fx.templateId];
        if (t && !(t.unique && ownsUnique(game, fx.templateId))) {
          const it = makeItem(fx.templateId, null, createRng(game.seed ^ game.inventory.items.length), 'story');
          it.preserved = true; // story gifts are never consumed by the Forge
          game.inventory.items.push(it);
        }
        break;
      }
      case 'aspect':
        if (!game.aspects.includes(fx.id)) { game.aspects.push(fx.id); bus?.emit({ type: 'aspect', id: fx.id }); }
        break;
      case 'quest': {
        const q = (game.quests[fx.id] ??= []);
        if (!q.includes(fx.step)) q.push(fx.step);
        break;
      }
      case 'romance': {
        // Optional and player-chosen: only possible for characters open to it, at 'unspoken' or deeper.
        if (canBecomeRomantic(game, fx.character)) game.relationships[fx.character].romance = true;
        break;
      }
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
  game.flags[`been_${zone}`] = true;
}

export function currentObjective(game: GameState): string {
  return (MAIN_QUEST.find((q) => !check(game, q.done)) ?? MAIN_QUEST[MAIN_QUEST.length - 1]).text;
}

export function visiblePois(game: GameState) {
  const z = ZONES[game.location.zone];
  return z.pois.filter((p) => check(game, p.requires) && !(p.hiddenWhen && check(game, p.hiddenWhen)));
}
