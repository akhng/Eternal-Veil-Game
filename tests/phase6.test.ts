import { describe, it, expect } from 'vitest';
import { game } from './helpers';
import { CombatEngine } from '../src/systems/combat/CombatEngine';
import { ENEMIES } from '../src/data/enemies';
import { ENCOUNTERS } from '../src/data/world';
import { composeBar, MOODS, type Mood } from '../src/audio/music';
import { newGame } from '../src/core/state';

describe('Phase 6 — Lucky Sniff preview is exact (QA defect fixed)', () => {
  it('the preview matches what the enemy actually does, including a phase change at the turn boundary', () => {
    let checked = 0;
    for (const enc of Object.values(ENCOUNTERS)) {
      const def = ENEMIES[enc.enemy];
      if (def.phases.length < 2) continue;
      const g = game(5);
      g.player.maxHpBase = 999;
      const e = CombatEngine.start(g, enc.id, [], 3);
      e.s.player.hp = e.s.player.maxHp = 999;
      // Drop the enemy just under its second phase threshold, mid-turn.
      e.s.enemy.hp = Math.floor(e.s.enemy.maxHp * def.phases[1].hpBelow) - 1;
      const preview = e.previewIntents(2).map((i) => i.id);
      e.endTurn();
      if (e.s.outcome) continue;
      expect(e.s.enemy.phase, def.id).toBe(def.phases[1].id);
      expect(e.s.enemy.intent, def.id).toBe(preview[0]);
      checked++;
    }
    expect(checked).toBeGreaterThanOrEqual(7); // every multi-phase boss
  });

  it('the preview over several turns matches reality on every enemy', () => {
    for (const enc of Object.values(ENCOUNTERS)) {
      const g = game(6);
      const e = CombatEngine.start(g, enc.id, [], 4);
      e.s.player.hp = e.s.player.maxHp = 999;
      e.s.enemy.hp = e.s.enemy.maxHp = 9999; // no phase changes in this test
      const preview = e.previewIntents(3).map((i) => i.id);
      const actual: string[] = [];
      for (let t = 0; t < 3 && !e.s.outcome; t++) { e.endTurn(); actual.push(e.s.enemy.intent); }
      expect(actual, enc.id).toEqual(preview.slice(0, actual.length));
    }
  });
});

describe('Phase 6 — generative music', () => {
  it('is deterministic, in the audible range, and differs by mood and bar', () => {
    for (const mood of Object.keys(MOODS) as Mood[]) {
      const a = composeBar(mood, 7);
      expect(composeBar(mood, 7)).toEqual(a);
      for (const n of a) {
        expect(n.freq).toBeGreaterThan(40);
        expect(n.freq).toBeLessThan(2000);
        expect(n.beat).toBeGreaterThanOrEqual(0);
        expect(n.beat).toBeLessThan(4);
      }
      expect(a.filter((n) => n.voice === 'bass').length).toBeGreaterThan(0);
    }
    const bars = (m: Mood) => Array.from({ length: 16 }, (_, i) => JSON.stringify(composeBar(m, i)));
    expect(new Set(bars('veil')).size).toBeGreaterThan(8);
    const leads = (m: Mood) => Array.from({ length: 32 }, (_, i) => composeBar(m, i).filter((n) => n.voice === 'lead').length).reduce((x, y) => x + y, 0);
    expect(leads('combat')).toBeGreaterThan(leads('veil'));
  });
});

describe('Phase 6 — settings', () => {
  it('a new game has every accessibility and audio setting with safe defaults', () => {
    const s = newGame(1).settings;
    expect(s).toMatchObject({ textScale: 1, highContrast: false, colourAssist: false, music: true, audio: true, reducedMotion: false });
  });
});
