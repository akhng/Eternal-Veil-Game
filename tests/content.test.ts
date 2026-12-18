import { describe, it, expect } from 'vitest';
import { ZONES, ENCOUNTERS, SCENES, SPEAKERS, COMBAT_BUFFS, QUESTS } from '../src/data/world';
import { ENEMIES } from '../src/data/enemies';
import { EVIDENCE } from '../src/data/evidence';
import { CARDS, COMBOS } from '../src/data/cards';
import { ITEM_TEMPLATES, LOOT_TABLES, FORGE_RECIPES, MATERIALS } from '../src/data/items';
import { CHARACTERS } from '../src/data/characters';
import { PUZZLES, checkPuzzle } from '../src/data/puzzles';
import { DEDUCTIONS } from '../src/data/minigames';
import { ELEMENTS } from '../src/data/elements';
import type { Condition, StoryEffect } from '../src/core/types';

// Referential integrity of every content pack: a typo in data fails here, not in play.

function condRefs(c: Condition | undefined, out: { evidence: string[]; characters: string[] }) {
  if (!c) return;
  if ('all' in c) c.all.forEach((x) => condRefs(x, out));
  else if ('any' in c) c.any.forEach((x) => condRefs(x, out));
  else if ('evidence' in c) out.evidence.push(c.evidence);
  else if ('stage' in c) out.characters.push(c.stage.character);
  else if ('recruited' in c) out.characters.push(c.recruited);
}

function checkEffects(effects: StoryEffect[] | undefined, where: string) {
  for (const fx of effects ?? []) {
    if (fx.type === 'evidence') expect(EVIDENCE[fx.id], `${where}: evidence ${fx.id}`).toBeDefined();
    if (fx.type === 'relationship' || fx.type === 'recruit') expect(CHARACTERS[fx.character], `${where}: character ${fx.character}`).toBeDefined();
    if (fx.type === 'card') expect(CARDS[fx.cardId], `${where}: card ${fx.cardId}`).toBeDefined();
    if (fx.type === 'item') expect(ITEM_TEMPLATES[fx.templateId], `${where}: item ${fx.templateId}`).toBeDefined();
    if (fx.type === 'travel') expect(ZONES[fx.zone], `${where}: zone ${fx.zone}`).toBeDefined();
  }
}

describe('Content integrity', () => {
  it('every zone, POI and encounter references real content', () => {
    for (const z of Object.values(ZONES)) {
      const ids = new Set<string>();
      for (const p of z.pois) {
        expect(ids.has(p.id), `duplicate POI ${p.id}`).toBe(false);
        ids.add(p.id);
        if (p.scene) expect(SCENES[p.scene], `${z.id}/${p.id} scene`).toBeDefined();
        for (const a of p.sceneAfter ? (Array.isArray(p.sceneAfter) ? p.sceneAfter : [p.sceneAfter]) : []) expect(SCENES[a.scene], `${p.id} sceneAfter`).toBeDefined();
        if (p.encounter) expect(ENCOUNTERS[p.encounter], `${p.id} encounter`).toBeDefined();
        if (p.travel) expect(ZONES[p.travel.zone]?.world, `${p.id} travel`).toBe(p.travel.world);
        if (p.puzzle) expect(PUZZLES[p.puzzle], `${p.id} puzzle`).toBeDefined();
        if (p.minigameReward?.scene) expect(SCENES[p.minigameReward.scene]).toBeDefined();
        if (p.minigameReward?.repeatScene) expect(SCENES[p.minigameReward.repeatScene]).toBeDefined();
        if (p.minigameReward?.evidence) expect(EVIDENCE[p.minigameReward.evidence]).toBeDefined();
        if (p.minigame === 'echoDeduction') expect(DEDUCTIONS[p.id], `${p.id} deduction data`).toBeDefined();
        const refs = { evidence: [] as string[], characters: [] as string[] };
        condRefs(p.requires, refs); condRefs(p.hiddenWhen, refs);
        refs.evidence.forEach((e) => expect(EVIDENCE[e], `${p.id} condition evidence ${e}`).toBeDefined());
        refs.characters.forEach((c) => expect(CHARACTERS[c]).toBeDefined());
      }
    }
    for (const e of Object.values(ENCOUNTERS)) {
      expect(ENEMIES[e.enemy], `encounter ${e.id}`).toBeDefined();
      for (const sc of [e.introScene, e.victoryScene, e.resolvedScene]) if (sc) expect(SCENES[sc], `${e.id} scene ${sc}`).toBeDefined();
      if (e.minigame?.reward.evidence) expect(EVIDENCE[e.minigame.reward.evidence]).toBeDefined();
      if (e.minigame?.reward.combatBuff) expect(COMBAT_BUFFS[e.minigame.reward.combatBuff]).toBeDefined();
      for (const fb of e.flagBuffs ?? []) expect(COMBAT_BUFFS[fb.buff]).toBeDefined();
      if (e.minigame?.type === 'echoDeduction') expect(DEDUCTIONS[e.id]).toBeDefined();
    }
  });

  it('every scene speaker and effect is valid', () => {
    for (const sc of Object.values(SCENES)) {
      for (const l of sc.lines) expect(SPEAKERS[l.speaker], `${sc.id} speaker ${l.speaker}`).toBeDefined();
      checkEffects(sc.effects, sc.id);
    }
  });

  it('every enemy has all four layers, valid intents, phases, evidence and loot', () => {
    for (const def of Object.values(ENEMIES)) {
      const layers = def.weaknesses.map((w) => w.layer);
      expect(layers, def.id).toEqual(expect.arrayContaining(['surface', 'behaviour', 'primary']));
      expect(def.origin, def.id).toBeDefined();
      for (const p of def.phases) for (const i of p.pattern) expect(def.intents[i], `${def.id} intent ${i}`).toBeDefined();
      for (const i of Object.values(def.intents)) if (i.followUp) expect(def.intents[i.followUp]).toBeDefined();
      for (const w of def.weaknesses) for (const ev of w.requiresEvidence ?? []) expect(EVIDENCE[ev], `${def.id} ${ev}`).toBeDefined();
      for (const ev of def.origin!.requiresEvidence) expect(EVIDENCE[ev], `${def.id} origin ${ev}`).toBeDefined();
      for (const ob of def.combatObservations) expect(EVIDENCE[ob.evidence]).toBeDefined();
      if (def.mochiClue) expect(EVIDENCE[def.mochiClue.evidence]).toBeDefined();
      expect(LOOT_TABLES[def.lootTable], `${def.id} loot`).toBeDefined();
      if (def.reawakening) expect(CHARACTERS[def.reawakening.characterId]).toBeDefined();
      expect(def.realities.kasumi && def.realities.veil).toBeTruthy();
    }
  });

  it('every piece of evidence has at least one source (never permanently missable)', () => {
    for (const ev of Object.values(EVIDENCE)) {
      expect(ev.sources.length, ev.id).toBeGreaterThan(0);
      for (const r of ev.relatesTo ?? []) expect(ENEMIES[r], `${ev.id} relates ${r}`).toBeDefined();
    }
  });

  it('cards, combos, loot, recipes and companions are consistent', () => {
    for (const c of Object.values(CARDS)) {
      if (c.evolvesTo) expect(CARDS[c.evolvesTo.cardId], `${c.id} evolution`).toBeDefined();
      expect(ELEMENTS[c.element]).toBeDefined();
    }
    const comboIds = new Set<string>();
    for (const c of COMBOS) { expect(comboIds.has(c.id), c.id).toBe(false); comboIds.add(c.id); }
    for (const t of Object.values(LOOT_TABLES)) {
      for (const m of t.materials) expect(MATERIALS[m.material], `${t.id} ${m.material}`).toBeDefined();
      for (const e of [...t.pool, ...(t.signature ?? [])]) expect(e.kind === 'card' ? CARDS[e.id] : ITEM_TEMPLATES[e.id], `${t.id} ${e.id}`).toBeDefined();
      if (t.memory) expect(EVIDENCE[t.memory]).toBeDefined();
    }
    for (const r of FORGE_RECIPES) {
      expect(ITEM_TEMPLATES[r.result]).toBeDefined();
      for (const m of Object.keys(r.cost)) expect(MATERIALS[m], `${r.id} ${m}`).toBeDefined();
    }
    for (const ch of Object.values(CHARACTERS)) for (const cid of ch.combat?.cards ?? []) expect(CARDS[cid], `${ch.id} card ${cid}`).toBeDefined();
    expect(CHARACTERS.mochi.romanceOpen).toBe(false);
  });

  it('every puzzle is solvable and every quest is well formed', () => {
    for (const p of Object.values(PUZZLES)) {
      expect(p.solution.length).toBe(p.dials.length);
      p.solution.forEach((v, i) => expect(v).toBeLessThan(p.dials[i].length));
      expect(checkPuzzle(p, p.solution)).toBe(true);
      expect(SCENES[p.solvedScene]).toBeDefined();
    }
    for (const d of Object.values(DEDUCTIONS)) { expect(d.answer[0]).not.toBe(d.answer[1]); d.answer.forEach((a) => expect(a).toBeLessThan(d.clues.length)); }
    for (const q of QUESTS) { expect(q.steps.length).toBeGreaterThan(0); if (q.character) expect(CHARACTERS[q.character]).toBeDefined(); }
  });
});
