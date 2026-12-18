import { describe, it, expect } from 'vitest';
import { game, giveEvidence } from './helpers';
import { smartBattle } from './smartbot';
import { CombatEngine } from '../src/systems/combat/CombatEngine';
import { Session } from '../src/game/Session';
import { MemoryStorage } from '../src/core/save';
import { PUZZLES, checkPuzzle } from '../src/data/puzzles';

const ALL_EVIDENCE = ['sc_folded_streets', 'sc_keystone', 'kael_map', 'maglev_logbook', 'architect_rebuilds', 'sc_last_train'];

function runScene(s: Session, poi: string) {
  const a = s.poiAction(poi);
  if (a.type === 'travel') { s.markVisited(poi); s.doTravel(a.world, a.zone); return; }
  if (a.type !== 'scene') throw new Error(`Expected scene at ${poi}, got ${a.type}`);
  s.markVisited(poi);
  s.completeScene(a.scene);
  if (a.then?.type === 'travel') s.doTravel(a.then.world, a.then.zone);
}

describe('Phase 3 — The Shattered City realm', () => {
  it('both city enemies are beatable informed and uninformed', () => {
    for (const enc of ['sentinel_crossing', 'architect']) {
      const res = { informed: 0, uninformed: 0 };
      for (let i = 0; i < 10; i++) {
        for (const informed of [true, false]) {
          const g = game(300 + i);
          g.player.level = 4; g.player.maxHpBase = 74;
          if (informed) giveEvidence(g, ...ALL_EVIDENCE);
          const e = CombatEngine.start(g, enc, [], 31 + i);
          const out = smartBattle(e, informed);
          if (out === 'victory' || out === 'resolved') res[informed ? 'informed' : 'uninformed']++;
        }
      }
      console.log(enc, res);
      expect(res.informed, enc).toBeGreaterThanOrEqual(9);
      expect(res.uninformed, enc).toBeGreaterThanOrEqual(5);
    }
  });

  it('the puzzle needs both views', () => {
    const p = PUZZLES.keystone_arch;
    expect(checkPuzzle(p, p.solution)).toBe(true);
    expect(checkPuzzle(p, [2, 3, 0])).toBe(false);
  });

  it('headless walk: awaken Void, investigate, Reawaken the Architect, recruit the Engineer and Kael', () => {
    const s = new Session(new MemoryStorage(), true, 777);
    s.state.flags.hollow_king_defeated = true;
    s.doTravel('kasumi', 'synapse_exchange');
    expect(s.pois().map((p) => p.id)).toEqual(expect.arrayContaining(['fold_tear', 'signal_box']));
    expect(s.pois().map((p) => p.id)).not.toContain('maglev_depot');

    // Kasumi-9 clue.
    runScene(s, 'signal_box');
    expect(s.state.archive.evidence.maglev_logbook).toBeTruthy();

    // Enter the realm: Void awakens.
    const voidBefore = s.state.deck.filter((c) => c.cardId === 'null_pocket').length;
    runScene(s, 'fold_tear');
    expect(s.state.location.zone).toBe('shattered_city');
    expect(s.state.deck.filter((c) => c.cardId === 'null_pocket').length).toBe(voidBefore + 2);
    expect(s.state.flags.awakened_void).toBe(true);

    // Kael, the stairs, the puzzle.
    runScene(s, 'kael');
    expect(s.state.archive.evidence.kael_map).toBeTruthy();
    runScene(s, 'stairs_nowhere');
    expect(s.state.archive.evidence.sc_folded_streets).toBeTruthy();
    const pz = s.poiAction('keystone_arch');
    expect(pz.type).toBe('puzzle');
    s.completePuzzle('keystone_arch');
    s.completeScene(PUZZLES.keystone_arch.solvedScene);
    expect(s.state.archive.evidence.sc_keystone).toBeTruthy();
    expect(s.poiAction('keystone_arch').type).toBe('scene');

    // The standard encounter (mini-game optional; reward evidence already known).
    const enc = s.poiAction('glitch_sentinel');
    expect(enc.type).toBe('encounter');
    if (enc.type === 'encounter') expect(enc.minigame?.type).toBe('resonanceAlign');

    // The boss: fight until the full truth is known and he is Reawakened (never missable).
    for (let attempt = 0; attempt < 4 && !s.state.flags.architect_remembered; attempt++) {
      const e = s.startEncounter('architect');
      expect(e.s.enemy.statuses.disrupted ?? 0).toBeGreaterThan(0); // keystone_known (puzzle flag buff)
      smartBattle(e, true);
      s.concludeCombat();
      const l = s.finishLoot();
      if (l.scene) s.completeScene(l.scene);
    }
    expect(s.state.archive.evidence.architect_rebuilds).toBeTruthy();
    expect(s.state.flags.architect_remembered).toBe(true);
    expect(s.state.flags.architect_defeated).toBe(true);
    expect(s.state.aspects).toContain('aspect_structure');
    expect(s.pois().map((p) => p.id)).not.toContain('drafting_hall');

    // Kael joins, then shares the blindfold.
    runScene(s, 'kael');
    expect(s.state.companions.recruited).toContain('kael');
    runScene(s, 'kael');
    expect(s.state.flags.kael_blindfold).toBe(true);

    // The platform that stays.
    runScene(s, 'drafting_rest');
    expect(s.state.archive.evidence.sc_last_train).toBeTruthy();

    // Back to Kasumi-9: the Systems Engineer.
    runScene(s, 'city_return');
    expect(s.state.location.zone).toBe('synapse_exchange');
    runScene(s, 'maglev_depot');
    expect(s.state.flags.met_engineer).toBe(true);
    runScene(s, 'maglev_depot');
    expect(s.state.companions.recruited).toContain('engineer');
    expect(s.state.deck.some((c) => c.cardId === 'relief_track')).toBe(true);
  });
});
