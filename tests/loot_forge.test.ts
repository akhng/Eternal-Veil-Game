import { describe, it, expect } from 'vitest';
import { game } from './helpers';
import { generateLoot, makeItem } from '../src/systems/loot';
import { runForge, isProtected } from '../src/systems/forge';
import { compare, equip } from '../src/systems/equipment';
import { createRng } from '../src/core/rng';

describe('Eternal Treasure Engine', () => {
  it('loot is deterministic for a seed and always includes guaranteed materials', () => {
    const a = generateLoot(game(), 'kr7', 'victory', createRng(5));
    const b = generateLoot(game(), 'kr7', 'victory', createRng(5));
    expect(a.map((d) => d.kind)).toEqual(b.map((d) => d.kind));
    expect(a.some((d) => d.kind === 'material' && d.material === 'neon_scrap')).toBe(true);
  });

  it('bosses always drop their signature relic, unique card and memory', () => {
    const drops = generateLoot(game(), 'hollow_king', 'victory', createRng(9));
    expect(drops.some((d) => d.kind === 'item' && d.item.templateId === 'crown_unburnt')).toBe(true);
    expect(drops.some((d) => d.kind === 'card' && d.cardId === 'unburnt_name')).toBe(true);
    expect(drops.some((d) => d.kind === 'memory')).toBe(true);
  });

  it('unique items are not duplicated on rematch', () => {
    const g = game();
    g.inventory.items.push(makeItem('crown_unburnt', null, createRng(1), 'x'));
    const drops = generateLoot(g, 'hollow_king', 'victory', createRng(9));
    expect(drops.some((d) => d.kind === 'item' && d.item.templateId === 'crown_unburnt')).toBe(false);
  });

  it('resolution adds origin rewards', () => {
    const drops = generateLoot(game(), 'kr7', 'resolved', createRng(3));
    expect(drops.some((d) => d.kind === 'material' && d.material === 'lattice_shard')).toBe(true);
  });

  it('equipment comparison explains the change in plain language', () => {
    const g = game();
    const baton = makeItem('arc_baton', 'uncommon', createRng(1), 't');
    const c = compare(g, baton);
    expect(c.current?.templateId).toBe('street_knuckles');
    expect(c.lines.join(' ')).toMatch(/Spark damage per card/);
    expect(c.lines.join(' ')).toMatch(/-1 Warmth/);
  });
});

describe('Eternal Forge protection rules', () => {
  function setup() {
    const g = game();
    const r = createRng(2);
    const junk = makeItem('neon_ring', 'common', r, 't'); junk.archived = true;
    const preserved = makeItem('arc_baton', 'uncommon', r, 't'); preserved.archived = true; preserved.preserved = true;
    const unique = makeItem('crown_unburnt', null, r, 't'); unique.archived = true;
    const mythic = makeItem('voidbreaker', null, r, 't'); mythic.archived = true;
    const notArchived = makeItem('heatsink_vest', 'rare', r, 't');
    const equipped = makeItem('firmware_core', 'rare', r, 't'); equipped.archived = true;
    g.inventory.items.push(junk, preserved, unique, mythic, notArchived, equipped);
    equip(g, equipped.uid); equipped.archived = true; // archived flag set but equipped: still protected
    return { g, junk, preserved, unique, mythic, notArchived, equipped };
  }

  for (const mode of ['adaptive', 'discovery', 'collector'] as const) {
    it(`${mode}: only eligible archived items are consumed`, () => {
      const { g, junk, preserved, unique, mythic, notArchived, equipped } = setup();
      g.forge.mode = mode;
      runForge(g);
      const ids = g.inventory.items.map((i) => i.uid);
      expect(ids).not.toContain(junk.uid);
      for (const kept of [preserved, unique, mythic, notArchived, equipped]) expect(ids).toContain(kept.uid);
      expect(isProtected(g, unique)).toBe(true);
    });
  }

  it('adaptive mode upgrades equipped gear with salvaged materials', () => {
    const g = game();
    g.inventory.materials.neon_scrap = 10;
    runForge(g);
    const weapon = g.inventory.items.find((i) => i.uid === g.equipment.weapon)!;
    expect(weapon.level).toBeGreaterThan(1);
  });

  it('collector mode never spends rare materials', () => {
    const g = game();
    g.forge.mode = 'collector';
    g.inventory.materials = { neon_scrap: 20, memory_dust: 5 };
    runForge(g);
    expect(g.inventory.materials.memory_dust).toBe(5);
    expect(g.forge.crafted).not.toContain('r_mochis_promise');
  });

  it('discovery mode crafts recipes first', () => {
    const g = game();
    g.forge.mode = 'discovery';
    g.inventory.materials = { neon_scrap: 4, memory_dust: 1 };
    runForge(g);
    expect(g.forge.crafted).toContain('r_mochis_promise');
    expect(g.equipment.companionBond).not.toBeNull();
  });
});
