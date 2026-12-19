import type { PoiDef } from '../core/types';
import type { GameState } from '../core/state';
import { ZONES } from '../data/world';
import { visiblePois } from './narrative';

// The 2D path map (playtest response: walking between 3D waypoints was confusing).
//
// Every place is shown as a small branching map, read bottom to top:
//   - bottom: where you came in, plus the ways back to places nearer home;
//   - middle: the place's stops (clues, people, Mochi's sniffing spots, puzzles, fights) in rows,
//     in the order the place was authored (left to right on the old 3D street);
//   - top: the boss and the exits to new places.
// You move along the lines: a stop opens once you have been to a stop below it that connects to it.
// Nothing can be missed or locked out: stops you skipped stay open, every stop in a row opens once
// nothing below it is left to do, and exits are only ever gated by the story (their own conditions).

export interface MapNode {
  id: string;
  poi: PoiDef;
  row: number;      // 0 = bottom row of stops (the entrance row holds no stops)
  col: number;
  cols: number;     // stops in this row
  u: number;        // horizontal position 0..1
  band: 'back' | 'stop' | 'top';
}

export interface PathMap {
  zone: string;
  rows: MapNode[][];        // stop rows, bottom → top; the last row holds the boss and the exits
  back: MapNode[];          // ways back home, drawn beside the entrance
  edges: [string, string][]; // from → to (lower row → higher row)
}

const ROW_MAX = 3;

/** How many steps each place is from Lantern Street (portals form the graph). Cached. */
let depthCache: Record<string, number> | null = null;
export function zoneDepth(zone: string): number {
  if (!depthCache) {
    depthCache = { lantern_row: 0 };
    const queue = ['lantern_row'];
    while (queue.length) {
      const z = queue.shift()!;
      for (const p of ZONES[z]?.pois ?? []) {
        const t = p.travel?.zone;
        if (t && ZONES[t] && depthCache[t] === undefined) { depthCache[t] = depthCache[z] + 1; queue.push(t); }
      }
    }
  }
  return depthCache[zone] ?? 99;
}

/** A portal leading to a place no further from home than this one is a way back. */
export function isWayBack(zone: string, p: PoiDef): boolean {
  return !!p.travel && zoneDepth(p.travel.zone) <= zoneDepth(zone) && p.travel.zone !== 'the_lantern';
}

function place(nodes: PoiDef[], row: number, band: MapNode['band']): MapNode[] {
  return nodes.map((poi, col) => ({ id: poi.id, poi, row, col, cols: nodes.length, u: (col + 0.5) / nodes.length, band }));
}

export function buildMap(game: GameState): PathMap {
  const zone = game.location.zone;
  const pois = visiblePois(game);
  const byX = (a: PoiDef, b: PoiDef) => a.pos[0] - b.pos[0];
  const back = pois.filter((p) => isWayBack(zone, p)).sort(byX);
  const top = pois.filter((p) => !back.includes(p) && (p.kind === 'boss' || p.kind === 'portal' || p.ending)).sort(byX);
  const mid = pois.filter((p) => !back.includes(p) && !top.includes(p)).sort(byX);

  // Calm stops (people, clues, Mochi's sniffing spots) come first, challenges (fights, puzzles,
  // mini-games) above them; each group is split into rows of up to three, as evenly as possible.
  const rows: MapNode[][] = [];
  const challenge = (p: PoiDef) => p.kind === 'encounter' || p.kind === 'puzzle' || !!p.minigame;
  for (const group of [mid.filter((p) => !challenge(p)), mid.filter(challenge)]) {
    const nRows = Math.ceil(group.length / ROW_MAX);
    let i = 0;
    for (let r = 0; r < nRows; r++) {
      const take = Math.ceil((group.length - i) / (nRows - r));
      rows.push(place(group.slice(i, i + take), rows.length, 'stop'));
      i += take;
    }
  }
  if (top.length) rows.push(place(top, rows.length, 'top'));

  // Edges, Slay-the-Spire style: each stop links to the one or two nearest stops in the row above,
  // and every stop in a row has at least one way in. The top row (boss, exits) is reached from
  // every stop in the row below it: all paths meet at the end.
  const edges: [string, string][] = [];
  const add = (a: string, b: string) => { if (!edges.some(([x, y]) => x === a && y === b)) edges.push([a, b]); };
  for (let r = 0; r + 1 < rows.length; r++) {
    const lo = rows[r], hi = rows[r + 1];
    if (hi[0].band === 'top') { for (const a of lo) for (const b of hi) add(a.id, b.id); continue; }
    for (const a of lo) {
      const near = [...hi].sort((x, y) => Math.abs(x.u - a.u) - Math.abs(y.u - a.u));
      add(a.id, near[0].id);
      if (near[1] && Math.abs(near[1].u - a.u) < 0.4) add(a.id, near[1].id);
    }
    for (const b of hi) {
      if (edges.some(([, y]) => y === b.id)) continue;
      const near = [...lo].sort((x, y) => Math.abs(x.u - b.u) - Math.abs(y.u - b.u));
      add(near[0].id, b.id);
    }
  }
  return { zone, rows, back: place(back, -1, 'back'), edges };
}

export const visitedPoi = (game: GameState, id: string) => !!game.flags[`visited_${id}`];

/**
 * Can the player go to this stop now? The bottom row, ways back and exits always can;
 * any other stop needs a visited stop below it on a line, unless nothing below it is left to do.
 */
export function reachable(game: GameState, map: PathMap, id: string): boolean {
  const node = map.rows.flat().find((n) => n.id === id) ?? map.back.find((n) => n.id === id);
  if (!node) return false;
  if (node.band === 'back' || node.row === 0 || visitedPoi(game, id)) return true;
  if (map.zone === 'the_lantern') return true;                 // home: every room is always open
  if (node.band === 'top' && node.poi.kind !== 'boss') return true; // exits and the last choice: story-gated only
  if (map.edges.some(([a, b]) => b === id && visitedPoi(game, a))) return true;
  const below = map.rows.slice(0, node.row).flat();
  return below.every((n) => visitedPoi(game, n.id));
}

/**
 * The stop the map suggests next (shown with a star): the lowest open stop not yet visited,
 * then the boss, then an exit to a place not yet seen.
 */
export function suggested(game: GameState, map: PathMap): string | null {
  const all = map.rows.flat();
  const open = (n: MapNode) => reachable(game, map, n.id) && !visitedPoi(game, n.id);
  const stop = all.find((n) => n.band === 'stop' && open(n));
  if (stop) return stop.id;
  const boss = all.find((n) => n.poi.kind === 'boss' && open(n));
  if (boss) return boss.id;
  const exit = all.find((n) => n.band === 'top' && n.poi.travel && !game.flags[`been_${n.poi.travel.zone}`]);
  return exit?.id ?? null;
}

/** The stop the player is standing at: the one nearest their saved position. */
export function currentNode(game: GameState, map: PathMap): string | null {
  const { x, z } = game.location;
  let best: { id: string; d: number } | null = null;
  for (const n of [...map.rows.flat(), ...map.back]) {
    const d = Math.hypot(n.poi.pos[0] - x, n.poi.pos[1] - z);
    if (d < 0.01 && (!best || d < best.d)) best = { id: n.id, d };
  }
  return best?.id ?? null;
}
