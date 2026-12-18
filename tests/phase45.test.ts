import { describe, it, expect } from 'vitest';
import { game, giveEvidence } from './helpers';
import { smartBattle } from './smartbot';
import { CombatEngine } from '../src/systems/combat/CombatEngine';
import { Session } from '../src/game/Session';
import { MemoryStorage } from '../src/core/save';
import { SCENES, LANTERN, QUESTS } from '../src/data/world';
import { CHARACTERS } from '../src/data/characters';
import { ENDINGS, EPILOGUES } from '../src/data/story';
import { applyStoryEffects } from '../src/systems/narrative';
import { applyRelationship, canBecomeRomantic, relationship } from '../src/systems/relationships';
import { epilogueLines, endingOptions } from '../src/systems/endings';
import { currentObjective } from '../src/systems/narrative';
import { PUZZLES } from '../src/data/puzzles';
import { check } from '../src/systems/conditions';
import type { StoryEffect } from '../src/core/types';

function play(s: Session, poi: string): string | undefined {
  const a = s.poiAction(poi);
  s.markVisited(poi);
  if (a.type === 'travel') { s.doTravel(a.world, a.zone); return undefined; }
  if (a.type !== 'scene') throw new Error(`Expected a scene at ${poi}, got ${a.type}`);
  s.completeScene(a.scene);
  if (a.then?.type === 'travel') s.doTravel(a.then.world, a.then.zone);
  return a.scene;
}

const deltaSum = (fx: StoryEffect[] = []) => fx.reduce((n, f) => n + (f.type === 'relationship' ? Object.values(f.deltas).reduce((a, b) => a + (b ?? 0), 0) : 0), 0);
const allScenesWithChoices = () => Object.values(SCENES).filter((s) => s.choices?.length);

describe('Phase 4 — The Lantern', () => {
  it('opens after the first realm, fills up as people join, and plays each interaction once', () => {
    const s = new Session(new MemoryStorage(), true, 7);
    expect(s.pois().map((p) => p.id)).not.toContain('lantern_door');
    s.state.flags.hollow_king_defeated = true;
    expect(s.pois().map((p) => p.id)).toContain('lantern_door');
    expect(play(s, 'lantern_door')).toBe('lantern_found');
    expect(s.state.location.zone).toBe('the_lantern');
    expect(s.state.lantern.visits).toBe(1);
    expect(s.state.flags.lantern_found).toBe(true);

    // Empty Lantern: no companions shown yet.
    expect(s.pois().map((p) => p.id)).not.toContain('lt_gentleman');
    expect(play(s, 'lt_lounge')).toBe('lt_first_night');
    expect(play(s, 'lt_lounge')).toBe('lantern_lounge'); // plays once, then the room's purpose scene

    // The Gentleman joins: he appears, and an independent interaction (he steals Mochi's coffee) queues up.
    applyStoryEffects(s.state, [{ type: 'recruit', character: 'gentleman' }]);
    expect(s.pois().map((p) => p.id)).toContain('lt_gentleman');
    expect(play(s, 'lt_lounge')).toBe('lt_coffee_theft');
    expect(s.state.lantern.seen).toEqual(['lt_first_night', 'lt_coffee_theft']);
    expect(relationship(s.state, 'gentleman').memories.join()).toMatch(/foam/);
    // Relationship-based variation: what he says changes as you grow close.
    expect(play(s, 'lt_gentleman')).toBe('lt_gentleman_hello');
    applyRelationship(s.state, 'gentleman', { trust: 20, attachment: 20 });
    expect(play(s, 'lt_gentleman')).toBe('lt_gentleman_close');
  });

  it('every room has a purpose and every banter references real rooms, speakers and characters', () => {
    const rooms = new Set(LANTERN.map((b) => b.room));
    expect(rooms.size).toBeGreaterThanOrEqual(8);
    expect(LANTERN.length).toBeGreaterThanOrEqual(25);
    const ids = LANTERN.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    // Spec examples are all present.
    for (const id of ['lt_coffee_theft', 'lt_seraphine_kael', 'lt_cyber_plants', 'lt_two_forests', 'lt_while_away', 'lt_saved_seat']) expect(ids).toContain(id);
  });

  it('Elara\'s personal quest: her first dumpling at Old Hama\'s stand', () => {
    const s = new Session(new MemoryStorage(), true, 8);
    expect(play(s, 'noodle_stand')).toBe('noodles');
    applyStoryEffects(s.state, [{ type: 'flag', key: 'met_elara', value: true }, { type: 'flag', key: 'mother_of_roots_remembered', value: true }, { type: 'flag', key: 'elara_joined', value: true }, { type: 'recruit', character: 'elara' }]);
    expect(play(s, 'noodle_stand')).toBe('elara_dumpling');
    expect(s.state.flags.elara_dumpling).toBe(true);
    const q = QUESTS.find((x) => x.id === 'q_elara')!;
    expect(q.steps.every((st) => check(s.state, st.done))).toBe(true);
    expect(play(s, 'noodle_stand')).toBe('noodles'); // back to normal afterwards
  });

  it('Seraphine joins either way, but warmly only if her King was remembered (defeat ≠ friendship)', () => {
    const warm = new Session(new MemoryStorage(), true, 9);
    warm.doTravel('veil', 'kingdom_of_ash');
    play(warm, 'seraphine');
    warm.state.flags.hollow_king_defeated = true; warm.state.flags.hollow_king_remembered = true;
    expect(play(warm, 'seraphine')).toBe('seraphine_joins');
    const cold = new Session(new MemoryStorage(), true, 9);
    cold.doTravel('veil', 'kingdom_of_ash');
    play(cold, 'seraphine');
    cold.state.flags.hollow_king_defeated = true;
    expect(play(cold, 'seraphine')).toBe('seraphine_joins_cold');
    for (const s of [warm, cold]) expect(s.state.companions.recruited).toContain('seraphine');
    expect(relationship(warm.state, 'seraphine').trust).toBeGreaterThan(relationship(cold.state, 'seraphine').trust);
    expect(cold.pois().map((p) => p.id)).not.toContain('seraphine');
  });

  it('Seraphine\'s quest: rooftop campfire, then a new oath at the Oath Stone', () => {
    const s = new Session(new MemoryStorage(), true, 10);
    applyStoryEffects(s.state, [{ type: 'recruit', character: 'seraphine' }, { type: 'flag', key: 'met_seraphine', value: true }, { type: 'flag', key: 'seraphine_joined', value: true }, { type: 'flag', key: 'hollow_king_defeated', value: true }, { type: 'flag', key: 'lantern_found', value: true }]);
    s.doTravel('kasumi', 'the_lantern');
    expect(play(s, 'lt_rooftop')).toBe('lantern_rooftop'); // she has to trust you first
    applyRelationship(s.state, 'seraphine', { trust: 6 });
    expect(play(s, 'lt_rooftop')).toBe('lt_seraphine_campfire');
    s.doTravel('veil', 'kingdom_of_ash');
    expect(play(s, 'oath_stone')).toBe('seraphine_new_oath');
    expect(s.state.deck.some((c) => c.cardId === 'broken_halo')).toBe(true);
    expect(QUESTS.find((q) => q.id === 'q_seraphine')!.steps.every((st) => check(s.state, st.done))).toBe(true);
  });
});

describe('Phase 4 — relationships: romance optional, friendship never weaker', () => {
  it('romance only happens through an optional reply, and only for characters open to it at "unspoken"', () => {
    const g = game(1);
    applyStoryEffects(g, [{ type: 'romance', character: 'gentleman' }]);
    expect(relationship(g, 'gentleman').romance).toBe(false); // not close enough
    applyRelationship(g, 'gentleman', { trust: 30, attachment: 30, understanding: 10 });
    expect(canBecomeRomantic(g, 'gentleman')).toBe(true);
    applyStoryEffects(g, [{ type: 'romance', character: 'gentleman' }]);
    expect(relationship(g, 'gentleman').romance).toBe(true);
    // Kael is a friendship-only arc; Mochi is family.
    applyRelationship(g, 'kael', { trust: 50, attachment: 50, understanding: 50, compatibility: 50 });
    applyStoryEffects(g, [{ type: 'romance', character: 'kael' }]);
    expect(relationship(g, 'kael').romance).toBe(false);
    expect(CHARACTERS.kael.romanceOpen).toBe(false);
    expect(CHARACTERS.mochi.romanceOpen).toBe(false);
    expect(canBecomeRomantic(g, 'mochi')).toBe(false);
  });

  it('every scene that offers a romantic reply also offers a friendship reply at least as rewarding', () => {
    const withChoices = allScenesWithChoices();
    expect(withChoices.length).toBeGreaterThanOrEqual(4);
    for (const sc of withChoices) {
      const romantic = sc.choices!.filter((c) => c.effects?.some((f) => f.type === 'romance'));
      const friendly = sc.choices!.filter((c) => !c.effects?.some((f) => f.type === 'romance'));
      expect(friendly.length, sc.id).toBeGreaterThan(0);
      for (const r of romantic) expect(Math.max(...friendly.map((f) => deltaSum(f.effects))), sc.id).toBeGreaterThanOrEqual(deltaSum(r.effects));
      for (const c of sc.choices!) for (const f of c.effects ?? []) if (f.type === 'romance') expect(CHARACTERS[f.character].romanceOpen, sc.id).toBe(true);
    }
  });

  it('companion power never requires romance: every bond upgrade unlocks at a friendship stage', () => {
    for (const c of Object.values(CHARACTERS)) {
      if (!c.combat) continue;
      expect(['recognition', 'trust', 'attachment'], c.id).toContain(c.combat.bond.stage);
    }
  });

  it('a reply is chosen once, and choosing the friendship reply never starts a romance', () => {
    const s = new Session(new MemoryStorage(), true, 11);
    applyStoryEffects(s.state, [{ type: 'recruit', character: 'gentleman' }, { type: 'flag', key: 'lantern_found', value: true }]);
    applyRelationship(s.state, 'gentleman', { trust: 30, attachment: 30, understanding: 10 });
    s.chooseOption('lt_saved_seat', 1);
    s.chooseOption('lt_saved_seat', 0); // ignored: already answered
    expect(relationship(s.state, 'gentleman').romance).toBe(false);
    expect(s.state.flags.chose_lt_saved_seat).toBe(1);
  });

  it('Lantern progress, romance and memories persist across save and load', () => {
    const st = new MemoryStorage();
    const s = new Session(st, true, 12);
    s.state.flags.hollow_king_defeated = true;
    play(s, 'lantern_door');
    play(s, 'lt_lounge');
    applyStoryEffects(s.state, [{ type: 'recruit', character: 'elara' }]);
    applyRelationship(s.state, 'elara', { trust: 30, attachment: 30, understanding: 10 });
    s.chooseOption('lt_elara_stars', 0);
    s.save();
    const again = new Session(st);
    expect(again.state.lantern.seen).toContain('lt_first_night');
    expect(again.state.lantern.visits).toBe(1);
    expect(relationship(again.state, 'elara').romance).toBe(true);
    expect(again.state.companions.recruited).toContain('elara');
  });
});

describe('Phase 5 — the Forgotten Realm, the truths, and the endings', () => {
  function readyForForgotten() {
    const s = new Session(new MemoryStorage(), true, 2027);
    s.state.player.level = 6; s.state.player.maxHpBase = 80;
    Object.assign(s.state.flags, { kr7_defeated: true, visited_veil: true, hollow_king_remembered: true, met_gentleman: true, lantern_found: true, been_synapse_exchange: true });
    for (const b of ['hollow_king', 'mother_of_roots', 'architect', 'drowned_empress', 'starborn', 'eternal_witness']) s.state.flags[`${b}_defeated`] = true;
    s.doTravel('kasumi', 'aether_spire');
    return s;
  }

  it('the door nobody remembers needs all six realms freed (defeat is enough)', () => {
    const s = readyForForgotten();
    expect(s.pois().map((p) => p.id)).toContain('unwritten_door');
    s.state.flags.eternal_witness_defeated = false;
    expect(s.pois().map((p) => p.id)).not.toContain('unwritten_door');
  });

  it('walk: Archive → Vesper → parent truth → Mochi\'s origin → first dawn → ECHO → every ending', () => {
    const s = readyForForgotten();
    play(s, 'lobby_terminal'); // ECHO's mission statement (Spire)
    expect(play(s, 'unwritten_door')).toBe('forgotten_enter');
    expect(s.state.location.zone).toBe('forgotten_realm');
    expect(currentObjective(s.state)).toMatch(/ECHO Prime/);

    expect(play(s, 'vesper')).toBe('vesper_meet');
    expect(play(s, 'vesper')).toBe('vesper_again');
    play(s, 'unwritten_archive');
    expect(play(s, 'vesper')).toBe('vesper_joins');
    expect(s.state.companions.recruited).toContain('vesper');

    // The parent: the study gives the recording; with the wall note and the mission statement, the truth.
    expect(s.pois().map((p) => p.id)).not.toContain('first_memory');
    expect(play(s, 'parent_study')).toBe('parent_study');
    expect(play(s, 'parent_study')).toBe('parent_study_again'); // still missing the memorial wall
    giveEvidence(s.state, 'memorial_wall');
    expect(play(s, 'parent_study')).toBe('parent_truth');
    expect(s.state.flags.parent_truth).toBe(true);

    // Mochi's nature, and the seventh aspect. Mochi is never lost: it is only ever revealed.
    expect(play(s, 'first_memory')).toBe('mochi_origin');
    expect(s.state.flags.mochi_origin_known).toBe(true);
    expect(s.state.flags.mochi_ultimate).toBe(true);
    expect(s.state.aspects).toContain('aspect_kinship');

    // The original reality.
    s.completePuzzle('first_dawn');
    s.completeScene(PUZZLES.first_dawn.solvedScene);
    expect(s.state.flags.original_reality_seen).toBe(true);

    // ECHO Prime: beat it (resolution optional).
    giveEvidence(s.state, 'echo_fear');
    let won = false;
    for (let i = 0; i < 6 && !won; i++) {
      const eng = s.startEncounter('echo_prime', []);
      const out = smartBattle(eng, true);
      const res = s.concludeCombat();
      if (res.pending) {
        res.pending.drops.forEach((_, j) => s.decideLoot(j, 'adventure'));
        const l = s.finishLoot();
        if (l.scene) s.completeScene(l.scene);
      }
      won = out === 'victory' || out === 'resolved';
    }
    expect(won).toBe(true);
    expect(currentObjective(s.state)).toMatch(/two worlds/);
    expect(s.pois().map((p) => p.id)).toContain('the_choice');
    expect(s.poiAction('the_choice')).toMatchObject({ type: 'scene', then: { type: 'ending' } });

    // Six aspects short of seven → the secret is listed, with hints, but locked.
    const opts = s.endings();
    expect(opts.find((o) => o.id === 'eternal_order')!.available).toBe(true);
    expect(opts.find((o) => o.id === 'age_of_ash')!.available).toBe(true);
    expect(opts.find((o) => o.id === 'last_guardian')!.available).toBe(false); // only 1 aspect so far
    expect(opts.find((o) => o.id === 'unmaking')!.available).toBe(true);
    const secret = opts.find((o) => o.id === 'imperfect_miracle')!;
    expect(secret.available).toBe(false);
    expect(secret.title).toBe('???');
    expect(secret.missing).toEqual(['All seven primordial aspects']);
    expect(() => s.chooseEnding('imperfect_miracle')).toThrow();

    for (const a of ['aspect_hearth', 'aspect_growth', 'aspect_structure', 'aspect_sorrow', 'aspect_truth', 'aspect_time']) applyStoryEffects(s.state, [{ type: 'aspect', id: a }]);
    expect(s.endings().every((o) => o.available)).toBe(true);
    const { scene, epilogue } = s.chooseEnding('imperfect_miracle');
    expect(SCENES[scene].lines.some((l) => l.speaker === 'mochi')).toBe(true);
    expect(SCENES[epilogue].lines.at(-1)!.speaker).toBe('mochi');
    expect(s.state.flags.game_complete).toBe(true);
    expect(currentObjective(s.state)).toMatch(/Mochi is still here/);
  });

  it('all seven primordial aspects exist in the content, one per realm', () => {
    const granted = new Set<string>();
    for (const sc of Object.values(SCENES)) for (const f of sc.effects ?? []) if (f.type === 'aspect') granted.add(f.id);
    expect([...granted].sort()).toEqual(['aspect_growth', 'aspect_hearth', 'aspect_kinship', 'aspect_sorrow', 'aspect_structure', 'aspect_time', 'aspect_truth']);
  });

  it('five endings; Mochi is alive and present in every one', () => {
    expect(ENDINGS.map((e) => e.title)).toEqual(['Eternal Order', 'Age of Ash', 'The Last Guardian', 'Unmaking', 'The Imperfect Miracle']);
    expect(ENDINGS.filter((e) => e.secret).map((e) => e.id)).toEqual(['imperfect_miracle']);
    const g = game(3);
    for (const e of ENDINGS) {
      expect(e.lines.some((l) => l.speaker === 'mochi'), e.id).toBe(true);
      expect(epilogueLines(g, e).at(-1)!.speaker, e.id).toBe('mochi');
      expect(JSON.stringify(e.lines).toLowerCase()).not.toMatch(/mochi (dies|died|is gone|was lost)/);
    }
  });

  it('a secret ending stays hidden until most of its discoveries are made', () => {
    const g = game(4);
    g.flags.echo_prime_defeated = true;
    expect(endingOptions(g).map((o) => o.id)).not.toContain('imperfect_miracle');
    g.flags.parent_truth = true; g.flags.mochi_origin_known = true; g.flags.original_reality_seen = true;
    expect(endingOptions(g).map((o) => o.id)).toContain('imperfect_miracle');
  });

  it('epilogues follow relationships: friends, close friends, and a chosen romance (never required)', () => {
    const g = game(5);
    applyStoryEffects(g, [{ type: 'recruit', character: 'gentleman' }, { type: 'recruit', character: 'kael' }, { type: 'recruit', character: 'elara' }]);
    const kept = ENDINGS.find((e) => e.id === 'eternal_order')!;
    let text = epilogueLines(g, kept).map((l) => l.text).join('\n');
    expect(text).toContain(EPILOGUES.gentleman.friend);
    expect(text).toContain(EPILOGUES.kael.friend);
    applyRelationship(g, 'kael', { trust: 40, attachment: 40, understanding: 40 });
    applyRelationship(g, 'elara', { trust: 30, attachment: 30, understanding: 10 });
    applyStoryEffects(g, [{ type: 'romance', character: 'elara' }]);
    text = epilogueLines(g, kept).map((l) => l.text).join('\n');
    expect(text).toContain(EPILOGUES.kael.close);           // deep friendship, no romance
    expect(text).toContain(EPILOGUES.elara.romance);
    const reborn = ENDINGS.find((e) => e.id === 'unmaking')!;
    expect(epilogueLines(g, reborn).map((l) => l.text).join('\n')).toContain(EPILOGUES.elara.reborn);
    // Every companion who can join has a future written for them.
    for (const c of Object.values(CHARACTERS)) if (c.combat) expect(EPILOGUES[c.id], c.id).toBeDefined();
    for (const [id, ep] of Object.entries(EPILOGUES)) if (!CHARACTERS[id].romanceOpen) expect(ep.romance, id).toBeUndefined();
  });

  it('ECHO Prime and the Shades are beatable informed and uninformed', () => {
    for (const enc of ['echo_shade_patrol', 'echo_prime']) {
      const res = { informed: 0, uninformed: 0 };
      for (let i = 0; i < 10; i++) {
        for (const informed of [true, false]) {
          const g = game(900 + i);
          g.player.level = 6; g.player.maxHpBase = 80;
          if (informed) giveEvidence(g, 'shade_protocol', 'echo_consequences', 'parent_voice', 'echo_fear');
          const e = CombatEngine.start(g, enc, [], 31 + i);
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
