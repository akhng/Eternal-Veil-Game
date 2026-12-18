import { describe, it, expect } from 'vitest';
import { game, giveEvidence } from './helpers';
import { smartBattle } from './smartbot';
import { CombatEngine } from '../src/systems/combat/CombatEngine';
import { Session } from '../src/game/Session';
import { MemoryStorage } from '../src/core/save';
import { recordEvidence } from '../src/systems/archive';

const ALL_EVIDENCE = ['moth_signal', 'dimming_star', 'constellation_chart', 'orion_testimony', 'lumi_last_stream', 'starborn_fear'];

function runScene(s: Session, poi: string) {
  const a = s.poiAction(poi);
  if (a.type === 'travel') { s.markVisited(poi); s.doTravel(a.world, a.zone); return; }
  if (a.type !== 'scene') throw new Error(`Expected scene at ${poi}, got ${a.type}`);
  s.markVisited(poi);
  s.completeScene(a.scene);
  if (a.then?.type === 'travel') s.doTravel(a.then.world, a.then.zone);
}

describe('Phase 3 — Astral Dominion realm (headless)', () => {
  it('both Dominion enemies are beatable informed and uninformed', () => {
    for (const enc of ['star_moth_swarm', 'the_starborn']) {
      const res = { informed: 0, uninformed: 0 };
      for (let i = 0; i < 10; i++) {
        for (const informed of [true, false]) {
          const g = game(500 + i);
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

  it('walk: Spire → skylight (Radiance) → orrery → Starborn resolved → Influencer and Orion join', () => {
    const s = new Session(new MemoryStorage(), true, 4242);
    s.state.flags.hollow_king_defeated = true;
    s.state.flags.mother_of_roots_defeated = true;
    s.state.flags.architect_defeated = true;
    s.state.player.level = 4; s.state.player.maxHpBase = 74;
    s.doTravel('kasumi', 'aether_spire');

    // Kasumi-9 clue and the Influencer is not here yet.
    runScene(s, 'stream_shrine');
    expect(s.state.archive.evidence.lumi_last_stream).toBeTruthy();
    expect(s.pois().map((p) => p.id)).not.toContain('green_room');

    // Entry: Radiance awakens.
    const before = s.state.deck.filter((c) => c.cardId === 'truthlight').length;
    runScene(s, 'astral_skylight');
    expect(s.state.location.zone).toBe('astral_dominion');
    expect(s.state.deck.filter((c) => c.cardId === 'truthlight').length).toBe(before + 2);
    expect(s.state.flags.awakened_radiance).toBe(true);

    // Orion, the Dim Star, the Orrery.
    runScene(s, 'orion');
    expect(s.state.flags.met_orion).toBe(true);
    expect(s.state.archive.evidence.orion_testimony).toBeTruthy();
    runScene(s, 'orion');
    expect(s.state.archive.evidence.moth_signal).toBeTruthy();
    runScene(s, 'dim_star');
    expect(s.state.archive.evidence.dimming_star).toBeTruthy();
    const pz = s.poiAction('star_orrery');
    expect(pz.type).toBe('puzzle');
    s.completePuzzle('star_orrery');
    s.completeScene('star_orrery_solved');
    expect(s.state.archive.evidence.constellation_chart).toBeTruthy();
    expect(s.poiAction('star_orrery').type).toBe('scene');

    // The standard encounter offers its echoDeduction.
    const mothAct = s.poiAction('star_moth');
    expect(mothAct.type).toBe('encounter');
    if (mothAct.type === 'encounter') expect(mothAct.minigame?.type).toBe('echoDeduction');

    // Boss: what she fears (normally learned in a first fight or from Mochi).
    recordEvidence(s.state, 'starborn_fear');
    expect(s.poiAction('starlit_throne').type).toBe('encounter');
    let resolved = false;
    for (let attempt = 0; attempt < 6 && !resolved; attempt++) {
      const e = s.startEncounter('the_starborn', ['court_ranked']);
      const out = smartBattle(e, true);
      const r = s.concludeCombat();
      if (r.outcome === 'resolved') {
        resolved = true;
        const l = s.finishLoot();
        expect(l.scene).toBe('starborn_remembered_scene');
        s.completeScene(l.scene!);
      } else if (r.pending) {
        const l = s.finishLoot();
        if (l.scene) s.completeScene(l.scene);
      }
      expect(['victory', 'resolved', 'defeat', 'timeout']).toContain(out);
    }
    expect(resolved).toBe(true);
    expect(s.state.flags.starborn_defeated).toBe(true);
    expect(s.state.flags.starborn_remembered).toBe(true);
    expect(s.state.aspects).toContain('aspect_truth');
    expect(s.pois().map((p) => p.id)).not.toContain('starlit_throne');

    // Orion joins; the new constellation completes his quest's last step.
    runScene(s, 'orion');
    expect(s.state.companions.recruited).toContain('orion');
    runScene(s, 'new_constellation');
    expect(s.state.flags.orion_named_star).toBe(true);

    // Back to the Spire: the Influencer is there.
    runScene(s, 'astral_return');
    expect(s.state.location.zone).toBe('aether_spire');
    expect(s.pois().map((p) => p.id)).toContain('green_room');
    runScene(s, 'green_room');
    expect(s.state.flags.met_influencer).toBe(true);
    runScene(s, 'green_room');
    expect(s.state.flags.influencer_joined).toBe(true);
    expect(s.state.companions.recruited).toContain('influencer');
    expect(s.state.deck.some((c) => c.cardId === 'lumi_go_live')).toBe(true);
  });
});
