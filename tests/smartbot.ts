import type { CombatEngine } from '../src/systems/combat/CombatEngine';
import { CARDS } from '../src/data/cards';
import type { ElementId, Reality } from '../src/core/types';

/**
 * A data-driven combat AI for any enemy. `informed` plays like a player who reads the
 * Enemy Intel (only what the Echo Archive has unlocked); `uninformed` ignores weaknesses.
 * It never reads hidden data the player could not know, except as the Intel screen shows it.
 */
export function smartBattle(e: CombatEngine, informed = true, maxTurns = 50): string {
  const def = e.def;
  const know = () => e.game.archive.enemies[def.id];
  const surface = def.weaknesses.find((w) => w.layer === 'surface');
  const behaviour = def.weaknesses.find((w) => w.layer === 'behaviour');
  const primary = def.weaknesses.find((w) => w.layer === 'primary');
  for (let t = 0; t < maxTurns && !e.s.outcome; t++) {
    let guard = 0;
    while (!e.s.outcome && guard++ < 25) {
      const s = e.s;
      const oa = e.originActions();
      if (oa.resolve?.ready) { e.resolve(); break; }
      if (informed && oa.fracture?.ready) { e.fracture(); continue; }
      const intent = e.intentDef();
      const big = (intent.damage ?? 0) >= 15 && !s.enemy.intentCancelled;
      // Choose a reality: the origin's reality once the truth is known, the primary's reality
      // once earned, otherwise whichever reality hurts less when a big hit is coming.
      let want: Reality = s.reality;
      if (informed) {
        const primaryEarned = primary && (primary.requiresEvidence ?? []).some((x) => e.game.archive.evidence[x]);
        if (oa.fracture && def.origin) want = def.origin.reality;
        else if (primaryEarned && primary!.reality) want = primary!.reality;
        if (big && !oa.fracture) {
          const other: Reality = s.reality === 'kasumi' ? 'veil' : 'kasumi';
          if ((def.realities[other].damageDealtMult ?? 1) < (def.realities[s.reality].damageDealtMult ?? 1)) want = other;
        }
      }
      if (want !== s.reality && e.canSwitch() && s.player.resonance >= 2) { e.switchReality(); continue; }
      if (e.mochiAvailable('lucky_sniff').ok && !s.mochi.used.includes('lucky_sniff')) { e.useMochi('lucky_sniff'); continue; }
      if (s.player.hp < s.player.maxHp * 0.4 && e.mochiAvailable('puppy_eyes').ok) { e.useMochi('puppy_eyes'); continue; }
      if (big && e.mochiAvailable('ultimate_cuteness').ok) { e.useMochi('ultimate_cuteness'); continue; }
      if (big && e.mochiAvailable('cheeky_distraction').ok) { e.useMochi('cheeky_distraction'); continue; }
      const comp = e.companionDef()?.combat;
      if (comp && e.companionAvailable().ok && (s.chain === comp.combo.element || s.player.resonance === 0)) { e.useCompanion(); continue; }
      const playable = s.hand.filter((u) => e.canPlay(u));
      if (!playable.length) break;
      const traits = e.traits();
      const score = (u: string) => {
        const c = CARDS[s.cardIds[u]];
        const el = c.element as ElementId;
        let v = 1;
        const r = traits.resist[el];
        const absorbs = r !== undefined && r < 0 && !s.enemy.resistRemoved.includes(el);
        const dealsDamage = c.faces[s.reality].effects.some((x) => x.kind === 'damage');
        if (absorbs && dealsDamage) v -= 20;
        if (!informed) return v;
        if (s.enemy.adapted?.includes(el)) v -= 2;
        if (behaviour && behaviour.element === el && (!behaviour.reality || behaviour.reality === s.reality) && !s.enemy.intentCancelled && (behaviour.reactsToTags ?? []).some((tg) => intent.tags.includes(tg))) v += 12;
        if (!s.enemy.intentCancelled && intent.tags.includes('charging') && c.faces[s.reality].effects.some((x) => x.kind === 'interrupt' || x.kind === 'delay')) v += 8;
        if (surface && surface.element === el && know()?.surface !== 'unknown') v += 3;
        if (primary && primary.element === el && (!primary.reality || primary.reality === s.reality) && (primary.requiresEvidence ?? []).some((x) => e.game.archive.evidence[x])) v += 5;
        if (e.originActions().fracture && def.origin?.element === el && s.hand.filter((h) => CARDS[s.cardIds[h]].element === el).length <= 1) v -= 6; // keep it for the Origin action
        if (s.chain && s.chain !== el) v += 4;
        return v;
      };
      playable.sort((a, b) => score(b) - score(a));
      if (score(playable[0]) < 0) break;
      e.playCard(playable[0]);
    }
    if (!e.s.outcome) e.endTurn();
  }
  return e.s.outcome ?? 'timeout';
}
