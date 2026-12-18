import { exposeTestHook } from '../../core/testhooks';
import { h } from '../dom';

/**
 * NEURAL BREACH — pattern recognition hacking (≈10–20 s).
 * Watch a node sequence, then repeat it. Resolves true (success), false (failed) or null (skipped).
 */
export function neuralBreach(root: HTMLElement, opts: { length?: number; timeLimit?: number } = {}): Promise<boolean | null> {
  const length = opts.length ?? 4;
  const limit = opts.timeLimit ?? 15;
  return new Promise((resolve) => {
    const seq = Array.from({ length }, () => Math.floor(Math.random() * 9));
    let input: number[] = [];
    let accepting = false;
    let timer = 0;
    const glyphs = ['ア', 'カ', 'サ', 'タ', 'ナ', 'ハ', 'マ', 'ヤ', 'ラ'];
    const status = h('div.muted', {}, 'Memorise the firmware handshake…');
    const bar = h('i', { style: { width: '100%' } });
    const nodes = glyphs.map((g, i) => h('button.node', { 'data-node': i, 'aria-label': `node ${i + 1}`, onclick: () => press(i) }, g));
    const bg = h('div.modal-bg.center', { 'data-testid': 'minigame' },
      h('div.sheet.mg', {},
        h('h2', {}, 'NEURAL BREACH'),
        h('div.muted', {}, 'Repeat the sequence to open KR-7\'s firmware.'),
        h('div.timer', {}, bar), status, h('div.nodes', {}, ...nodes),
        h('button.btn.ghost', { 'data-testid': 'mg-skip', onclick: () => finish(null) }, 'Skip — just fight'),
      ));
    root.append(bg);
    exposeTestHook('__breachSeq', seq); // exposed for automated tests

    const flash = (i: number, cls = 'lit', ms = 380) => new Promise<void>((r) => { nodes[i].classList.add(cls); setTimeout(() => { nodes[i].classList.remove(cls); r(); }, ms); });
    (async () => {
      await new Promise((r) => setTimeout(r, 500));
      for (const i of seq) { await flash(i); await new Promise((r) => setTimeout(r, 140)); }
      status.textContent = 'Your turn — repeat the sequence.';
      accepting = true;
      const start = performance.now();
      timer = window.setInterval(() => {
        const left = 1 - (performance.now() - start) / (limit * 1000);
        bar.style.width = `${Math.max(0, left) * 100}%`;
        if (left <= 0) { status.textContent = 'Firewall closed.'; finish(false); }
      }, 100);
    })();

    function press(i: number) {
      if (!accepting) return;
      const k = input.length;
      if (seq[k] !== i) { flash(i, 'bad', 300); status.textContent = 'Wrong node — the firewall noticed you.'; accepting = false; setTimeout(() => finish(false), 700); return; }
      input.push(i);
      flash(i, 'ok', 200);
      if (input.length === seq.length) { accepting = false; status.textContent = 'BREACHED. Firmware exposed.'; setTimeout(() => finish(true), 600); }
    }
    function finish(r: boolean | null) {
      clearInterval(timer);
      accepting = false;
      bg.remove();
      resolve(r);
    }
  });
}
