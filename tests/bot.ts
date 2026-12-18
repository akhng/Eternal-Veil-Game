import type { CombatEngine } from '../src/systems/combat/CombatEngine';
import { CARDS } from '../src/data/cards';

/**
 * A simple combat AI used by tests to play whole battles through the public engine API.
 * `smart` uses Reality Weaving, interrupts, Mochi and the Origin action; `naive` just plays cards.
 */
export function playBattle(e: CombatEngine, style: 'smart' | 'naive' = 'smart', maxTurns = 40): string {
  for (let t = 0; t < maxTurns && !e.s.outcome; t++) {
    let guard = 0;
    while (!e.s.outcome && guard++ < 20) {
      const s = e.s;
      if (style === 'smart') {
        const oa = e.originActions();
        if (oa.resolve?.ready) { e.resolve(); break; }
        if (oa.fracture?.ready) { e.fracture(); continue; }
        // Go to the reality the enemy is weak in (Hollow King: Veil unless about to be hit hard).
        const intent = e.intentDef();
        const big = (intent.damage ?? 0) >= 15 && !s.enemy.intentCancelled;
        if (s.enemyId === 'hollow_king') {
          const want = big ? 'kasumi' : 'veil';
          if (s.reality !== want && e.canSwitch()) { e.switchReality(); continue; }
        }
        if (s.enemyId === 'kr7_warden' && !s.enemy.fractured && e.game.archive.evidence.kr7_binding && s.reality === 'kasumi' && e.canSwitch()) { e.switchReality(); continue; }
        if (s.enemyId === 'kr7_warden' && oa.fracture && !oa.fracture.ready && oa.fracture.reason.startsWith('Only') && e.canSwitch()) { e.switchReality(); continue; }
        if (s.mochi.gauge >= 1 && e.mochiAvailable('lucky_sniff').ok && !s.mochi.used.includes('lucky_sniff')) { e.useMochi('lucky_sniff'); continue; }
        if (s.player.hp < s.player.maxHp * 0.4 && e.mochiAvailable('puppy_eyes').ok) { e.useMochi('puppy_eyes'); continue; }
        if (big && e.mochiAvailable('cheeky_distraction').ok) { e.useMochi('cheeky_distraction'); continue; }
      }
      const playable = s.hand.filter((u) => e.canPlay(u));
      if (!playable.length) break;
      const score = (u: string) => {
        const c = CARDS[s.cardIds[u]];
        if (style === 'naive') return 0;
        let v = 1;
        const it = e.intentDef();
        if (!s.enemy.intentCancelled && it.tags.includes('charging') && (c.element === 'frost' || c.element === 'volt')) v += 10;
        if (s.enemyId === 'hollow_king' && s.reality === 'veil' && c.element === 'ember' && !s.enemy.resistRemoved.includes('ember')) v -= 20;
        if (s.enemyId === 'hollow_king' && c.element === 'frost') v += 3;
        if (s.chain && s.chain !== c.element) v += 4;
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
