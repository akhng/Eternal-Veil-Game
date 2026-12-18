import { describe, it, expect } from 'vitest';
import { game, giveEvidence } from './helpers';
import { smartBattle } from './smartbot';
import { CombatEngine } from '../src/systems/combat/CombatEngine';
import { Session } from '../src/game/Session';
import { MemoryStorage } from '../src/core/save';
import { recordEvidence } from '../src/systems/archive';
import { GAMBITS } from '../src/data/minigames';
import { SPEAKERS } from '../src/data/world';

const ALL_EVIDENCE = ['tear_tithe', 'mourning_decree', 'bells_rung_backwards', 'nerissa_verse', 'tsukishiro_claim', 'empress_hides_face'];

function scene(s: Session, poi: string) {
  const a = s.poiAction(poi);
  if (a.type === 'travel') { s.markVisited(poi); s.doTravel(a.world, a.zone); return; }
  if (a.type !== 'scene') throw new Error(`Expected scene at ${poi}, got ${a.type}`);
  s.markVisited(poi);
  s.completeScene(a.scene);
  if (a.then?.type === 'travel') s.doTravel(a.then.world, a.then.zone);
}

describe('Phase 3 — The Drowned Kingdom', () => {
  it('both drowned enemies are beatable informed and uninformed', () => {
    for (const enc of ['tide_wraith_shoal', 'drowned_empress']) {
      const res = { informed: 0, uninformed: 0 };
      for (let i = 0; i < 10; i++) {
        for (const informed of [true, false]) {
          const g = game(400 + i);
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

  it('the wraith gambit is well formed', () => {
    const g = GAMBITS.tide_wraith_shoal;
    expect(g).toBeDefined();
    expect(SPEAKERS[g.npc]).toBeDefined();
    for (const r of g.rounds) expect(r.options.filter((o) => o.good).length).toBe(1);
  });

  it('headless walk: portal → blood awakened → puzzle → Reawakening → the Heiress joins', () => {
    const s = new Session(new MemoryStorage(), true, 4242);
    s.state.flags.hollow_king_defeated = true;
    s.state.player.level = 4; s.state.player.maxHpBase = 74;
    s.doTravel('kasumi', 'synapse_exchange');
    const ids = s.pois().map((p) => p.id);
    expect(ids).toContain('salt_tear');
    expect(ids).toContain('unclaimed_policy');
    expect(ids).not.toContain('private_booth');

    scene(s, 'unclaimed_policy');
    expect(s.state.archive.evidence.tsukishiro_claim).toBeTruthy();

    const before = s.state.deck.filter((c) => c.cardId === 'heartprice').length;
    scene(s, 'salt_tear');
    expect(s.state.location.zone).toBe('drowned_kingdom');
    expect(s.state.deck.filter((c) => c.cardId === 'heartprice').length).toBe(before + 2);
    expect(s.state.flags.awakened_blood).toBe(true);

    scene(s, 'nerissa');
    expect(s.state.archive.evidence.nerissa_verse).toBeTruthy();
    scene(s, 'nerissa');
    expect(s.state.archive.evidence.tear_tithe).toBeTruthy();
    scene(s, 'drowned_mosaic');
    expect(s.state.archive.evidence.mourning_decree).toBeTruthy();

    const pz = s.poiAction('tide_bells');
    expect(pz.type).toBe('puzzle');
    s.completePuzzle('tide_bells');
    s.completeScene('tide_bells_solved');
    expect(s.state.archive.evidence.bells_rung_backwards).toBeTruthy();
    expect(s.poiAction('tide_bells').type).toBe('scene');

    // The wraith's mini-game is optional; its evidence is also available from Nerissa.
    expect(s.poiAction('tide_wraith').type).toBe('encounter');

    // The behaviour clue is normally observed in the fight (or sniffed by Mochi).
    recordEvidence(s.state, 'empress_hides_face');
    expect(s.poiAction('sunken_throne').type).toBe('encounter');
    let resolved = false;
    for (let attempt = 0; attempt < 6 && !resolved; attempt++) {
      const e = s.startEncounter('drowned_empress');
      const out = smartBattle(e, true);
      const r = s.concludeCombat();
      if (r.pending) {
        const l = s.finishLoot();
        if (l.scene) s.completeScene(l.scene);
      }
      resolved = out === 'resolved';
    }
    expect(resolved).toBe(true);
    expect(s.state.flags.drowned_empress_defeated).toBe(true);
    expect(s.state.flags.drowned_empress_remembered).toBe(true);
    expect(JSON.stringify(s.state)).toContain('aspect_sorrow');
    expect(s.pois().map((p) => p.id)).not.toContain('sunken_throne');
    scene(s, 'low_tide');
    scene(s, 'nerissa');
    expect(s.state.companions.recruited).toContain('nerissa');

    scene(s, 'drowned_return');
    expect(s.state.location.zone).toBe('synapse_exchange');
    scene(s, 'private_booth');
    expect(s.state.flags.met_heiress).toBe(true);
    scene(s, 'private_booth');
    expect(s.state.companions.recruited).toContain('heiress');
  });
});
