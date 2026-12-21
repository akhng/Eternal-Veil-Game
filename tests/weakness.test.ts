import { describe, it, expect } from 'vitest';
import { game, battle, giveEvidence } from './helpers';
import { intelView } from '../src/systems/combat/weakness';
import { ENEMIES } from '../src/data/enemies';

describe('Fourfold Weakness Matrix', () => {
  it('Layer I surface: visual clue visible immediately, confirmed by hitting', () => {
    const g = game();
    const v0 = intelView(g, ENEMIES.kr7_warden);
    expect(v0.surface.clue).toMatch(/too hot/);
    expect(v0.surface.element).toBeUndefined();
    const e = battle(g, 'kr7_patrol', ['neon_cinder']);
    e.playCard('t0');
    expect(60 - e.s.enemy.hp).toBe(Math.round(7 * 1.3)); // 6 + 1 knuckles power, x1.3
    expect(intelView(g, ENEMIES.kr7_warden).surface.element).toBe('ember');
  });

  it('Layer III primary stays hidden without evidence: anomaly only', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['synapse_spike']);
    e.playCard('t0');
    expect(60 - e.s.enemy.hp).toBe(Math.round(10 * 1.15));
    expect(g.archive.enemies.kr7_warden.primary).toBe('suspected');
    expect(intelView(g, ENEMIES.kr7_warden).primary.element).toBeUndefined();
  });

  it('Layer III primary: full effect and confirmation once evidence is earned', () => {
    const g = game();
    giveEvidence(g, 'kr7_firmware');
    expect(g.archive.enemies.kr7_warden.primary).toBe('suspected');
    const e = battle(g, 'kr7_patrol', ['synapse_spike']);
    e.playCard('t0');
    expect(60 - e.s.enemy.hp).toBe(16);
    expect(g.archive.enemies.kr7_warden.primary).toBe('confirmed');
    expect(e.s.enemy.statuses.exposed).toBe(1);
  });

  it('Layer IV origin: requires all evidence, the right reality, hp threshold and a Frost card', () => {
    const g = game();
    giveEvidence(g, 'memorial_wall', 'king_true_name');
    const e = battle(g, 'hollow_king', ['stillwater_ward', 'neon_cinder']);
    // Chilling him in the Veil produces the final observation.
    e.playCard('t0');
    expect(g.archive.evidence.king_hesitates).toBeTruthy();
    let a = e.originActions().fracture!;
    expect(a.ready).toBe(false);
    expect(a.reason).toMatch(/below 70%/);
    e.s.enemy.hp = 80;
    a = e.originActions().fracture!;
    expect(a.reason).toMatch(/Frost card/);
    e.s.cardIds.f = 'stillwater_ward';
    e.s.hand.push('f');
    expect(e.originActions().fracture!.ready).toBe(true);
    expect(e.fracture()).toBe(true);
    expect(g.archive.enemies.hollow_king.origin).toBe('confirmed');
    expect(e.s.enemy.resistRemoved).toContain('ember');
    // Ember no longer heals him.
    const hp = e.s.enemy.hp;
    e.playCard('t1');
    expect(e.s.enemy.hp).toBeLessThan(hp);
    // Resolution appears below 35%.
    expect(e.originActions().resolve!.ready).toBe(false);
    e.s.enemy.hp = 40;
    expect(e.resolve()).toBe(true);
    expect(e.s.outcome).toBe('resolved');
  });

  it('bosses are beatable without discovering every weakness', () => {
    const g = game();
    const e = battle(g, 'hollow_king', ['stillwater_ward']);
    e.s.enemy.hp = 4;
    e.playCard('t0');
    expect(e.s.outcome).toBe('victory');
    expect(g.archive.enemies.hollow_king.origin).not.toBe('confirmed');
  });

  it('every enemy profile is complete and data-driven', () => {
    for (const def of Object.values(ENEMIES)) {
      const layers = def.weaknesses.map((w) => w.layer);
      expect(layers).toEqual(expect.arrayContaining(['surface', 'behaviour', 'primary']));
      expect(def.origin).toBeDefined();
      expect(def.visualClues.length).toBeGreaterThan(0);
      expect(def.narrativeClues.length).toBeGreaterThan(0);
      expect(def.discoveryConditions.length).toBe(4);
      for (const ph of def.phases) for (const i of ph.pattern) expect(def.intents[i]).toBeDefined();
    }
  });
});
