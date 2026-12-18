import type { GameState } from '../core/state';
import type { ItemInstance } from '../core/types';
import { FORGE_RECIPES, ITEM_TEMPLATES, SALVAGE_YIELD, upgradeCost, MATERIALS } from '../data/items';
import { isEquipped, itemName, equippedIn, equip } from './equipment';
import { makeItem } from './loot';
import { createRng } from '../core/rng';
import { EQUIP_SLOTS } from '../core/types';

// Eternal Forge: predominantly automatic crafting.

export const MAX_ITEM_LEVEL = 5;
const RARE_MATERIALS = new Set(['memory_dust', 'lattice_shard']);

/** Protection rules — protected items are never consumed. */
export function isProtected(game: GameState, item: ItemInstance): boolean {
  return item.preserved || item.unique || item.rarity === 'mythic' || item.rarity === 'eternal' || isEquipped(game, item);
}

export function isConsumable(game: GameState, item: ItemInstance): boolean {
  return item.archived && !isProtected(game, item);
}

function canAfford(game: GameState, cost: Record<string, number>, mode: GameState['forge']['mode']): boolean {
  return Object.entries(cost).every(([m, n]) => (game.inventory.materials[m] ?? 0) >= n && !(mode === 'collector' && RARE_MATERIALS.has(m)));
}

function pay(game: GameState, cost: Record<string, number>) {
  for (const [m, n] of Object.entries(cost)) game.inventory.materials[m] -= n;
}

export function addMaterial(game: GameState, m: string, n: number) {
  game.inventory.materials[m] = (game.inventory.materials[m] ?? 0) + n;
}

/** Runs the forge in its current mode. Returns human-readable log lines. */
export function runForge(game: GameState): string[] {
  const mode = game.forge.mode;
  const log: string[] = [];

  // 1. Salvage eligible archived items.
  const salvage = game.inventory.items.filter((i) => isConsumable(game, i) && (mode !== 'collector' || i.rarity === 'common' || i.rarity === 'uncommon'));
  for (const item of salvage) {
    const y = SALVAGE_YIELD[item.rarity];
    for (const [m, n] of Object.entries(y)) addMaterial(game, m, n);
    game.inventory.items.splice(game.inventory.items.indexOf(item), 1);
    log.push(`Salvaged ${itemName(item)} → ${Object.entries(y).map(([m, n]) => `${n} ${MATERIALS[m].name}`).join(', ') || 'nothing'}`);
  }

  const craft = () => {
    for (const r of FORGE_RECIPES) {
      if (game.forge.crafted.includes(r.id)) continue;
      if (r.requiresFlag && !game.flags[r.requiresFlag]) continue;
      if (!canAfford(game, r.cost, mode)) continue;
      pay(game, r.cost);
      const item = makeItem(r.result, null, createRng(game.seed ^ game.forge.crafted.length ^ 0xf0f0), 'forge');
      game.inventory.items.push(item);
      game.forge.crafted.push(r.id);
      const slot = ITEM_TEMPLATES[r.result].slot;
      if (!equippedIn(game, slot)) equip(game, item.uid);
      log.push(`Forged ${ITEM_TEMPLATES[r.result].name}! ${r.description}`);
    }
  };
  const upgrade = () => {
    let progressed = true;
    while (progressed) {
      progressed = false;
      for (const slot of EQUIP_SLOTS) {
        const it = equippedIn(game, slot);
        if (!it || it.level >= MAX_ITEM_LEVEL) continue;
        const cost = upgradeCost(it.level);
        if (!canAfford(game, cost, mode)) continue;
        pay(game, cost);
        it.level++;
        progressed = true;
        log.push(`Upgraded ${ITEM_TEMPLATES[it.templateId].name} to +${it.level - 1}.`);
      }
    }
  };

  if (mode === 'discovery') { craft(); upgrade(); }
  else { upgrade(); craft(); }

  game.forge.log.push(...log);
  if (game.forge.log.length > 50) game.forge.log.splice(0, game.forge.log.length - 50);
  return log;
}
