import { describe, it, expect } from 'vitest';
import { game, battle } from './helpers';

// Card hints on the battle screen ("GREAT MATCH", "WEAK", "HEALS IT") only use what the
// player has already discovered, and reading them never changes what the player knows.
describe('Battle hints (CombatEngine.hitHint)', () => {
  it('shows nothing before a weakness is found, then GREAT MATCH once it is confirmed', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['neon_cinder', 'neon_cinder']);
    expect(e.hitHint('t0')).toBeNull();
    expect(g.archive.enemies.kr7_warden.surface).toBe('unknown'); // pure: no discovery from looking
    e.playCard('t0');                                              // hitting with Warmth confirms it
    expect(g.archive.enemies.kr7_warden.surface).toBe('confirmed');
    expect(e.hitHint('t1')).toBe('strong');
  });

  it('never hints a hidden (secret) weakness', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['synapse_spike']);
    expect(e.hitHint('t0')).toBeNull();
    expect(g.archive.enemies.kr7_warden.primary).toBe('unknown');
  });

  it('cards that deal no damage have no hint', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['stillwater_ward']);
    expect(e.hitHint('t0')).toBeNull();
  });

  it('damage events carry the multiplier for the GREAT!/weak… pop-ups', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['neon_cinder']);
    const seen: number[] = [];
    e.bus = { emit: (ev: any) => { if (ev.type === 'damage' && ev.target === 'enemy') seen.push(ev.mult); }, on: () => () => {} } as any;
    e.playCard('t0');
    expect(seen[0]).toBeCloseTo(1.3);
  });
});
