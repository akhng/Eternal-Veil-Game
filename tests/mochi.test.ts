import { describe, it, expect } from 'vitest';
import { game, battle } from './helpers';
import { MOCHI_ABILITIES } from '../src/data/mochi';
import { CHARACTERS } from '../src/data/characters';
import { canBecomeRomantic, applyRelationship } from '../src/systems/relationships';

describe('Mochi — permanent companion invariants', () => {
  it('Loyal Guardian saves the player once per battle', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol');
    e.s.player.hp = 3;
    e.s.player.block = 0;
    e.damagePlayer(50, 'test');
    expect(e.s.player.hp).toBe(1);
    expect(e.s.player.block).toBe(12);
    expect(e.s.outcome).toBeNull();
    e.s.player.block = 0;
    e.damagePlayer(50, 'test');
    expect(e.s.outcome).toBe('defeat');
  });

  it('Mochi has no hp and stays in the party after a defeat', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol');
    expect((e.s.mochi as any).hp).toBeUndefined();
    e.s.mochi.guardianUsed = true;
    e.damagePlayer(999, 'test');
    expect(e.s.outcome).toBe('defeat');
    expect(g.companions.recruited).toContain('mochi');
  });

  it('Mochi is never romanceable', () => {
    const g = game();
    expect(CHARACTERS.mochi.romanceOpen).toBe(false);
    applyRelationship(g, 'mochi', { trust: 999, attachment: 999 });
    expect(canBecomeRomantic(g, 'mochi')).toBe(false);
    expect(g.relationships.mochi).toBeUndefined();
  });

  it('Lucky Sniff reveals intents and finds the enemy\'s hidden clue', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol');
    e.s.mochi.gauge = 1;
    expect(e.useMochi('lucky_sniff')).toBe(true);
    expect(e.s.revealed).toBe(2);
    expect(g.archive.evidence.kr7_firmware).toBeTruthy();
    expect(e.previewIntents(2).map((i) => i.id)).toEqual(['pulse_charge', 'pulse_cannon']);
  });

  it('Reality Paws switches for free once per battle; gauge is enforced', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol');
    e.s.mochi.gauge = 0;
    expect(e.useMochi('reality_paws')).toBe(false);
    e.s.mochi.gauge = 3;
    const res = e.s.player.resonance;
    expect(e.useMochi('reality_paws')).toBe(true);
    expect(e.s.reality).toBe('veil');
    expect(e.s.player.resonance).toBe(res);
    expect(e.useMochi('reality_paws')).toBe(false);
  });

  it('Cheeky Distraction drains a charge; locked abilities stay locked', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol');
    e.s.enemy.intent = 'pulse_charge';
    e.s.mochi.gauge = 3;
    e.useMochi('cheeky_distraction');
    expect(e.s.enemy.intentCancelled).toBe(true);
    expect(e.mochiAvailable('ultimate_cuteness').ok).toBe(false);
    expect(MOCHI_ABILITIES.ultimate_cuteness.unlockLevel).toBeGreaterThan(1);
  });
});
