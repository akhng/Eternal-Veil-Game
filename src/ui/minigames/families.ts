import { exposeTestHook } from '../../core/testhooks';
import { h, clear } from '../dom';
import { emblem } from '../emblems';
import { DEDUCTIONS, GAMBITS, DeductionDef, GambitDef } from '../../data/minigames';
import { SPEAKERS } from '../../data/world';
import {
  checkDeduction, ringAngle, alignHit, alignRings, newPursuit, pursuitMove, Dir, newGambit, gambitChoose, gambitTarget,
} from '../../systems/minigames/logic';

// DOM front-ends for the Echo Deduction, Resonance Align, Shadow Pursuit and Social Gambit
// families. Each resolves true (success), false (failed) or null (skipped). Skipping is
// always one tap away and never blocks progress.

type Result = Promise<boolean | null>;

function shell(root: HTMLElement, title: string, sub: string, onSkip: () => void, ...body: HTMLElement[]) {
  const bg = h('div.modal-bg.center', { 'data-testid': 'minigame' },
    h('div.sheet.mg', {}, h('h2', {}, title), h('div.muted', {}, sub), ...body,
      h('button.btn.ghost', { 'data-testid': 'mg-skip', style: { width: '100%', marginTop: '10px' }, onclick: onSkip }, 'Skip')));
  root.append(bg);
  return bg;
}

const GENERIC_DEDUCTION: DeductionDef = {
  title: 'Deduce', question: 'Which two clues belong together?',
  clues: ['A burnt saucepan', 'A cold glass of water', 'Ash that never settles', 'Frost on the statue'], answer: [0, 2],
  insight: 'Heat leaves traces: where there is ash, something burned.',
};

export function echoDeduction(root: HTMLElement, key: string): Result {
  const d = DEDUCTIONS[key] ?? GENERIC_DEDUCTION;
  return new Promise((resolve) => {
    const picked: number[] = [];
    const status = h('div.muted', {}, 'Tap the two clues that go together.');
    const btns = d.clues.map((c, i) => h('button.entry', { 'data-clue': i, style: { width: '100%', textAlign: 'left' }, onclick: () => pick(i) }, emblem('eye'), ` ${c}`));
    const bg = shell(root, 'DEDUCE', d.question, () => done(null), h('div', {}, ...btns), status);
    exposeTestHook('__deductionAnswer', d.answer);
    function pick(i: number) {
      if (picked.includes(i) || picked.length >= 2) return;
      picked.push(i);
      btns[i].style.borderColor = 'var(--cyan)';
      if (picked.length === 2) {
        const ok = checkDeduction(d, picked[0], picked[1]);
        status.textContent = ok ? `✓ ${d.insight}` : 'Those don\'t quite fit. Maybe next time.';
        setTimeout(() => done(ok), ok ? 1400 : 1000);
      }
    }
    function done(r: boolean | null) { bg.remove(); resolve(r); }
  });
}

export function resonanceAlign(root: HTMLElement, seed = Date.now()): Result {
  const rings = alignRings(seed >>> 0);
  return new Promise((resolve) => {
    let idx = 0;
    let raf = 0;
    const t0 = performance.now();
    const size = 220;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
    svg.setAttribute('width', '220');
    svg.setAttribute('height', '220');
    const marks: SVGGElement[] = rings.map((_, i) => {
      const r = 95 - i * 26;
      const g = document.createElementNS(svgNS, 'g');
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', '110'); c.setAttribute('cy', '110'); c.setAttribute('r', String(r));
      c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#3a3560'); c.setAttribute('stroke-width', '8');
      const n = document.createElementNS(svgNS, 'circle');
      n.setAttribute('cx', '110'); n.setAttribute('cy', String(110 - r)); n.setAttribute('r', '9');
      n.setAttribute('fill', '#c9a7ff');
      g.append(c, n);
      svg.append(g);
      return g;
    });
    const target = document.createElementNS(svgNS, 'path');
    target.setAttribute('d', 'M100 2 L120 2 L110 16 Z');
    target.setAttribute('fill', '#7ff3ff');
    svg.append(target);
    const status = h('div.muted', {}, 'Tap when the glowing notch reaches the top.');
    const tapBtn = h('button.btn.primary', { 'data-testid': 'align-tap', style: { width: '100%', marginTop: '8px' }, onclick: () => tap() }, 'Line up ring 1');
    const wrap = h('div', { style: { display: 'flex', justifyContent: 'center' } });
    wrap.append(svg);
    const bg = shell(root, 'ATTUNE', 'Bring all three rings into alignment.', () => done(null), wrap, status, tapBtn);
    const angleOf = (i: number) => ringAngle((performance.now() - t0) / 1000, rings[i].speed, rings[i].phase);
    exposeTestHook('__alignAngle', () => angleOf(idx));
    const frame = () => {
      rings.forEach((_, i) => { if (i >= idx) marks[i].setAttribute('transform', `rotate(${angleOf(i)} 110 110)`); });
      raf = requestAnimationFrame(frame);
    };
    frame();
    let misses = 0;
    function tap() {
      const a = angleOf(idx);
      if (alignHit(a)) {
        (marks[idx].children[1] as SVGCircleElement).setAttribute('fill', '#7ff3ff');
        marks[idx].setAttribute('transform', 'rotate(0 110 110)');
        idx++;
        if (idx >= rings.length) { status.textContent = '✓ Attuned.'; setTimeout(() => done(true), 700); return; }
        tapBtn.textContent = `Line up ring ${idx + 1}`;
      } else {
        misses++;
        status.textContent = misses >= 3 ? 'The rings spin away.' : `Off by a little. ${3 - misses} tries left.`;
        if (misses >= 3) setTimeout(() => done(false), 700);
      }
    }
    function done(r: boolean | null) { cancelAnimationFrame(raf); bg.remove(); resolve(r); }
  });
}

export function shadowPursuit(root: HTMLElement, seed = Date.now()): Result {
  const st = newPursuit(seed >>> 0);
  return new Promise((resolve) => {
    const grid = h('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${st.w}, 40px)`, gap: '4px', justifyContent: 'center', margin: '10px 0' } });
    const status = h('div.muted');
    const draw = () => {
      clear(grid);
      for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) {
        const lit = st.lit.some((l) => l[0] === x && l[1] === y);
        const me = st.player[0] === x && st.player[1] === y;
        const it = st.target[0] === x && st.target[1] === y && st.visible;
        grid.append(h('div', { style: { width: '40px', height: '40px', borderRadius: '8px', display: 'grid', placeItems: 'center', fontSize: '20px', background: lit ? '#5a4a1a' : '#1a1630', border: '1px solid #2a2550' } }, me ? emblem('paw') : it ? emblem('eye') : lit ? emblem('sun') : ''));
      }
      status.textContent = st.outcome === 'caught' ? '✓ Cornered.' : st.outcome === 'spotted' ? 'Someone spotted you!' : st.outcome === 'lost' ? 'It slipped away.' : `${st.movesLeft} moves left. ${st.visible ? 'You can see it.' : 'It\'s hidden — Mochi follows the scent.'} Avoid the light.`;
    };
    const pad = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 64px)', gap: '6px', justifyContent: 'center' } },
      h('span'), h('button.btn', { 'data-dir': 'up', onclick: () => mv('up') }, '▲'), h('span'),
      h('button.btn', { 'data-dir': 'left', onclick: () => mv('left') }, '◀'), h('button.btn', { 'data-dir': 'down', onclick: () => mv('down') }, '▼'), h('button.btn', { 'data-dir': 'right', onclick: () => mv('right') }, '▶'));
    const bg = shell(root, 'PURSUIT', 'Track it with Mochi. Close the distance.', () => done(null), grid, status, pad);
    exposeTestHook('__pursuit', st);
    draw();
    function mv(d: Dir) {
      if (st.outcome) return;
      pursuitMove(st, d);
      draw();
      if (st.outcome) setTimeout(() => done(st.outcome === 'caught'), 900);
    }
    function done(r: boolean | null) { bg.remove(); resolve(r); }
  });
}

const GENERIC_GAMBIT: GambitDef = {
  npc: 'narrator', goal: 'Get them talking.', patience: 1, success: 'They tell you what they know.', failure: 'They close up.',
  rounds: [{ line: '"What do you want?"', tell: 'They keep glancing at the door.', options: [{ text: '"Nothing. Just company."', approach: 'empathy', good: true }, { text: '"Answers. Now."', approach: 'pressure', good: false }] }],
};

export function socialGambit(root: HTMLElement, key: string): Result {
  const g = GAMBITS[key] ?? GENERIC_GAMBIT;
  const st = newGambit(g);
  return new Promise((resolve) => {
    const body = h('div');
    const sp = SPEAKERS[g.npc] ?? { name: '', color: '#fff' };
    const draw = () => {
      clear(body);
      if (st.outcome) {
        body.append(h('div.entry', {}, st.outcome === 'won' ? `✓ ${g.success}` : g.failure));
        setTimeout(() => done(st.outcome === 'won'), 1300);
        return;
      }
      const r = g.rounds[st.round];
      body.append(
        h('div.muted', {}, `Trust ${st.openness}/${gambitTarget(g)} · Patience ${Math.max(0, st.patience)}`),
        h('div.entry', {}, h('b', { style: { color: sp.color } }, sp.name), r.line),
        h('div.muted', { style: { fontStyle: 'italic' } }, `You notice: ${r.tell}`),
        ...r.options.map((o, i) => h('button.entry', { 'data-option': i, style: { width: '100%', textAlign: 'left' }, onclick: () => { gambitChoose(g, st, i); draw(); } }, emblem(o.approach === 'empathy' ? 'heart' : o.approach === 'pressure' ? 'fist' : 'eye'), ` ${o.text}`)));
    };
    const bg = shell(root, 'PERSUADE', g.goal, () => done(null), body);
    exposeTestHook('__gambit', g);
    draw();
    function done(r: boolean | null) { bg.remove(); resolve(r); }
  });
}
