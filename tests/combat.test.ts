import { describe, it, expect } from 'vitest';
import { game, battle, giveEvidence } from './helpers';
import { findCombos, allCombos } from '../src/systems/combat/synergy';

describe('Resonance Engine — Reality Weaving', () => {
  it('the same card behaves differently in each reality', () => {
    const g = game();
    const k = battle(g, 'kr7_patrol', ['synapse_spike']);
    k.playCard('t0');
    const kasumiDamage = 60 - k.s.enemy.hp;

    const g2 = game();
    const v = battle(g2, 'kr7_patrol', ['synapse_spike']);
    v.switchReality();
    v.playCard('t0');
    const veilDamage = 60 - v.s.enemy.hp;
    // Kasumi: 5 x2 vs Cybernetic (=10). Veil: 3 dmg, and the wisp resists Volt (x0.5).
    expect(kasumiDamage).toBe(12); // 5 x2 vs Cybernetic, x1.15 hidden-weakness anomaly
    expect(veilDamage).toBe(2);
  });

  it('switching reality costs resonance and changes enemy traits', () => {
    const g = game();
    const e = battle(g, 'hollow_king');
    const r0 = e.s.player.resonance;
    expect(e.s.reality).toBe('veil');
    expect(e.switchReality()).toBe(true);
    expect(e.s.reality).toBe('kasumi');
    expect(e.s.player.resonance).toBe(r0 - 1);
    expect(e.traits().damageTakenMult).toBe(0.7);
  });

  it('Ember is absorbed by the Hollow King in the Veil but harms him in Kasumi-9', () => {
    const g = game();
    const e = battle(g, 'hollow_king', ['neon_cinder', 'neon_cinder']);
    e.s.enemy.hp = 100;
    e.playCard('t0');
    expect(e.s.enemy.hp).toBeGreaterThan(100);
    e.switchReality();
    const before = e.s.enemy.hp;
    e.playCard('t1');
    expect(e.s.enemy.hp).toBeLessThan(before);
  });
});

describe('Resonance Engine — combinations', () => {
  it('registry lookups are order independent and reality-aware', () => {
    expect(findCombos('ember', 'frost', 'kasumi').map((c) => c.id)).toEqual(['shattering_nova']);
    expect(findCombos('frost', 'ember', 'kasumi').map((c) => c.id)).toEqual(['shattering_nova']);
    expect(findCombos('ember', 'volt', 'kasumi').map((c) => c.id)).toEqual(['overclock_flare']);
    expect(findCombos('ember', 'volt', 'veil').map((c) => c.id).sort()).toEqual(['ghostfire_lattice', 'overclock_flare']);
    expect(findCombos('ember', 'ember', 'kasumi')).toEqual([]);
    expect(allCombos().length).toBeGreaterThanOrEqual(9);
  });

  it('playing Ember then Frost triggers Shattering Nova and records it in the Codex', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['neon_cinder', 'stillwater_ward']);
    e.s.enemy.block = 20;
    e.playCard('t0');
    e.playCard('t1');
    expect(g.codex.combos).toContain('shattering_nova');
    expect(e.s.enemy.block).toBe(0);
    expect(e.s.combosThisBattle).toEqual(['shattering_nova']);
    expect(e.s.chain).toBeNull(); // consumed
  });
});

describe('Enemy AI', () => {
  it('charging intents queue their follow-up and interrupts cancel them', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol');
    e.s.hand = [];
    e.endTurn(); // scan_lock executes; next: pulse_charge
    expect(e.s.enemy.intent).toBe('pulse_charge');
    e.endTurn(); // charge executes; queue pulse_cannon
    expect(e.s.enemy.intent).toBe('pulse_cannon');
  });

  it('behaviour weakness: Frost during Pulse Charge staggers KR-7 and the cannon never fires', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', []);
    e.s.hand = [];
    e.endTurn();
    expect(e.s.enemy.intent).toBe('pulse_charge');
    const uid = 'x';
    e.s.cardIds[uid] = 'stillwater_ward';
    e.s.hand = [uid];
    e.playCard(uid);
    expect(e.s.enemy.intentCancelled).toBe(true);
    expect(e.s.enemy.statuses.staggered).toBe(1);
    expect(g.archive.enemies.kr7_warden.behaviour).toBe('confirmed');
    const hp = e.s.player.hp;
    e.endTurn();
    expect(e.s.enemy.intent).not.toBe('pulse_cannon');
    expect(e.s.player.hp).toBe(hp);
  });

  it('boss changes phase below its threshold and starts regenerating', () => {
    const g = game();
    const e = battle(g, 'hollow_king');
    e.s.hand = [];
    e.s.enemy.hp = 60; // < 55% of 125
    e.endTurn();
    expect(e.s.enemy.phase).toBe('burning');
    const hp = e.s.enemy.hp;
    e.s.enemy.intentCancelled = true;
    e.endTurn();
    expect(e.s.enemy.hp).toBe(hp + 7);
  });

  it('Preserve halts memory-burning regeneration', () => {
    const g = game();
    const e = battle(g, 'hollow_king', ['stillwater_ward']);
    e.s.enemy.phase = 'burning';
    e.playCard('t0');
    const hp = e.s.enemy.hp;
    e.s.enemy.intentCancelled = true;
    e.endTurn();
    expect(e.s.enemy.hp).toBe(hp);
  });
});

describe('Defeat and victory', () => {
  it('victory when enemy hp reaches 0', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['synapse_spike']);
    e.s.enemy.hp = 3;
    e.playCard('t0');
    expect(e.s.outcome).toBe('victory');
  });

  it('cannot play cards without resonance', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['neon_cinder']);
    e.s.player.resonance = 0;
    expect(e.playCard('t0')).toBe(false);
  });

  it('origin evidence absent: the fracture action does not exist', () => {
    const g = game();
    const e = battle(g, 'hollow_king');
    expect(e.originActions().fracture).toBeNull();
    giveEvidence(g, 'memorial_wall', 'king_true_name', 'king_hesitates');
    expect(e.originActions().fracture).not.toBeNull();
  });
});
