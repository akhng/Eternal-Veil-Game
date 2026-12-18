import { describe, it, expect } from 'vitest';
import { SaveSystem, MemoryStorage, migrate } from '../src/core/save';
import { newGame, SAVE_VERSION } from '../src/core/state';
import { Session } from '../src/game/Session';

describe('Save / load', () => {
  it('round-trips the full game state', () => {
    const st = new MemoryStorage();
    const s = new SaveSystem(st);
    const g = newGame(7);
    g.flags.kr7_defeated = true;
    g.archive.evidence.memorial_wall = { at: 1 };
    s.save(g);
    const { state } = s.load();
    expect(state!.flags.kr7_defeated).toBe(true);
    expect(state!.archive.evidence.memorial_wall).toBeTruthy();
    expect(state!.version).toBe(SAVE_VERSION);
  });

  it('recovers from a corrupt primary save using the backup', () => {
    const st = new MemoryStorage();
    const s = new SaveSystem(st);
    const g = newGame(7);
    g.flags.a = true;
    s.save(g);
    g.flags.b = true;
    s.save(g);
    s.corruptPrimaryForTest();
    const res = s.load();
    expect(res.recovered).toBe(true);
    expect(res.state!.flags.a).toBe(true);
  });

  it('migrates old save versions', () => {
    const old: any = newGame(1);
    old.version = 1;
    delete old.forge.crafted;
    delete old.mochi.discoveries;
    delete old.minigamesDone;
    const m = migrate(old);
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.forge.crafted).toEqual([]);
    expect(m.mochi.discoveries).toEqual([]);
    expect(m.minigamesDone).toEqual({});
  });

  it('an interrupted battle resumes after restart', () => {
    const st = new MemoryStorage();
    const a = new Session(st, true, 11);
    a.startEncounter('kr7_patrol');
    a.combat!.s.enemy.hp = 33;
    a.save();
    const b = new Session(st);
    expect(b.combat).not.toBeNull();
    expect(b.combat!.s.enemy.hp).toBe(33);
  });
});
