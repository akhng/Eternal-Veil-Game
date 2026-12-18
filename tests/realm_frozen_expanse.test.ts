import { describe, it, expect } from 'vitest';
import { game, giveEvidence } from './helpers';
import { smartBattle } from './smartbot';
import { CombatEngine } from '../src/systems/combat/CombatEngine';
import { Session } from '../src/game/Session';
import { MemoryStorage } from '../src/core/save';
import { PUZZLES, checkPuzzle } from '../src/data/puzzles';

const ALL_EVIDENCE = ['sentinel_winding', 'kept_moment', 'isolde_vow', 'okabe_ticket', 'witness_vigil'];

function runScene(s: Session, poi: string) {
  const a = s.poiAction(poi);
  if (a.type === 'travel') { s.markVisited(poi); s.doTravel(a.world, a.zone); return; }
  if (a.type !== 'scene') throw new Error(`Expected scene at ${poi}, got ${a.type}`);
  s.markVisited(poi);
  s.completeScene(a.scene);
  if (a.then?.type === 'travel') s.doTravel(a.then.world, a.then.zone);
}

describe('Phase 3 — The Frozen Expanse (headless)', () => {
  it('both Expanse enemies are beatable informed and uninformed', () => {
    for (const enc of ['rime_sentinel_watch', 'eternal_witness']) {
      const res = { informed: 0, uninformed: 0 };
      for (let i = 0; i < 10; i++) {
        for (const informed of [true, false]) {
          const g = game(600 + i);
          g.player.level = 4; g.player.maxHpBase = 74;
          if (informed) giveEvidence(g, ...ALL_EVIDENCE);
          const e = CombatEngine.start(g, enc, [], 11 + i);
          const out = smartBattle(e, informed);
          if (out === 'victory' || out === 'resolved') res[informed ? 'informed' : 'uninformed']++;
        }
      }
      console.log(enc, res);
      expect(res.informed, enc).toBeGreaterThanOrEqual(9);
      expect(res.uninformed, enc).toBeGreaterThanOrEqual(5);
    }
  });

  it('walk: Spire tear → awaken Aether → puzzle → resolve the Witness → meet and recruit the Timekeeper', () => {
    const s = new Session(new MemoryStorage(), true, 2026);
    s.state.player.level = 4; s.state.player.maxHpBase = 74;
    // Spire prerequisites: three bosses down (opens the maglev to the Spire).
    s.state.flags.hollow_king_defeated = true;
    s.state.flags.mother_of_roots_defeated = true;
    s.state.flags.architect_defeated = true;
    s.doTravel('kasumi', 'aether_spire');

    // Kasumi-9 clue and the tear into the Expanse.
    expect(s.pois().map((p) => p.id)).not.toContain('clock_stall');
    runScene(s, 'stopped_clocks_window');
    expect(s.state.archive.evidence.okabe_ticket).toBeTruthy();
    const clocksBefore = s.state.deck.filter((c) => c.cardId === 'stopped_clock').length;
    runScene(s, 'rime_tear');
    expect(s.state.location).toMatchObject({ world: 'veil', zone: 'frozen_expanse' });
    expect(s.state.deck.filter((c) => c.cardId === 'stopped_clock').length).toBe(clocksBefore + 2);
    expect(s.state.flags.awakened_aether).toBe(true);

    // Isolde and the discovery POI.
    runScene(s, 'isolde');
    expect(s.state.archive.evidence.isolde_vow).toBeTruthy();
    runScene(s, 'frozen_footprints');
    expect(s.state.archive.evidence.sentinel_winding).toBeTruthy();

    // The environmental puzzle.
    const act = s.poiAction('unticking_clock');
    expect(act.type).toBe('puzzle');
    const pz = PUZZLES.unticking_clock;
    expect(checkPuzzle(pz, pz.solution)).toBe(true);
    s.completePuzzle('unticking_clock');
    s.completeScene(pz.solvedScene);
    expect(s.state.archive.evidence.kept_moment).toBeTruthy();
    expect(s.poiAction('unticking_clock')).toMatchObject({ type: 'scene', scene: 'unticking_clock_again' });

    // The standard encounter (mini-game optional; skip it).
    const enc = s.poiAction('rime_sentinel');
    expect(enc.type).toBe('encounter');
    s.completeMinigame({ encounter: 'rime_sentinel_watch' }, false);

    // The boss: the last origin clue comes from watching the fight.
    giveEvidence(s.state, 'witness_vigil');
    let resolved = false;
    for (let attempt = 0; attempt < 4 && !resolved; attempt++) {
      const e = s.startEncounter('eternal_witness');
      expect(e.s.enemy.statuses.chill ?? 0).toBeGreaterThan(0); // puzzle flag buff
      const out = smartBattle(e, true);
      const r = s.concludeCombat();
      if (out === 'resolved') resolved = true;
      if (r.pending) {
        r.pending.drops.forEach((_, i) => s.decideLoot(i, 'adventure'));
        const l = s.finishLoot();
        if (l.scene) s.completeScene(l.scene);
      }
    }
    expect(resolved).toBe(true);
    expect(s.state.flags.eternal_witness_defeated).toBe(true);
    expect(s.state.flags.eternal_witness_remembered).toBe(true);
    expect(s.state.aspects).toContain('aspect_time');
    expect(s.state.deck.some((c) => c.cardId === 'witness_last_tick')).toBe(true);
    expect(s.state.inventory.items.some((i) => i.templateId === 'unticking_heart')).toBe(true);
    expect(s.pois().map((p) => p.id)).not.toContain('witness_glacier');
    expect(s.pois().map((p) => p.id)).toContain('witness_rest');
    runScene(s, 'witness_rest');
    expect(s.state.flags.isolde_saw_thaw).toBe(true);

    // Isolde joins.
    runScene(s, 'isolde');
    expect(s.state.companions.recruited).toContain('isolde');

    // Back to Kasumi-9: the Timekeeper.
    runScene(s, 'expanse_return');
    expect(s.state.location.zone).toBe('aether_spire');
    expect(s.pois().map((p) => p.id)).toContain('clock_stall');
    runScene(s, 'clock_stall');
    expect(s.state.flags.met_timekeeper).toBe(true);
    expect(s.poiAction('clock_stall')).toMatchObject({ type: 'scene', scene: 'timekeeper_joins' });
    runScene(s, 'clock_stall');
    expect(s.state.companions.recruited).toContain('timekeeper');
    expect(s.poiAction('clock_stall')).toMatchObject({ type: 'scene', scene: 'timekeeper_again' });
  });
});
