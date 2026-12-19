import { describe, it, expect } from 'vitest';
import { game } from './helpers';
import { ZONES } from '../src/data/world';
import { buildMap, reachable, suggested, zoneDepth, isWayBack } from '../src/systems/map';
import { visiblePois } from '../src/systems/narrative';
import type { GameState } from '../src/core/state';

// Every place, with every story flag that unlocks stops there set, so the fullest map is checked.
function fullGame(zone: string): GameState {
  const g = game();
  g.location.zone = zone;
  g.location.world = ZONES[zone].world;
  for (const z of Object.values(ZONES)) for (const p of z.pois) {
    const walk = (c: any) => { if (!c) return; if (c.flag) g.flags[c.flag] = true; (c.all ?? []).forEach(walk); (c.any ?? []).slice(0, 1).forEach(walk); (c.count?.of ?? []).forEach(walk); };
    walk(p.requires);
  }
  return g;
}

describe('2D path map', () => {
  it('Lantern Street at the start: clues first, then the goose; no way out yet', () => {
    const g = game();
    const m = buildMap(g);
    expect(m.rows.map((r) => r.map((n) => n.id))).toEqual([['noodle_stand', 'memorial_wall', 'maintenance_tablet'], ['kr7']]);
    expect(reachable(g, m, 'kr7')).toBe(false);
    expect(suggested(g, m)).toBe('noodle_stand');
    g.flags.visited_memorial_wall = true;
    expect(reachable(g, m, 'kr7')).toBe(true);
  });

  it('every place: each visible stop is on the map once, with a way in, and walking the map reaches all of it', () => {
    for (const zone of Object.keys(ZONES)) {
      for (const g of [(() => { const x = game(); x.location.zone = zone; x.location.world = ZONES[zone].world; return x; })(), fullGame(zone)]) {
        const m = buildMap(g);
        const ids = [...m.rows.flat(), ...m.back].map((n) => n.id);
        expect(new Set(ids).size, zone).toBe(ids.length);
        expect(ids.sort(), zone).toEqual(visiblePois(g).map((p) => p.id).sort());
        for (const n of m.rows.flat()) if (n.row > 0) expect(m.edges.some(([, b]) => b === n.id), `${zone}:${n.id} has a way in`).toBe(true);
        // Greedy walk: always visit something reachable; nothing may be left stranded.
        for (let step = 0; step < 50; step++) {
          const next = m.rows.flat().find((n) => reachable(g, m, n.id) && !g.flags[`visited_${n.id}`]);
          if (!next) break;
          g.flags[`visited_${next.id}`] = true;
        }
        for (const n of m.rows.flat()) expect(g.flags[`visited_${n.id}`], `${zone}:${n.id} reachable`).toBe(true);
      }
    }
  });

  it('ways back sit at the bottom; the boss and new places sit at the top', () => {
    expect(zoneDepth('lantern_row')).toBe(0);
    expect(zoneDepth('kingdom_of_ash')).toBe(1);
    const g = fullGame('kingdom_of_ash');
    g.flags.hollow_king_remembered = false;
    const m = buildMap(g);
    expect(m.back.map((n) => n.id)).toContain('return_tear');
    expect(m.rows[m.rows.length - 1].map((n) => n.id)).toContain('throne');
    expect(isWayBack('lantern_row', ZONES.lantern_row.pois.find((p) => p.id === 'lantern_door')!)).toBe(false);
  });

  it('prints the shape of every map (for the docs)', () => {
    const lines: string[] = [];
    for (const zone of Object.keys(ZONES)) {
      const m = buildMap(fullGame(zone));
      lines.push(`${zone}: ${m.rows.map((r) => r.length).join('-')} (+${m.back.length} back)`);
    }
    expect(lines.length).toBe(Object.keys(ZONES).length);
    console.log(lines.join('\n'));
  });
});
