import { describe, it, expect } from 'vitest';
import { Session } from '../src/game/Session';
import { MemoryStorage } from '../src/core/save';
import { playBattle } from './bot';
import { currentObjective } from '../src/systems/narrative';

function runScene(s: Session, poi: string) {
  const a = s.poiAction(poi);
  if (a.type === 'travel') { s.markVisited(poi); s.doTravel(a.world, a.zone); return; }
  if (a.type !== 'scene') throw new Error(`Expected scene at ${poi}, got ${a.type}`);
  s.markVisited(poi);
  s.completeScene(a.scene);
  if (a.then?.type === 'travel') s.doTravel(a.then.world, a.then.zone);
}

function lootAll(s: Session) {
  const p = s.state.pendingLoot!;
  p.drops.forEach((d, i) => s.decideLoot(i, d.kind === 'item' ? 'adventure' : 'adventure'));
  return s.finishLoot();
}

describe('Vertical slice — full gameplay loop (headless)', () => {
  it('explore → investigate → mini-game → battle → loot → story → cross worlds → boss → Reawakening', () => {
    const st = new MemoryStorage();
    const s = new Session(st, true, 1234);
    s.completeScene('intro');
    expect(currentObjective(s.state)).toMatch(/ECHO signal/);

    // Kasumi-9: investigate.
    runScene(s, 'memorial_wall');
    runScene(s, 'maintenance_tablet');
    expect(s.pois().map((p) => p.id)).not.toContain('veil_tear');

    // Encounter with an optional mini-game.
    const enc = s.poiAction('kr7');
    expect(enc.type).toBe('encounter');
    if (enc.type !== 'encounter') return;
    expect(enc.minigame?.type).toBe('neuralBreach');
    const { buffs } = s.completeMinigame({ encounter: 'kr7_patrol' }, true);
    expect(buffs).toEqual(['firewall_breached']);
    const kr7 = s.startEncounter('kr7_patrol', buffs);
    const out1 = playBattle(kr7, 'smart');
    expect(['victory', 'resolved']).toContain(out1);
    const r1 = s.concludeCombat();
    expect(r1.pending!.drops.length).toBeGreaterThan(0);
    const l1 = lootAll(s);
    expect(l1.scene).toBeTruthy();
    s.completeScene(l1.scene!);
    expect(s.state.flags.kr7_defeated).toBe(true);
    expect(s.state.flags.wisp_freed).toBe(true); // the smart bot found the Origin resolution

    // Cross into the Veil.
    runScene(s, 'veil_tear');
    expect(s.state.location.world).toBe('veil');
    expect(s.pois().map((p) => p.id)).toContain('wisp'); // K9 decision changed the Veil
    runScene(s, 'ash_statue');
    runScene(s, 'wisp');
    const mg = s.completeMinigame({ poi: 'ash_courtyard' }, true);
    s.completeScene(mg.scene!);
    expect(s.state.archive.evidence.king_true_name).toBeTruthy();

    // Boss.
    const boss = s.startEncounter('hollow_king');
    const out2 = playBattle(boss, 'smart');
    expect(out2).toBe('resolved');
    const r2 = s.concludeCombat();
    expect(r2.pending!.drops.some((d) => d.kind === 'item' && d.item.templateId === 'crown_unburnt')).toBe(true);
    const l2 = lootAll(s);
    s.completeScene(l2.scene!);
    expect(s.state.flags.hollow_king_remembered).toBe(true);
    expect(s.state.equipment.memoryRelic).not.toBeNull();
    expect(s.state.deck.some((c) => c.cardId === 'unburnt_name')).toBe(true);

    // Reawakening in Kasumi-9.
    runScene(s, 'return_tear');
    expect(s.state.location.world).toBe('kasumi');
    runScene(s, 'cafe');
    expect(s.state.relationships.gentleman.stage).toBe('recognition');
    expect(s.state.companions.recruited).toContain('mochi');

    // Progress persists after a restart.
    const again = new Session(st);
    expect(again.state.flags.met_gentleman).toBe(true);
    expect(again.state.archive.evidence.memorial_wall).toBeTruthy();
  });

  it('skipping the mini-game and ignoring clues never blocks the adventure', () => {
    const s = new Session(new MemoryStorage(), true, 99);
    s.completeScene('intro');
    s.completeMinigame({ encounter: 'kr7_patrol' }, false);
    let wins = 0;
    for (let attempt = 0; attempt < 5 && !s.state.flags.kr7_defeated; attempt++) {
      const e = s.startEncounter('kr7_patrol');
      playBattle(e, 'naive');
      const r = s.concludeCombat();
      if (r.pending) { wins++; const l = lootAll(s); s.completeScene(l.scene!); }
    }
    expect(wins).toBe(1);
    expect(s.pois().map((p) => p.id)).toContain('veil_tear');
  });

  it('a defeated boss can be re-challenged (clues are never permanently missable)', () => {
    const s = new Session(new MemoryStorage(), true, 5);
    s.state.flags.kr7_defeated = true;
    s.doTravel('veil', 'kingdom_of_ash');
    const e = s.startEncounter('hollow_king');
    e.s.enemy.hp = 1;
    e.damageEnemy(5, undefined);
    s.concludeCombat();
    s.finishLoot();
    expect(s.state.flags.hollow_king_defeated).toBe(true);
    expect(s.pois().map((p) => p.id)).toContain('throne');
    expect(s.poiAction('throne').type).toBe('encounter');
  });
});

describe('Balance (seeded simulations)', () => {
  it('a strategic player usually beats the boss; a naive one sometimes struggles', () => {
    const results = { informed: 0, uninformed: 0, naive: 0 };
    const hpLeft = { informed: 0, uninformed: 0, naive: 0 };
    const turns = { informed: 0, uninformed: 0, naive: 0 };
    for (let seed = 1; seed <= 20; seed++) {
      for (const style of ['informed', 'uninformed', 'naive'] as const) {
        const s = new Session(new MemoryStorage(), true, seed);
        s.state.flags.kr7_defeated = true;
        if (style === 'informed') ['ash_inscription', 'memorial_wall', 'king_true_name'].forEach((id) => (s.state.archive.evidence[id] = { at: 0 }));
        const e = s.startEncounter('hollow_king');
        const o = playBattle(e, style === 'naive' ? 'naive' : 'smart');
        if (o === 'victory' || o === 'resolved') results[style]++;
        hpLeft[style] += Math.max(0, e.s.player.hp) / e.s.player.maxHp / 20;
        turns[style] += e.s.turn / 20;
      }
    }
    console.log('Boss win rate /20 —', JSON.stringify(results), 'avg hp left', JSON.stringify(hpLeft), 'avg turns', JSON.stringify(turns));
    expect(results.informed).toBeGreaterThanOrEqual(18);         // understanding is rewarded
    expect(results.uninformed).toBeGreaterThanOrEqual(10);       // beatable without hidden weaknesses
    expect(results.informed).toBeGreaterThanOrEqual(results.uninformed);
  });
});
