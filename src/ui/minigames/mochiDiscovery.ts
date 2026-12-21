import { exposeTestHook } from '../../core/testhooks';
import { h } from '../dom';
import { emblem } from '../emblems';

/**
 * MOCHI'S DISCOVERY — Mochi sniffs warmer/colder; dig the right ash mound (≈5–20 s).
 * Resolves true when found, false when out of digs, null when skipped.
 */
export function mochiDiscovery(root: HTMLElement): Promise<boolean | null> {
  return new Promise((resolve) => {
    const target = Math.floor(Math.random() * 9);
    let digs = 4;
    const sniff = h('div.sniff', {}, 'Mochi: "Something shiny is buried here. Tap a mound — I\'ll tell you if you\'re warm."');
    const left = h('div.muted', {}, `Digs left: ${digs}`);
    const row = (i: number) => Math.floor(i / 3), col = (i: number) => i % 3;
    const mounds = Array.from({ length: 9 }, (_, i) => h('button.mound', { 'data-mound': i, 'aria-label': `ash mound ${i + 1}`, onclick: () => dig(i) }, ''));
    const bg = h('div.modal-bg.center', { 'data-testid': 'minigame' },
      h('div.sheet.mg', {}, h('h2', {}, 'MOCHI\'S HUNT'), sniff, left, h('div.mounds', {}, ...mounds),
        h('button.btn.ghost', { 'data-testid': 'mg-skip', onclick: () => finish(null) }, 'Skip')));
    root.append(bg);
    exposeTestHook('__mochiTarget', target);
    function dig(i: number) {
      if (mounds[i].classList.contains('dug')) return;
      mounds[i].classList.add('dug');
      digs--;
      if (i === target) { mounds[i].replaceChildren(emblem('ring')); sniff.textContent = 'Mochi: "FOUND IT! I am a genius. Treats are appropriate."'; setTimeout(() => finish(true), 900); return; }
      const d = Math.abs(row(i) - row(target)) + Math.abs(col(i) - col(target));
      mounds[i].replaceChildren(d === 1 ? emblem('flame') : '·');
      sniff.textContent = d === 1 ? 'Mochi: "WARM! Very warm! It\'s right next to this one!"' : d === 2 ? 'Mochi: "Hmm. Lukewarm. Keep going."' : 'Mochi: "Cold. Ice cold. Like my food bowl right now."';
      left.textContent = `Digs left: ${digs}`;
      if (digs <= 0) { sniff.textContent = 'Mochi: "I\'ll find it next time. I always do."'; setTimeout(() => finish(false), 900); }
    }
    function finish(r: boolean | null) { bg.remove(); resolve(r); }
  });
}
