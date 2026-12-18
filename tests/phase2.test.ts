import { describe, it, expect } from 'vitest';
import { game, battle, giveEvidence } from './helpers';
import { smartBattle } from './smartbot';
import { CombatEngine } from '../src/systems/combat/CombatEngine';
import { Session } from '../src/game/Session';
import { MemoryStorage, migrate } from '../src/core/save';
import { recruit } from '../src/systems/narrative';
import { applyRelationship } from '../src/systems/relationships';
import { ELEMENTS } from '../src/data/elements';
import { CARDS, COMBOS } from '../src/data/cards';
import { computeStats } from '../src/systems/progression';
import { makeItem } from '../src/systems/loot';
import { equip } from '../src/systems/equipment';
import { createRng } from '../src/core/rng';
import { updateLivingTreasures } from '../src/systems/living';
import {
  checkDeduction, ringAngle, alignHit, alignError, newPursuit, pursuitMove, newGambit, gambitChoose, adjacent,
} from '../src/systems/minigames/logic';
import { DEDUCTIONS } from '../src/data/minigames';
import type { GambitDef } from '../src/data/minigames';

describe('Phase 2 — all eight elements', () => {
  it('every element has at least one playable card with both reality faces, and resonances', () => {
    for (const el of Object.keys(ELEMENTS)) {
      const cards = Object.values(CARDS).filter((c) => c.element === el);
      expect(cards.length, el).toBeGreaterThan(0);
      for (const c of cards) expect(c.faces.kasumi.effects.length && c.faces.veil.effects.length).toBeTruthy();
      expect(COMBOS.some((c) => c.elements.includes(el as any)), `${el} combo`).toBe(true);
    }
  });

  it('Blood pays HP but never kills; drain heals', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['heartprice']);
    e.s.player.hp = 2;
    e.playCard(e.s.hand[0]);
    expect(e.s.player.hp).toBe(1);
    e.switchReality();
    e.s.hand = ['x']; e.s.cardIds.x = 'heartprice';
    e.s.player.hp = 10; e.s.player.resonance = 5;
    e.playCard('x');
    expect(e.s.player.hp).toBeGreaterThan(10);
  });

  it('Void Disrupt makes the next block/heal fail', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['null_pocket']);
    e.s.enemy.intent = 'firewall';
    e.playCard(e.s.hand[0]);
    expect(e.s.enemy.statuses.disrupted).toBe(1);
    e.endTurn();
    expect(e.s.enemy.block).toBe(0);
    expect(e.s.enemy.statuses.disrupted).toBe(0);
  });

  it('Radiance reveals intents; Verdance Regrowth heals at the start of your turn', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['truthlight', 'pavement_bloom']);
    e.playCard(e.s.hand[0]);
    expect(e.s.revealed).toBeGreaterThanOrEqual(2);
    e.s.player.hp = 20;
    e.playCard(e.s.hand[0]);
    expect(e.s.player.statuses!.regrowth).toBe(2);
    const before = e.s.player.hp;
    e.s.enemy.intentCancelled = true;
    e.endTurn();
    expect(e.s.player.hp).toBe(before + 2);
    expect(e.s.player.statuses!.regrowth).toBe(1);
  });

  it('Aether Delay pushes the intent into next turn, but only once', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol', ['stopped_clock']);
    e.switchReality();
    const intent = e.s.enemy.intent;
    e.playCard(e.s.hand[0]);
    expect(e.s.enemy.intentCancelled).toBe(true);
    const hp = e.s.player.hp;
    e.endTurn();
    expect(e.s.player.hp).toBe(hp); // nothing happened this turn
    expect(e.s.enemy.intent).toBe(intent); // it comes back
    e.s.hand = ['y']; e.s.cardIds.y = 'stopped_clock'; e.s.player.resonance = 5;
    e.playCard('y');
    expect(e.s.enemy.intentCancelled).toBe(false); // cannot be delayed twice
  });
});

describe('Phase 2 — adaptive enemy AI', () => {
  it('an adaptive enemy blunts an element you lean on', () => {
    const g = game();
    const e = battle(g, 'thornling_grove', ['neon_cinder', 'neon_cinder', 'neon_cinder', 'neon_cinder', 'neon_cinder']);
    e.s.player.resonance = 10;
    const dmgs: number[] = [];
    for (const u of [...e.s.hand]) {
      const before = e.s.enemy.hp + e.s.enemy.block;
      e.playCard(u);
      dmgs.push(before - (e.s.enemy.hp + e.s.enemy.block));
    }
    expect(e.s.enemy.adapted).toContain('ember');
    expect(dmgs[4]).toBeLessThan(dmgs[0]);
  });
});

describe('Phase 2 — Mochi: all seven abilities', () => {
  it('Ultimate Cuteness is locked until the story (or level 6), then cancels the intent and heals', () => {
    const g = game();
    const e = battle(g, 'kr7_patrol');
    e.s.mochi.gauge = 3;
    expect(e.mochiAvailable('ultimate_cuteness').ok).toBe(false);
    g.flags.mochi_ultimate = true;
    e.s.player.hp = 20;
    expect(e.useMochi('ultimate_cuteness')).toBe(true);
    expect(e.s.enemy.intentCancelled).toBe(true);
    expect(e.s.player.hp).toBe(30);
    expect(e.mochiAvailable('ultimate_cuteness').ok).toBe(false); // once per battle
  });
});

describe('Phase 2 — companion combat', () => {
  it('a recruited companion joins battle with passive, ability, cooldown, signature combo and bond', () => {
    const g = game();
    const hpBefore = computeStats(g).maxHp;
    recruit(g, 'gentleman');
    expect(g.companions.active).toBe('gentleman');
    expect(g.deck.some((d) => d.cardId === 'hearth_and_home')).toBe(true);
    expect(computeStats(g).maxHp).toBe(hpBefore + 4);
    const e = CombatEngine.start(g, 'kr7_patrol', [], 3);
    expect(e.s.companion?.id).toBe('gentleman');
    const block = e.s.player.block;
    // Signature combination: Ember card, then the ability.
    e.s.hand = ['z']; e.s.cardIds.z = 'neon_cinder';
    e.playCard('z');
    const hp = e.s.enemy.hp;
    expect(e.useCompanion()).toBe(true);
    expect(e.s.player.block).toBe(block + 8);
    expect(e.s.enemy.hp).toBeLessThan(hp); // Crown of Hearths
    expect(e.s.companion!.combos).toBe(1);
    expect(e.companionAvailable().ok).toBe(false);
    e.endTurn(); e.endTurn(); e.endTurn();
    expect(e.companionAvailable().ok).toBe(true);
    // Bond upgrade at Trust (a friendship stage — no romance required).
    applyRelationship(g, 'gentleman', { trust: 10 });
    expect(e.companionBond()).toBe(true);
  });

  it('companions are never targeted and grow from battles fought together', () => {
    const s = new Session(new MemoryStorage(), true, 9);
    recruit(s.state, 'gentleman');
    const e = s.startEncounter('kr7_patrol');
    smartBattle(e);
    s.concludeCombat();
    expect(s.state.companionXp.gentleman).toBe(1);
    expect(s.setActiveCompanion(null)).toBe(true);
    expect(s.setActiveCompanion('mochi')).toBe(false);
  });
});

describe('Phase 2 — Living Treasures', () => {
  it('grow from play and awaken from story flags', () => {
    const g = game();
    const it = makeItem('mochis_promise', null, createRng(1), 'test');
    g.inventory.items.push(it);
    equip(g, it.uid);
    const e = battle(g, 'kr7_patrol');
    e.s.mochi.used = ['lucky_sniff', 'puppy_eyes', 'cheeky_distraction', 'magical_bark'];
    updateLivingTreasures(g, e.s);
    expect(it.level).toBe(2);
    g.flags.mochi_origin_known = true;
    const gauge = it.stats.mochiGauge ?? 0;
    const ev = updateLivingTreasures(g, null);
    expect(ev.length).toBe(1);
    expect(it.stats.mochiGauge).toBe(gauge + 1);
    expect(updateLivingTreasures(g, null).length).toBe(0); // only once
  });
});

describe('Phase 2/3 — mini-game rules', () => {
  it('Echo Deduction accepts the right pair in either order', () => {
    const d = DEDUCTIONS.whispering_stump;
    expect(checkDeduction(d, d.answer[1], d.answer[0])).toBe(true);
    expect(checkDeduction(d, 1, 3)).toBe(false);
  });
  it('Resonance Align hits only near the top', () => {
    expect(alignHit(ringAngle(0, 100, 5))).toBe(true);
    expect(alignHit(180)).toBe(false);
    expect(alignError(350)).toBe(10);
  });
  it('Shadow Pursuit can be won, and watchers end it', () => {
    let won = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const st = newPursuit(seed);
      for (let k = 0; k < 20 && !st.outcome; k++) {
        const opts = (['up', 'down', 'left', 'right'] as const).map((d) => {
          const nx = Math.max(0, Math.min(st.w - 1, st.player[0] + (d === 'left' ? -1 : d === 'right' ? 1 : 0)));
          const ny = Math.max(0, Math.min(st.h - 1, st.player[1] + (d === 'up' ? -1 : d === 'down' ? 1 : 0)));
          const lit = st.lit.some((l) => l[0] === nx && l[1] === ny);
          return { d, score: lit ? 99 : Math.abs(nx - st.target[0]) + Math.abs(ny - st.target[1]) };
        }).sort((a, b) => a.score - b.score);
        pursuitMove(st, opts[0].d);
      }
      if (st.outcome === 'caught') won++;
    }
    expect(won).toBeGreaterThan(15);
    const st = newPursuit(1);
    st.lit = [[0, st.h - 2]];
    pursuitMove(st, 'up');
    expect(st.outcome).toBe('spotted');
    expect(adjacent([0, 0], [0, 1])).toBe(true);
  });
  it('Social Gambit: reading the tells wins; pushing too hard loses', () => {
    const g: GambitDef = { npc: 'hama', goal: '', patience: 1, success: '', failure: '', rounds: [
      { line: '', tell: '', options: [{ text: 'a', approach: 'empathy', good: true }, { text: 'b', approach: 'pressure', good: false }] },
      { line: '', tell: '', options: [{ text: 'a', approach: 'wit', good: true }, { text: 'b', approach: 'pressure', good: false }] },
      { line: '', tell: '', options: [{ text: 'a', approach: 'empathy', good: true }, { text: 'b', approach: 'pressure', good: false }] },
    ] };
    const w = newGambit(g); gambitChoose(g, w, 0); gambitChoose(g, w, 0);
    expect(w.outcome).toBe('won');
    const l = newGambit(g); gambitChoose(g, l, 1); gambitChoose(g, l, 1);
    expect(l.outcome).toBe('lost');
  });
});

describe('Phase 2 — saves', () => {
  it('migrates a v3 save to v4 (companions, aspects, quests, Lantern)', () => {
    const raw: any = JSON.parse(JSON.stringify(game()));
    raw.version = 3;
    delete raw.companionXp; delete raw.aspects; delete raw.quests; delete raw.lantern;
    raw.companions = { recruited: ['mochi', 'gentleman'] };
    const m = migrate(raw);
    expect(m.version).toBe(4);
    expect(m.companions.active).toBeNull();
    expect(m.companions.recruited).toContain('gentleman');
    expect(m.aspects).toEqual([]);
    expect(m.settings.textScale).toBe(1);
  });
});

describe('Phase 2 — Living Forest realm (headless)', () => {
  it('both forest enemies are beatable informed and uninformed', () => {
    for (const enc of ['thornling_grove', 'mother_of_roots']) {
      const res = { informed: 0, uninformed: 0 };
      for (let i = 0; i < 10; i++) {
        for (const informed of [true, false]) {
          const g = game(100 + i);
          g.player.level = 3; g.player.maxHpBase = 68;
          if (informed) giveEvidence(g, 'root_network', 'forest_rings', 'elara_song', 'botanist_photo', 'mother_weeps');
          const e = CombatEngine.start(g, enc, [], 7 + i);
          const out = smartBattle(e, informed);
          if (out === 'victory' || out === 'resolved') res[informed ? 'informed' : 'uninformed']++;
        }
      }
      console.log(enc, res);
      expect(res.informed, enc).toBeGreaterThanOrEqual(9);
      expect(res.uninformed, enc).toBeGreaterThanOrEqual(5);
    }
  });
});
