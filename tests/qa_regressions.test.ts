import { describe, it, expect } from 'vitest';
import { game, battle } from './helpers';
import { Session } from '../src/game/Session';
import { MemoryStorage } from '../src/core/save';

// Regressions for defects found by the QA review.
describe('QA regressions', () => {
  it('Volt in the Veil during Crown Kindling staggers the King and confirms the Behaviour layer', () => {
    const g = game();
    const e = battle(g, 'hollow_king', ['synapse_spike']);
    e.s.enemy.intent = 'crown_kindling';
    e.playCard('t0');
    expect(e.s.enemy.intentCancelled).toBe(true);
    expect(e.s.enemy.statuses.staggered).toBe(1);
    expect(g.archive.enemies.hollow_king.behaviour).toBe('confirmed');
  });

  it('Loyal Guardian block survives into the next player turn', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol');
    e.s.hand = [];
    e.s.player.hp = 3;
    e.s.player.block = 0;
    e.endTurn();
    expect(e.s.player.hp).toBe(1);
    expect(e.s.player.block).toBe(12);
  });

  it('boss phases never regress when regeneration pushes HP back up', () => {
    const g = game();
    const e = battle(g, 'hollow_king');
    e.s.hand = [];
    e.s.enemy.hp = 66;
    e.s.enemy.intentCancelled = true;
    e.endTurn();
    expect(e.s.enemy.phase).toBe('burning');
    for (let i = 0; i < 3; i++) { e.s.enemy.intentCancelled = true; e.endTurn(); }
    expect(e.s.enemy.hp).toBeGreaterThan(125 * 0.55);
    expect(e.s.enemy.phase).toBe('burning');
  });

  it('after a normal KR-7 victory, KR-7 can be re-engaged so the wisp clue stays reachable', () => {
    const s = new Session(new MemoryStorage(), true, 3);
    const e = s.startEncounter('kr7_patrol');
    e.s.enemy.hp = 1;
    e.damageEnemy(5, undefined);
    s.concludeCombat();
    s.finishLoot();
    expect(s.state.flags.kr7_defeated).toBe(true);
    expect(s.pois().map((p) => p.id)).toContain('kr7');
    expect(s.pois().map((p) => p.id)).toContain('veil_tear');
    s.state.flags.wisp_freed = true;
    expect(s.pois().map((p) => p.id)).not.toContain('kr7');
  });

  it('a battle saved after its outcome can still be concluded on reload', () => {
    const st = new MemoryStorage();
    const a = new Session(st, true, 4);
    const e = a.startEncounter('kr7_patrol');
    e.s.enemy.hp = 1;
    e.damageEnemy(5, undefined);
    a.save();
    const b = new Session(st);
    expect(b.combat?.s.outcome).toBe('victory');
    expect(b.concludeCombat().pending).not.toBeNull();
  });
});
