import { exposeTestHook } from '../core/testhooks';
import { h, clear } from './dom';
import type { Session, PoiAction } from '../game/Session';
import type { Renderer } from '../render/Renderer';
import type { Audio } from '../audio/Audio';
import type { Effect, PoiDef, LootDrop, ElementId, Reality, StatusId } from '../core/types';
import { SCENES, SPEAKERS, ENCOUNTERS, ZONES, QUESTS } from '../data/world';
import { check } from '../systems/conditions';
import { ENEMIES } from '../data/enemies';
import { CARDS, COMBOS } from '../data/cards';
import { ELEMENTS } from '../data/elements';
import { EVIDENCE } from '../data/evidence';
import { ITEM_TEMPLATES, MATERIALS, SLOT_LABEL } from '../data/items';
import { MOCHI_ABILITIES, MOCHI_IDLE, MOCHI_GAUGE_MAX, MochiAbilityId } from '../data/mochi';
import { IDENTITY_DIMS } from '../data/identity';
import { CHARACTERS } from '../data/characters';
import { currentObjective } from '../systems/narrative';
import { buildMap, reachable, suggested, currentNode, visitedPoi, type PathMap } from '../systems/map';
import { intelView } from '../systems/combat/weakness';
import { findCombos } from '../systems/combat/synergy';
import { compare, itemName, equippedIn } from '../systems/equipment';
import { archetype, computeStats, evolutionProgress, xpForLevel } from '../systems/progression';
import { STAGE_LABEL } from '../systems/relationships';
import { toggleHypothesis } from '../systems/archive';
import { neuralBreach } from './minigames/neuralBreach';
import { mochiDiscovery } from './minigames/mochiDiscovery';
import { echoDeduction, resonanceAlign, shadowPursuit, socialGambit } from './minigames/families';
import type { MinigameId } from '../core/types';
import { PUZZLES, checkPuzzle } from '../data/puzzles';
import { companionLevel } from '../systems/combat/CombatEngine';
import { equip } from '../systems/equipment';
import { isProtected } from '../systems/forge';
import { EQUIP_SLOTS } from '../core/types';
import { knowledge } from '../core/state';

const portraitOf = (id: string): string | undefined => PORTRAIT[id] ?? SPEAKERS[id]?.portrait;
const PORTRAIT: Record<string, string> = { mochi: '🐶', you: '✦', hama: '🍜', kr7: '🤖', wisp: '🔥', king: '👑', gentleman: '☕' };
const POI_ICON: Record<PoiDef['kind'], string> = { evidence: '🔍', encounter: '⚠', portal: '◈', npc: '💬', discovery: '🐾', boss: '👑', puzzle: '✧' };
const POI_COLOR: Record<PoiDef['kind'], string> = { evidence: '#7fe6ff', encounter: '#ff4a6a', portal: '#c9a7ff', npc: '#ffd36a', discovery: '#ffb36a', boss: '#ff6a1f', puzzle: '#9bffd0' };
const MG_LABEL: Record<MinigameId, string> = { neuralBreach: 'Quick Fix', mochiDiscovery: 'Sniff Hunt', echoDeduction: 'Put It Together', resonanceAlign: 'Line It Up', shadowPursuit: 'Follow the Trail', socialGambit: 'Talk It Out' };
const LAYER_NAME = { surface: 'obvious', behaviour: 'timing', primary: 'secret', origin: 'real' } as const;

export const STATUS_UI: Record<StatusId, [string, string]> = {
  burn: ['🔥', 'Heated'], chill: ['🧊', 'Chilly'], exposed: ['🎯', 'Off guard'], staggered: ['💫', 'Dizzy'],
  disrupted: ['❓', 'Distracted'], preserved: ['⏸', 'Paused'], regrowth: ['🌱', 'Recovering'],
};

/** Icon-first summary of what a card does: the first token is the headline (shown big). */
export function effectIcons(effects: Effect[]): string[] {
  const out: string[] = [];
  for (const e of effects) {
    switch (e.kind) {
      case 'damage': out.push(`👊${e.amount}${e.drain ? '🩹' : ''}`); break;
      case 'block': out.push(`🛡${e.amount}`); break;
      case 'heal': out.push(`💚${e.amount}`); break;
      case 'status': out.push(`${STATUS_UI[e.status]?.[0] ?? '•'}${e.stacks > 1 ? e.stacks : ''}`); break;
      case 'stripBlock': out.push('🔨'); break;
      case 'interrupt': out.push('✋'); break;
      case 'resonance': out.push(`+${e.amount}●`); break;
      case 'draw': out.push(`🃏${e.amount}`); break;
      case 'preserve': out.push('⏸'); break;
      case 'selfDamage': out.push(`-${e.amount}❤️`); break;
      case 'reveal': out.push('👀'); break;
      case 'delay': out.push('⏳'); break;
    }
  }
  return out;
}

/** Plain-words summary of effects, for loot and detail views. */
export function brief(effects: Effect[]): string {
  return effects.map((e) => {
    switch (e.kind) {
      case 'damage': return `${e.amount} damage${e.vsTag ? ` (x${e.vsTag.mult} vs ${e.vsTag.tag})` : ''}`;
      case 'block': return `block ${e.amount}`;
      case 'heal': return `heal ${e.amount}`;
      case 'status': return `${STATUS_UI[e.status]?.[1] ?? e.status} ${e.stacks}`;
      case 'stripBlock': return 'break block';
      case 'interrupt': return 'stop a move';
      case 'resonance': return `+${e.amount} energy`;
      case 'draw': return `draw ${e.amount}`;
      case 'preserve': return 'pause healing';
      case 'selfDamage': return `lose ${e.amount} HP`;
      case 'reveal': return `see ${e.turns} moves ahead`;
      case 'delay': return 'push its move back';
    }
  }).join(' · ');
}

export class UI {
  private $ = {
    hud: document.getElementById('hud')!,
    labels: document.getElementById('labels')!,
    map: document.getElementById('map')!,
    context: document.getElementById('context')!,
    bubble: document.getElementById('mochi-bubble')!,
    combat: document.getElementById('combat')!,
    overlay: document.getElementById('overlay')!,
    flash: document.getElementById('flash')!,
    toasts: document.getElementById('toasts')!,
    debug: document.getElementById('debug')!,
  };
  private busy = false;               // a modal flow is running: world taps are ignored
  private bubbleTimer = 0;
  private lastBubble = 0;
  private debugOn = new URLSearchParams(location.search).has('debug');
  private enemyTurn = false;          // the enemy's move is playing out: input waits
  private tutIdx = 0;                 // first-battle tips

  constructor(private session: Session, private r: Renderer, private audio: Audio) {
    r.onFrame = () => this.frame();
    r.encounterModel = (id) => ENEMIES[ENCOUNTERS[id]?.enemy]?.model;
    r.renderer.domElement.addEventListener('pointerup', (e) => this.onTap(e));
    session.bus.on((e) => {
      switch (e.type) {
        case 'evidence': this.toast(`📒 New clue: ${e.title}`, 'discovery'); this.audio.sfx('discovery'); break;
        case 'weakness': this.toast(`💡 ${ENEMIES[e.enemyId].name}: you found its ${LAYER_NAME[e.layer as keyof typeof LAYER_NAME] ?? e.layer} weakness!`, 'discovery'); break;
        case 'combo': this.comboPop(e.name, e.firstTime); this.audio.sfx('combo'); break;
        case 'evolution': this.toast(`⭐ ${CARDS[e.from].name} grew into ${CARDS[e.to].name}!`, 'combo'); break;
        case 'damage':
          if (e.target === 'enemy' && e.amount > 0) {
            const maxHp = this.session.combat?.s.enemy.maxHp ?? 100;
            const big = e.amount >= maxHp * 0.12;
            const great = (e.mult ?? 1) >= 1.3, weak = (e.mult ?? 1) < 0.95;
            const size = Math.min(2.2, 0.9 + e.amount / 14) * (great ? 1.2 : 1);
            this.floatNum(`${e.amount}`, 'enemy', e.element ? ELEMENTS[e.element as ElementId].color : '#fff', size, great ? 'GREAT!' : weak ? 'weak…' : undefined);
            this.r.react('enemy', 'hit');
            this.r.burst(e.element ? ELEMENTS[e.element as ElementId].glow : 0xffffff);
            this.audio.sfx(great || big ? 'crit' : 'hit');
            if (great || big) { this.hitStop(); this.shake(great && big ? 3 : 2); } else this.shake(1);
          }
          if (e.target === 'player') {
            this.floatNum(e.amount ? `-${e.amount}` : 'BLOCKED!', 'player', e.amount ? '#ff5a7a' : '#7fd8ff', e.amount ? Math.min(2, 0.9 + e.amount / 16) : 1);
            this.r.react('player', 'hit');
            if (e.amount) { this.audio.sfx('hurt'); this.shake(e.amount >= 10 ? 2 : 1); this.flash('hurt'); } else this.audio.sfx('block');
          }
          break;
        case 'mochi': this.r.react('mochi', e.ability === 'magical_bark' ? 'bark' : 'happy'); this.audio.sfx('bark'); break;
        case 'phase': if (e.text) this.toast(e.text, 'combo'); break;
        case 'adapted': this.toast(`🙅 ${ENEMIES[e.enemyId].name} got used to ${ELEMENTS[e.element as ElementId].glyph} ${ELEMENTS[e.element as ElementId].name}. Mix it up!`, 'info'); break;
        case 'companion': this.r.react('companion', 'cast'); if (e.combo) this.comboPop(e.ability, false); this.audio.sfx('combo'); break;
        case 'living': this.toast(`🌱 ${e.text ?? `${e.name} grew`}`, 'combo'); break;
        case 'aspect': this.toast(`🎁 You found one of the Seven Gifts`, 'combo'); this.audio.sfx('legendary'); break;
        case 'saved': break;
      }
    });
    window.addEventListener('resize', () => { if (!this.$.map.hidden) this.renderMap(); });
    window.addEventListener('pagehide', () => this.session.save());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.session.save(); });
  }

  // =================================================================== title
  showTitle() {
    clear(this.$.overlay);
    this.$.hud.hidden = true;
    this.$.combat.hidden = true;
    this.$.bubble.hidden = true;
    const tz = ZONES[this.session.state.location.zone];
    this.r.setZone(tz.world, tz.theme ?? 'lantern_row', tz.mirror ?? 'ash');
    this.r.setWorld(this.session.state.location.world);
    this.r.placePlayer(this.session.state.location.x, this.session.state.location.z);
    const hasSave = this.session.saves.hasSave() && !!this.session.state.flags.intro_done;
    const el = h('div.title-screen', { 'data-testid': 'title' },
      h('div.logo', {}, h('div.the', {}, 'THE'), h('h1', {}, 'ETERNAL', h('br'), 'VEIL'), h('div.tag', {}, 'A seaside town that forgot · a dream that remembers')),
      h('div.menu', {},
        hasSave ? h('button.btn.primary', { 'data-testid': 'continue', onclick: () => { this.audio.unlock(); el.remove(); this.enterGame(); } }, 'Continue') : null,
        h('button.btn' + (hasSave ? '.ghost' : '.primary'), { 'data-testid': 'new-game', onclick: () => { this.audio.unlock(); el.remove(); this.session.newGame(); this.enterGame(); } }, hasSave ? 'New Game' : 'Begin'),
        h('div.muted', { style: { textAlign: 'center', fontSize: '12px' } }, 'v1.1 · Pick your path on the map. Tap a stop to go there.'),
      ));
    this.$.overlay.append(el);
    if (this.session.recovered) this.toast('Your last save was damaged — recovered from backup.', 'discovery');
  }

  enterGame() {
    const st = this.session.state;
    if (st.combat) { this.resumeCombat(); return; }
    if (st.pendingLoot) { this.showLoot(); return; }
    this.explore();
    if (!st.flags.intro_done) this.playScene('intro').then(() => this.explore());
  }

  // =================================================================== exploration
  explore() {
    const st = this.session.state;
    const zone = ZONES[st.location.zone];
    this.busy = false;
    this.r.exitCombat();
    document.body.classList.remove('in-combat');
    this.r.setZone(zone.world, zone.theme ?? (zone.world === 'kasumi' ? 'lantern_row' : 'ash'), zone.mirror ?? (zone.world === 'kasumi' ? 'ash' : 'lantern_row'));
    this.r.setWorld(zone.world);
    this.r.bounds = zone.bounds;
    this.r.placePlayer(st.location.x, st.location.z);
    this.refreshPois();
    this.audio.ambient(zone.world);
    this.audio.setMood(zone.id === 'the_lantern' ? 'lantern' : zone.world);
    this.$.combat.hidden = true;
    this.$.hud.hidden = false;
    this.$.bubble.hidden = false;
    this.$.map.hidden = false;
    this.$.labels.hidden = true;
    this.renderHud();
    this.renderMap();
    this.mochiSay(MOCHI_IDLE[zone.world][Math.floor(Math.random() * MOCHI_IDLE[zone.world].length)]);
  }

  private refreshPois() {
    this.r.setPois(this.session.pois(), (id) => this.session.visited(id));
    this.renderMap();
  }

  // =================================================================== 2D path map
  /**
   * The place as a branching map, read bottom to top (see systems/map.ts): the entrance and ways
   * back at the bottom, stops in the middle, the boss and new places at the top. Lines show which
   * stops lead where; the star marks a good next stop. The 3D place stays behind it as a backdrop.
   */
  renderMap() {
    const st = this.session.state;
    const root = this.$.map;
    const m: PathMap = buildMap(st);
    const cur = currentNode(st, m);
    const sug = suggested(st, m);
    clear(root);
    const W = Math.min(window.innerWidth, 560);
    // Fit the whole map between the header and Mochi's bubble when the screen allows it, so the
    // boss (the goal) is always in view; very tall maps scroll.
    const nRows = m.rows.length;
    const TOP = Math.max(150, this.$.hud.getBoundingClientRect().bottom + 44), BOTTOM = 130, MARGIN = 50;
    const ROW_H = Math.max(84, Math.min(124, (window.innerHeight - TOP - BOTTOM - 40) / Math.max(1, nRows)));
    const H = TOP + nRows * ROW_H + BOTTOM + 40;
    const pos = (row: number, u: number) => ({ x: MARGIN + u * (W - 2 * MARGIN), y: TOP + (nRows - 1 - row) * ROW_H + 20 });
    const start = { x: W / 2, y: TOP + nRows * ROW_H + 20 };
    const P = new Map<string, { x: number; y: number }>();
    for (const n of m.rows.flat()) P.set(n.id, pos(n.row, n.u));
    m.back.forEach((n, i) => P.set(n.id, { x: i % 2 === 0 ? MARGIN : W - MARGIN, y: start.y }));

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', String(W)); svg.setAttribute('height', String(H));
    svg.classList.add('map-lines');
    const line = (a: { x: number; y: number }, b: { x: number; y: number }, cls: string) => {
      const l = document.createElementNS(svgNS, 'line');
      l.setAttribute('x1', String(a.x)); l.setAttribute('y1', String(a.y)); l.setAttribute('x2', String(b.x)); l.setAttribute('y2', String(b.y));
      l.setAttribute('class', cls);
      svg.append(l);
    };
    for (const n of m.rows[0] ?? []) line(start, P.get(n.id)!, visitedPoi(st, n.id) ? 'taken' : 'open');
    for (const [a, b] of m.edges) line(P.get(a)!, P.get(b)!, visitedPoi(st, a) && visitedPoi(st, b) ? 'taken' : visitedPoi(st, a) ? 'open' : 'later');

    const inner = h('div.map-inner', { style: { width: `${W}px`, height: `${H}px` } }, svg);
    const node = (id: string, poi: PoiDef, at: { x: number; y: number }, extra = '') => {
      const open = reachable(st, m, id);
      const seen = visitedPoi(st, id);
      const cls = `.map-node.k-${poi.kind}${extra}${seen ? '.visited' : ''}${open ? '' : '.locked'}${id === sug ? '.suggested' : ''}${id === cur ? '.here' : ''}`;
      return h('button' + cls, {
        'data-poi': id, 'aria-label': `${poi.label}${open ? '' : ' (locked)'}`,
        style: { left: `${at.x}px`, top: `${at.y}px`, '--c': POI_COLOR[poi.kind] } as any,
        onclick: () => { if (this.busy || this.$.overlay.childElementCount) return; this.audio.unlock(); this.goInteract(id); },
      },
      h('span.ico', {}, poi.travel ? (isBack(poi) ? '↩' : '🚪') : POI_ICON[poi.kind]),
      h('span.lbl', {}, poi.label),
      id === sug ? h('span.star', {}, '⭐') : null,
      id === cur ? h('span.you', {}, '🐶') : null,
      seen && !poi.repeatable ? h('span.tick', {}, '✓') : null);
    };
    const isBack = (p: PoiDef) => m.back.some((b) => b.id === p.id);
    for (const n of m.rows.flat()) inner.append(node(n.id, n.poi, P.get(n.id)!, n.band === 'top' ? '.top' : ''));
    for (const n of m.back) inner.append(node(n.id, n.poi, P.get(n.id)!, '.back'));
    inner.append(h('div.map-start' + (cur ? '' : '.here'), { style: { left: `${start.x}px`, top: `${start.y}px` } }, h('span.ico', {}, '🏁'), h('span.lbl', {}, 'Way in'), cur ? null : h('span.you', {}, '🐶')));
    root.append(inner);
    // Keep the player's spot (or the suggested stop) in view.
    const focus = P.get(cur ?? sug ?? '') ?? start;
    requestAnimationFrame(() => { root.scrollTop = Math.max(0, focus.y - root.clientHeight * 0.55); });
  }

  renderHud() {
    const st = this.session.state;
    const zone = ZONES[st.location.zone];
    const evidenceCount = Object.keys(st.archive.evidence).length;
    clear(this.$.hud);
    this.$.hud.append(
      h('div.where.panel', {},
        h('div.zone', { 'data-testid': 'zone-name' }, zone.name),
        h('div.sub', {}, zone.subtitle),
        h('div.objective', { 'data-testid': 'objective' }, h('span', {}, '🎯'), h('span', {}, h('b', {}, 'Goal: '), currentObjective(st)))),
      h('div.icons', {},
        h('button.icon-btn.panel', { 'aria-label': 'Journal', 'data-testid': 'open-journal', onclick: () => this.openJournal() }, '📖', h('span.badge', {}, String(evidenceCount))),
        h('button.icon-btn.panel', { 'aria-label': 'Settings', 'data-testid': 'open-settings', onclick: () => this.openSettings() }, '⚙')),
    );
  }

  private onTap(e: PointerEvent) {
    // The map replaced walking: taps on the 3D backdrop do nothing while exploring.
    if (this.busy || this.r.mode === 'explore' || this.$.overlay.childElementCount > 0) return;
    this.audio.unlock();
    // Tapping a marker (or its label) walks there and interacts on arrival.
    let best: { id: string; d: number } | null = null;
    for (const p of this.session.pois()) {
      const s = this.r.project(p.pos[0], 1.2, p.pos[1]);
      const d = Math.hypot(s.x - e.clientX, s.y - e.clientY);
      if (d < 64 && (!best || d < best.d)) best = { id: p.id, d };
    }
    if (best) { this.goInteract(best.id); return; }
    const g = this.r.groundAt(e.clientX, e.clientY);
    if (g) { this.r.walkTo(g.x, g.z); }
  }

  goInteract(poiId: string) {
    const p = this.session.pois().find((x) => x.id === poiId);
    if (!p) return;
    const m = buildMap(this.session.state);
    if (!reachable(this.session.state, m, poiId)) {
      this.audio.sfx('tap');
      this.toast('🔒 Not yet: visit a stop below it that has a line leading here.', 'info');
      return;
    }
    // Hop along the map: the 3D backdrop follows to the spot, then the stop plays.
    this.session.setPosition(p.pos[0], p.pos[1]);
    this.r.placePlayer(p.pos[0], p.pos[1]);
    this.renderMap();
    this.interact(poiId);
  }

  private frame() {
    this.$.labels.hidden = true;
    this.$.context.hidden = true;
    const exploring = this.r.mode === 'explore';
    this.$.map.hidden = !exploring || this.$.hud.hidden;
    this.$.map.classList.toggle('busy', this.busy);
    // Mochi occasionally comments while you look at the map.
    const now = performance.now();
    if (exploring && now - this.lastBubble > 22000 && !this.busy) this.mochiSay(MOCHI_IDLE[this.session.state.location.world][Math.floor(Math.random() * 4)]);
    this.debug();
  }

  private debug() {
    this.$.debug.hidden = !this.debugOn;
    if (!this.debugOn) return;
    const s = this.r.stats;
    const mem = (performance as any).memory ? `\nheap ${Math.round((performance as any).memory.usedJSHeapSize / 1048576)}MB` : '';
    this.$.debug.textContent = `fps ${s.fps}  tier ${this.r.quality.tier}\ncalls ${s.drawCalls}  tris ${s.triangles}\ngeo ${s.geometries}  tex ${s.textures}${mem}`;
  }

  mochiSay(text: string) {
    this.lastBubble = performance.now();
    clear(this.$.bubble);
    this.$.bubble.className = 'panel';
    this.$.bubble.append(h('span.face', {}, '🐶'), h('span', {}, text));
    this.$.bubble.style.opacity = '1';
    clearTimeout(this.bubbleTimer);
    this.bubbleTimer = window.setTimeout(() => (this.$.bubble.style.opacity = '0'), 6000);
  }

  // =================================================================== interactions
  async interact(poiId: string) {
    if (this.busy) return;
    const action = this.session.poiAction(poiId);
    if (action.type === 'none') return;
    this.busy = true;
    this.r.stop();
    this.audio.sfx('tap');
    this.session.markVisited(poiId);
    try {
      await this.runAction(action, poiId);
    } finally {
      this.busy = false;
    }
  }

  private async runAction(action: PoiAction, poiId: string): Promise<void> {
    switch (action.type) {
      case 'scene': {
        await this.playScene(action.scene);
        if (action.then) await this.runAction(action.then, poiId);
        else this.afterExploreAction();
        if (action.opens) this.openJournal(action.opens);
        return;
      }
      case 'travel':
        await this.travel(action.world, action.zone);
        return;
      case 'ending':
        await this.endingChoice();
        this.afterExploreAction();
        return;
      case 'minigame': {
        this.r.react('mochi', 'happy');
        const ok = await this.playMinigame(action.minigame, action.poi);
        const res = this.session.completeMinigame({ poi: action.poi }, !!ok);
        if (res.scene) await this.playScene(res.scene);
        else if (ok === false) this.mochiSay('We\'ll get it next time. We always do. (You can try here again.)');
        this.afterExploreAction();
        return;
      }
      case 'puzzle': {
        const solved = await this.puzzle(action.puzzle);
        if (solved) {
          this.session.completePuzzle(action.puzzle);
          this.audio.sfx('discovery');
          await this.playScene(PUZZLES[action.puzzle].solvedScene);
        }
        this.afterExploreAction();
        return;
      }
      case 'encounter':
        await this.encounterPrompt(action.encounter, action.minigame);
        return;
    }
  }

  private afterExploreAction() {
    this.refreshPois();
    this.renderHud();
  }

  async travel(world: Reality, zone: string) {
    this.flash(world);
    this.audio.sfx('switch');
    await wait(450);
    this.session.doTravel(world, zone);
    this.explore();
  }

  flash(kind: 'veil' | 'kasumi' | 'loot' | 'hurt') {
    const f = this.$.flash;
    f.className = '';
    void f.offsetWidth;
    f.className = kind;
  }

  /** Runs any mini-game family. `key` selects authored content (encounter or POI id). */
  playMinigame(type: MinigameId, key: string): Promise<boolean | null> {
    switch (type) {
      case 'neuralBreach': return neuralBreach(this.$.overlay);
      case 'mochiDiscovery': return mochiDiscovery(this.$.overlay);
      case 'echoDeduction': return echoDeduction(this.$.overlay, key);
      case 'resonanceAlign': return resonanceAlign(this.$.overlay);
      case 'shadowPursuit': return shadowPursuit(this.$.overlay);
      case 'socialGambit': return socialGambit(this.$.overlay, key);
    }
  }

  /** Environmental puzzle: look through the other reality to read the answer. */
  private puzzle(id: string): Promise<boolean> {
    const def = PUZZLES[id];
    return new Promise((resolve) => {
      const setting = def.dials.map(() => 0);
      let lens: Reality = this.session.state.location.world;
      const view = h('div.entry');
      const dials = h('div.row', { style: { justifyContent: 'center', gap: '8px', margin: '10px 0' } });
      const status = h('div.muted', {}, 'Set the dials. Nothing here is timed.');
      const draw = () => {
        clear(view);
        view.append(h('b', {}, lens === 'kasumi' ? '☀️ What you see awake' : '💭 What you see in the Dream'), lens === 'kasumi' ? def.kasumiView : def.veilView);
        clear(dials);
        def.dials.forEach((d, i) => dials.append(h('button.btn', { 'data-dial': i, style: { minWidth: '56px', fontSize: '22px' }, onclick: () => { setting[i] = (setting[i] + 1) % d.length; this.audio.sfx('tap'); draw(); } }, d[setting[i]])));
      };
      const bg = h('div.modal-bg.center', { 'data-testid': 'puzzle' },
        h('div.sheet', {}, h('h2', {}, def.title), view,
          h('button.btn.ghost', { 'data-testid': 'puzzle-lens', style: { width: '100%' }, onclick: () => { lens = lens === 'kasumi' ? 'veil' : 'kasumi'; this.flash(lens); this.audio.sfx('switch'); draw(); } }, '💭 Daydream (look at it the other way)'),
          dials, status,
          h('div.row', {},
            h('button.btn.primary', { 'data-testid': 'puzzle-try', onclick: () => {
              if (checkPuzzle(def, setting)) { bg.remove(); resolve(true); }
              else { status.textContent = 'Nothing happens. Try looking at it the other way.'; this.audio.sfx('hurt'); }
            } }, 'Try'),
            h('button.btn.ghost', { onclick: () => { bg.remove(); resolve(false); } }, 'Leave it for now'))));
      exposeTestHook('__puzzleSolution', def.solution);
      this.$.overlay.append(bg);
      draw();
    });
  }

  // =================================================================== dialogue
  playScene(id: string): Promise<void> {
    const sc = SCENES[id];
    return new Promise((resolve) => {
      let i = 0;
      const wrap = h('div', { style: { position: 'absolute', inset: '0', pointerEvents: 'auto' }, 'data-testid': 'dialogue' });
      if (sc.cinematic) wrap.classList.add('letterbox');
      if (sc.title) wrap.append(h('div.scene-title', {}, sc.title));
      const box = h('div.box.panel');
      const dlg = h('div.dialogue', {}, box);
      wrap.append(dlg);
      this.$.overlay.append(wrap);
      const render = () => {
        const line = sc.lines[i];
        const sp = SPEAKERS[line.speaker] ?? { name: line.speaker, color: '#fff' };
        clear(box);
        if (portraitOf(line.speaker)) box.append(h('div.portrait', {}, portraitOf(line.speaker)!));
        if (sp.name) box.append(h('div.who', { style: { color: sp.color } }, sp.name));
        box.append(h('div.text', { style: line.speaker === 'narrator' ? { fontStyle: 'italic', color: '#d8d0ff' } : {} }, line.text), h('div.next', {}, i < sc.lines.length - 1 ? 'tap ▸' : 'tap to continue ▸'));
        if (line.speaker === 'mochi') this.r.react('mochi', line.mood === 'happy' ? 'happy' : 'bark');
      };
      const finish = () => { wrap.remove(); this.session.completeScene(id); resolve(); };
      const offerChoices = () => {
        clear(box);
        box.append(h('div.text', {}, 'How do you answer?'),
          h('div.row.choices', {}, ...sc.choices!.map((c, ci) => h('button.btn' + (ci === 0 ? '.primary' : '.ghost'), {
            'data-choice': String(ci),
            onclick: (e: Event) => { e.stopPropagation(); this.session.chooseOption(id, ci); finish(); },
          }, c.label))));
      };
      let choosing = false;
      wrap.addEventListener('click', () => {
        if (choosing) return;
        this.audio.sfx('tap');
        i++;
        if (i >= sc.lines.length) {
          if (sc.choices?.length && this.session.state.flags[`chose_${id}`] === undefined) { choosing = true; offerChoices(); }
          else finish();
        } else render();
      });
      render();
    });
  }

  // =================================================================== encounter
  private encounterPrompt(encId: string, mg?: { type: MinigameId; pitch: string }): Promise<void> {
    const enc = ENCOUNTERS[encId];
    const def = ENEMIES[enc.enemy];
    const view = intelView(this.session.state, def);
    const k = knowledge(this.session.state, def.id);
    return new Promise((resolve) => {
      const go = async (useMg: boolean) => {
        bg.remove();
        let buffs: string[] = [];
        if (useMg && mg) {
          const ok = await this.playMinigame(mg.type, encId);
          if (ok !== null) buffs = this.session.completeMinigame({ encounter: encId }, ok).buffs;
          if (ok) this.toast('Nice! You go in with a head start!', 'discovery');
          else if (ok === false) this.toast('Didn\'t work, but that\'s okay. On to the fight! (Try again next time.)', 'info');
        }
        if (enc.introScene && !this.session.state.flags[`seen_${enc.introScene}`]) await this.playScene(enc.introScene);
        else if (def.tier === 'boss' && enc.introScene) this.toast(`${def.name} again. It remembers you.`, 'combo');
        this.startCombat(encId, buffs);
        resolve();
      };
      const bg = h('div.modal-bg', { 'data-testid': 'encounter-prompt' },
        h('div.sheet', {},
          h('div.muted', { style: { fontSize: '12px', letterSpacing: '.14em', textTransform: 'uppercase' } }, def.tier === 'boss' ? 'Big Trouble' : 'Trouble', ` · ${def.realm}`),
          h('h2', {}, def.name),
          h('div.muted', {}, def.title),
          h('h3', {}, 'What you notice'),
          ...def.visualClues.map((c) => h('div.entry', {}, '👁 ', c)),
          k.encounters > 0 ? h('div.entry', {}, `You know ${['surface', 'behaviour', 'primary', 'origin'].filter((l) => (view as any)[l].state === 'confirmed').length} of its 4 weak spots.`) : null,
          mg ? h('div.entry', { style: { borderColor: 'var(--cyan)' } }, '⌁ ', mg.pitch) : null,
          h('div.row', { style: { marginTop: '12px' } },
            mg ? h('button.btn', { 'data-testid': 'do-minigame', onclick: () => go(true) }, `⌁ ${MG_LABEL[mg.type]}`) : null,
            h('button.btn.primary', { 'data-testid': 'fight', onclick: () => go(false) }, mg ? 'Skip & Fight' : 'Fight')),
          h('button.btn.ghost', { style: { width: '100%', marginTop: '8px' }, onclick: () => { bg.remove(); resolve(); } }, 'Not yet — keep exploring'),
        ));
      this.$.overlay.append(bg);
    });
  }

  // =================================================================== endings
  /** The Last Memory Protocol: choose what happens to the two worlds. Can be revisited. */
  private endingChoice(): Promise<void> {
    return new Promise((resolve) => {
      const opts = this.session.endings();
      const pick = async (id: string) => {
        bg.remove();
        const { scene, epilogue } = this.session.chooseEnding(id);
        this.audio.sfx('legendary');
        await this.playScene(scene);
        await this.playScene(epilogue);
        this.toast('✦ THE END — but Mochi says the walk isn\'t over. Keep exploring.', 'combo');
        resolve();
      };
      const bg = h('div.modal-bg', { 'data-testid': 'endings' },
        h('div.sheet', {},
          h('div.muted', { style: { fontSize: '12px', letterSpacing: '.14em', textTransform: 'uppercase' } }, 'ECHO · The last choice'),
          h('h2', {}, 'What happens to the town and the Dream?'),
          ...opts.map((o) => h('div.entry' + (o.available ? '' : '.locked'), { style: o.available ? {} : { opacity: '.6' } },
            h('b', {}, o.title), h('div', {}, o.choice), h('div.muted', {}, o.summary),
            o.missing?.length ? h('div.muted', {}, 'Still missing: ', o.missing.join(' · ')) : null,
            o.available ? h('button.btn.primary', { 'data-ending': o.id, style: { marginTop: '6px' }, onclick: () => pick(o.id) }, 'Choose this') : null)),
          h('button.btn.ghost', { style: { width: '100%', marginTop: '8px' }, onclick: () => { bg.remove(); resolve(); } }, 'Not yet — there is more to remember'),
        ));
      this.$.overlay.append(bg);
    });
  }

  // =================================================================== combat
  private startCombat(encId: string, buffs: string[]) {
    const eng = this.session.startEncounter(encId, buffs);
    this.audio.setMood('combat');
    this.beginCombatView(ENEMIES[eng.s.enemyId].model, eng.s.reality);
    if (ENEMIES[eng.s.enemyId].tier === 'boss') this.flash(eng.s.reality);
  }

  private resumeCombat() {
    const c = this.session.combat!;
    this.beginCombatView(ENEMIES[c.s.enemyId].model, c.s.reality);
    if (c.s.outcome) { this.endCombat(); return; } // the app closed during the victory banner
    this.toast('Battle resumed where you left off.', 'discovery');
  }

  private beginCombatView(model: string, reality: Reality) {
    this.busy = true;
    this.$.hud.hidden = true;
    this.$.bubble.hidden = true;
    this.$.context.hidden = true;
    const zone = ZONES[this.session.state.location.zone];
    this.r.setZone(zone.world, zone.theme ?? 'lantern_row', zone.mirror ?? 'ash');
    const ally = this.session.combat?.s.companion ? CHARACTERS[this.session.combat.s.companion.id].combat?.model : undefined;
    this.r.enterCombat(model, reality, ally);
    this.audio.ambient(reality);
    this.$.combat.hidden = false;
    document.body.classList.add('in-combat');
    this.renderCombat();
  }

  renderCombat() {
    const eng = this.session.combat;
    if (!eng) return;
    const s = eng.s;
    const def = eng.def;
    const intent = eng.intentDef();
    this.r.enemyMood = intent.tags.includes('charging') && !s.enemy.intentCancelled ? 'kindling' : '';
    const root = this.$.combat;
    clear(root);
    root.classList.toggle('enemy-turn', this.enemyTurn);
    const statusChips = Object.entries(s.enemy.statuses).filter(([, n]) => (n ?? 0) > 0).map(([k, n]) => {
      const [ico, label] = STATUS_UI[k as StatusId] ?? ['•', k];
      return h('span.chip.status', { title: label }, `${ico} ${label} ${n}`);
    });
    for (const el of s.enemy.adapted ?? []) statusChips.push(h('span.chip.status.bad', {}, `🙅 Used to ${ELEMENTS[el].glyph}`));
    if (s.enemy.fractured) statusChips.unshift(h('span.chip.status.gold', {}, '✨ Breakthrough!'));
    const traits = eng.traits();
    const dmgShown = intent.damage ? Math.round(intent.damage * (traits.damageDealtMult ?? 1) * s.enemy.damageMult * ((s.enemy.statuses.chill ?? 0) > 0 ? 0.75 : 1) * (s.enemy.distracted ? 0.5 : 1)) : 0;
    const charging = intent.tags.includes('charging') && !s.enemy.intentCancelled;
    const phase = def.phases.find((p) => p.id === s.enemy.phase)!;
    const upcoming = s.revealed > 0 ? eng.previewIntents(2) : [];
    const k = knowledge(this.session.state, def.id);
    const bw = def.weaknesses.find((w) => w.layer === 'behaviour');

    // Which cards in hand can answer the current move? Those glow and the bubble says so.
    const stops = (uid: string) => {
      if (s.enemy.intentCancelled) return false;
      const card = eng.cardOf(uid);
      const face = card.faces[s.reality];
      if (face.effects.some((e) => (e.kind === 'interrupt' && e.tags.some((t) => intent.tags.includes(t))) || (e.kind === 'status' && e.status === 'staggered') || e.kind === 'delay')) return true;
      return k.behaviour === 'confirmed' && !!bw && bw.element === card.element && (!bw.reality || bw.reality === s.reality) && (bw.reactsToTags ?? []).some((t) => intent.tags.includes(t));
    };
    const canStop = s.hand.some(stops);

    let bigLine: string, ico: string;
    if (s.enemy.intentCancelled) { ico = '😵'; bigLine = 'Stopped! It can\'t move'; }
    else if (charging) { ico = '⚡'; bigLine = 'Winding up a BIG hit!'; }
    else if (dmgShown) { ico = '👊'; bigLine = `Will hit you for ${dmgShown}`; }
    else if (intent.block) { ico = '🛡'; bigLine = `Will block ${intent.block}`; }
    else if (intent.heal) { ico = '💚'; bigLine = `Will heal ${intent.heal}`; }
    else { ico = '❔'; bigLine = intent.name; }
    const extra = [dmgShown && (intent.block || intent.heal) ? (intent.block ? `+ block ${intent.block}` : `+ heal ${intent.heal}`) : ''].filter(Boolean).join(' ');

    const enemyPanel = h('div.enemy-panel.panel', { 'data-testid': 'enemy-panel' },
      h('div.top', {},
        h('div.name', {}, def.name),
        def.phases.length > 1 ? h('div.phase', {}, phase.name) : null,
        h('button.icon-btn', { 'data-testid': 'open-intel', 'aria-label': 'What do I know about it?', onclick: () => this.openIntel() }, '🔍')),
      h('div.bar.big', {}, h('i', { style: { width: `${(s.enemy.hp / s.enemy.maxHp) * 100}%` } }), h('span', { 'data-testid': 'enemy-hp' }, `❤️ ${s.enemy.hp} / ${s.enemy.maxHp}${s.enemy.block ? `   🛡 ${s.enemy.block}` : ''}`)),
      statusChips.length ? h('div.statuses', {}, ...statusChips) : null,
      h('div.intent' + (s.enemy.intentCancelled ? '.cancelled' : '') + (charging ? '.charging' : '') + (canStop ? '.stoppable' : ''), { 'data-testid': 'intent' },
        h('span.ico', {}, ico),
        h('div', {},
          h('div.what', {}, bigLine, extra ? h('span.extra', {}, ' ' + extra) : null),
          h('div.desc', {}, `${intent.name}${intent.telegraph ? ' · ' + intent.telegraph : ''}`),
          canStop ? h('div.hint', {}, '✋ A glowing card can stop this!') : charging && !s.enemy.intentCancelled ? h('div.hint', {}, '🛡 Block up, or find a way to stop it') : null),
        dmgShown && !s.enemy.intentCancelled ? h('span.dmg', {}, String(dmgShown)) : null),
      upcoming.length ? h('div.upcoming', {}, `🐾 Mochi smells: ${upcoming.map((i) => i.name).join(' → ')}`) : null,
    );

    // Breakthrough: a special action that only appears once you know what is really wrong.
    const oa = eng.originActions();
    let originBtn: HTMLElement | null = null;
    if (oa.resolve) originBtn = h('button.origin-btn' + (oa.resolve.ready ? '' : '.notready'), { 'data-testid': 'origin-resolve', disabled: !oa.resolve.ready, onclick: () => { eng.resolve(); this.afterCombatAction(); } }, oa.resolve.ready ? `🕊 Make peace: ${oa.resolve.name}` : `🕊 ${oa.resolve.name} · ${oa.resolve.reason}`);
    else if (oa.fracture) originBtn = h('button.origin-btn' + (oa.fracture.ready ? '' : '.notready'), { 'data-testid': 'origin-fracture', disabled: !oa.fracture.ready, onclick: () => { eng.fracture(); this.audio.sfx('legendary'); this.flash('loot'); this.shake(2); this.afterCombatAction(); } }, oa.fracture.ready ? `✨ Breakthrough: ${oa.fracture.name} (${'●'.repeat(oa.fracture.cost)} + a ${ELEMENTS[def.origin!.element].glyph} card)` : `✨ ${oa.fracture.name} · ${oa.fracture.reason}`);

    const hand = h('div.hand', { 'data-testid': 'hand' }, ...s.hand.map((uid) => {
      const card = eng.cardOf(uid);
      const face = card.faces[s.reality];
      const playable = eng.canPlay(uid) && !this.enemyTurn;
      const combos = findCombos(s.chain, card.element, s.reality);
      const hint = eng.hitHint(uid);
      const counter = stops(uid);
      let tag: HTMLElement | null = null;
      if (hint === 'absorb') tag = h('span.tag.absorb', {}, '💚 HEALS IT');
      else if (counter) tag = h('span.tag.counter', {}, '✋ STOPS IT');
      else if (combos.length) tag = combos.some((c) => this.session.state.codex.combos.includes(c.id)) ? h('span.tag.combo', {}, `✨ ${combos[0].name}`) : h('span.tag.resonates', {}, '✨ COMBO?');
      else if (hint === 'strong') tag = h('span.tag.strong', {}, '💥 GREAT MATCH');
      else if (hint === 'weak') tag = h('span.tag.weak', {}, '😐 WEAK');
      const icons = effectIcons(face.effects);
      const el = h('button.card.el-' + card.element + (playable ? '' : '.unplayable') + (counter ? '.glow-counter' : '') + (combos.length ? '.glow-combo' : ''), { 'data-testid': 'card', 'data-card': card.id, 'aria-label': `${card.name}: ${face.text}` },
        h('span.cost', {}, String(card.cost)),
        h('div.glyph', {}, ELEMENTS[card.element].glyph, h('span.elname', {}, ELEMENTS[card.element].name)),
        h('div.fx', {}, ...icons.map((t, i) => h('span' + (i === 0 ? '.main' : ''), {}, t))),
        h('div.cname', {}, card.name), tag);
      let pressT = 0, longFired = false;
      el.addEventListener('pointerdown', () => { longFired = false; pressT = window.setTimeout(() => { longFired = true; this.cardDetail(card.id, s.reality); }, 450); });
      el.addEventListener('pointerup', () => clearTimeout(pressT));
      el.addEventListener('pointerleave', () => clearTimeout(pressT));
      el.addEventListener('click', () => {
        if (longFired || this.enemyTurn) return;
        if (!eng.canPlay(uid)) { this.toast(`Not enough energy: this needs ${card.cost} ●`, 'info'); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); return; }
        const rect = el.getBoundingClientRect();
        this.flyCard(el, rect);
        eng.playCard(uid);
        this.r.react('player', 'cast');
        this.audio.sfx('card', card.element);
        this.tutorialStep('played');
        this.afterCombatAction();
      });
      return el;
    }));

    const toDream = s.reality === 'kasumi';
    const realityBtn = h('button.reality-btn.' + (toDream ? 'to-veil' : 'to-kasumi'), { 'data-testid': 'switch-reality', disabled: !eng.canSwitch() || this.enemyTurn, onclick: () => this.doSwitch() },
      h('span.big', {}, toDream ? '💭' : '☀️'), toDream ? 'Daydream' : 'Wake up', h('small', {}, '1 ●'));
    const energy = h('div.energy', { 'data-testid': 'resonance', 'aria-label': `Energy ${s.player.resonance} of ${s.player.maxResonance}` },
      ...Array.from({ length: Math.max(s.player.maxResonance, s.player.resonance) }, (_, i) => h('i' + (i < s.player.resonance ? '.on' : ''))),
      h('span', {}, `${s.player.resonance} energy`));
    const last = s.log[s.log.length - 1];
    const log = h('div.ticker', { 'data-testid': 'combat-log' },
      last ? h('div.' + last.tone, { key: String(s.log.length) }, last.text) : null,
      h('button.icon-btn.small', { 'aria-label': 'Battle log', onclick: () => this.openLog() }, '📜'));
    const noMoves = !this.enemyTurn && !s.hand.some((u) => eng.canPlay(u));
    const playerHp = `❤️ ${s.player.hp} / ${s.player.maxHp}${s.player.block ? `   🛡 ${s.player.block}` : ''}${(s.player.statuses?.regrowth ?? 0) > 0 ? `   🌱 ${s.player.statuses!.regrowth}` : ''}`;
    const bottom = h('div.combat-bottom', {},
      h('div.turn-row', {},
        h('span.turn-pill' + (this.enemyTurn ? '.theirs' : ''), {}, this.enemyTurn ? `${def.name}'s turn…` : `Your turn · ${s.turn}`),
        s.chain ? h('span.chain', {}, `Last card ${ELEMENTS[s.chain].glyph} · a different one may combo`) : h('span.chain.dim', {}, `${s.reality === 'kasumi' ? '☀️ Awake' : '💭 In the Dream'}`),
        log),
      originBtn,
      h('div.player-bar.panel', {},
        h('div.vitals', {},
          h('div.bar.player', {}, h('i', { style: { width: `${(Math.max(0, s.player.hp) / s.player.maxHp) * 100}%` } }), h('span', { 'data-testid': 'player-hp' }, playerHp)),
          energy),
        realityBtn,
        s.companion ? this.companionButton() : null,
        h('button.mochi-btn', { 'data-testid': 'mochi-btn', 'aria-label': 'Mochi abilities', disabled: this.enemyTurn, onclick: () => this.openMochi() }, '🐶', h('span.pips', {}, ...Array.from({ length: MOCHI_GAUGE_MAX }, (_, i) => h('i' + (i < s.mochi.gauge ? '.on' : ''))))),
        h('button.end-btn' + (noMoves ? '.pulse' : ''), { 'data-testid': 'end-turn', disabled: this.enemyTurn, onclick: () => this.endTurnAnimated() }, 'END', h('br'), 'TURN')),
      hand,
    );
    root.append(enemyPanel, bottom);
    if (!this.session.state.flags.tut_battle) this.tutorialStep('show');
  }

  /** The enemy's move plays out with a beat of anticipation instead of resolving instantly. */
  private async endTurnAnimated() {
    const eng = this.session.combat;
    if (!eng || this.enemyTurn || eng.s.outcome) return;
    this.tutorialStep('ended');
    const quick = document.body.classList.contains('reduced-motion');
    this.enemyTurn = true;
    eng.s.discard.push(...eng.s.hand.splice(0)); // the hand leaves the table while they act
    this.renderCombat();
    const intent = eng.intentDef();
    if (!eng.s.enemy.intentCancelled) { this.r.react('enemy', 'cast'); this.callout(`${intent.name}!`, intent.damage ? 'bad' : 'info'); }
    await wait(quick ? 150 : 550);
    eng.endTurn();
    await wait(quick ? 100 : 450);
    this.enemyTurn = false;
    this.afterCombatAction();
    if (!eng.s.outcome) { this.audio.sfx('turn'); this.callout('Your turn', 'good'); }
  }

  private openLog() {
    const eng = this.session.combat;
    if (!eng) return;
    const bg = h('div.modal-bg', { 'data-testid': 'log-sheet', onclick: (e: Event) => { if (e.target === bg) bg.remove(); } },
      h('div.sheet', {}, h('h2', {}, '📜 What happened'),
        ...eng.s.log.slice(-14).map((l) => h('div.entry.log-' + l.tone, {}, l.text)),
        h('button.btn', { style: { width: '100%', marginTop: '8px' }, onclick: () => bg.remove() }, 'Back')));
    this.$.overlay.append(bg);
  }

  /** First battle only: three short tips, each cleared by doing the thing (or tapping Got it). */
  private tutorialStep(ev: 'show' | 'played' | 'ended' | 'next') {
    const st = this.session.state;
    if (st.flags.tut_battle || !this.session.combat) return;
    const TIPS = [
      { target: '.hand', text: 'Tap a card to play it. The number in the corner is its energy cost ●.' },
      { target: '.intent', text: 'This bubble shows the enemy\'s next move. Block 🛡 big hits, or stop them with a glowing card.' },
      { target: '.reality-btn', text: 'Daydream 💭 to see what it really is. Cards change too! Tap END TURN when you\'re out of energy.' },
    ];
    if (ev === 'played' && this.tutIdx === 0) this.tutIdx = 1;
    else if (ev === 'next') this.tutIdx++;
    else if (ev === 'ended') this.tutIdx = this.tutIdx < 2 ? 2 : 3;
    document.querySelectorAll('.tut-focus').forEach((e) => e.classList.remove('tut-focus'));
    document.querySelector('.tutorial')?.remove();
    if (this.tutIdx >= TIPS.length) { st.flags.tut_battle = true; return; }
    const tip = TIPS[this.tutIdx];
    document.querySelector(tip.target)?.classList.add('tut-focus');
    this.$.overlay.append(h('div.tutorial', { 'data-testid': 'tutorial' },
      h('div.tip', {}, h('b', {}, `Tip ${this.tutIdx + 1}/3 `), tip.text,
        h('button.btn.small', { onclick: () => this.tutorialStep('next') }, this.tutIdx === TIPS.length - 1 ? 'Got it!' : 'Next'))));
  }

  private companionButton(): HTMLElement {
    const eng = this.session.combat!;
    const c = eng.s.companion!;
    const def = eng.companionDef()!;
    const av = eng.companionAvailable();
    const cb = def.combat!;
    const comboReady = eng.s.chain === cb.combo.element;
    return h('button.mochi-btn.companion-btn' + (av.ok ? '' : '.cool'), {
      'data-testid': 'companion-btn', 'aria-label': `${def.name}: ${cb.ability.name}${av.ok ? '' : ` (${av.reason})`}`, style: { borderColor: def.color },
      onclick: () => {
        if (!av.ok) { this.toast(`${def.name}: ${av.reason}. ${cb.ability.text}${comboReady ? '' : ` Combo: play ${ELEMENTS[cb.combo.element].name} first.`}`, 'info'); return; }
        if (eng.useCompanion()) this.afterCombatAction();
      },
    }, portraitOf(def.id) ?? '✦', h('span.pips', {}, av.ok ? (comboReady ? 'COMBO' : 'READY') : `${c.cooldown}`));
  }

  private doSwitch() {
    const eng = this.session.combat!;
    if (!eng.switchReality()) return;
    this.flash(eng.s.reality);
    this.audio.sfx('switch');
    this.audio.ambient(eng.s.reality);
    this.r.setWorld(eng.s.reality);
    this.afterCombatAction();
  }

  private afterCombatAction() {
    const eng = this.session.combat;
    if (!eng) return;
    if (this.r.reality !== eng.s.reality) { this.r.setWorld(eng.s.reality); this.flash(eng.s.reality); }
    this.session.save();
    if (eng.s.outcome) { this.renderCombat(); this.endCombat(); return; }
    this.renderCombat();
  }

  private async endCombat() {
    const eng = this.session.combat!;
    const outcome = eng.s.outcome!;
    const def = eng.def;
    // Tips never outlive the battle: whatever was not shown yet is skipped.
    document.querySelector('.tutorial')?.remove();
    document.querySelectorAll('.tut-focus').forEach((e) => e.classList.remove('tut-focus'));
    this.session.state.flags.tut_battle = true;
    this.audio.sfx(outcome === 'defeat' ? 'defeat' : 'victory');
    const banner = h('div.banner', { 'data-testid': 'combat-banner' }, h('div.big', {}, outcome === 'victory' ? 'YOU WON!' : outcome === 'resolved' ? 'PEACE MADE' : 'OOF…',
      h('small', {}, outcome === 'resolved' ? 'You understood what was really wrong' : outcome === 'victory' ? def.name + ' calms down' : 'Mochi drags you to safety…')));
    this.$.overlay.append(banner);
    await wait(1500);
    banner.remove();
    const res = this.session.concludeCombat();
    if (res.outcome === 'defeat') {
      this.$.combat.hidden = true;
      this.r.exitCombat();
      this.mochiSay('We\'re okay. We\'re okay. Everything we learned is in the Notebook. Let\'s try again, smarter.');
      const z = ZONES[this.session.state.location.zone];
      this.session.setPosition(z.spawn[0], z.spawn[1]);
      this.explore();
      return;
    }
    this.showLoot();
  }

  private openIntel() {
    const eng = this.session.combat!;
    const def = eng.def;
    const v = intelView(this.session.state, def);
    const k = knowledge(this.session.state, def.id);
    const layer = (n: string, title: string, st: string, text: string, el?: ElementId) =>
      h('div.layer-row', {}, h('div.lh', {}, h('span', {}, `${n} · ${title}`), h('span.state-' + st, {}, st)), h('div.lt', {}, el ? h('span.chip.el-' + el, { style: { color: 'var(--el)' } }, ELEMENTS[el].glyph + ' ' + ELEMENTS[el].name) : '', ' ', text));
    const related = Object.values(EVIDENCE).filter((e) => e.relatesTo?.includes(def.id) && this.session.state.archive.evidence[e.id]);
    const hypo = (Object.keys(ELEMENTS) as ElementId[]).map((el) => h('button.chip.el-' + el, {
      style: { color: k.hypotheses.includes(el) ? '#0b0716' : 'var(--el)', background: k.hypotheses.includes(el) ? 'var(--el)' : undefined, minHeight: '40px', padding: '6px 14px' },
      onclick: () => { toggleHypothesis(this.session.state, def.id, el); bg.remove(); this.openIntel(); },
    }, `${ELEMENTS[el].glyph} ${ELEMENTS[el].name}`));
    const bg = h('div.modal-bg', { 'data-testid': 'intel', onclick: (e: Event) => { if (e.target === bg) bg.remove(); } },
      h('div.sheet', {},
        h('h2', {}, def.name), h('div.muted', {}, `In ${eng.realityName()}: ${eng.traits().description}`),
        h('h3', {}, 'Its four weak spots'),
        layer('1', 'Obvious', v.surface.state, v.surface.state === 'confirmed' ? v.surface.text : `Visual clue: ${v.surface.clue}`, v.surface.element),
        layer('2', 'Timing', v.behaviour.state, v.behaviour.text, v.behaviour.element),
        layer('3', 'Secret', v.primary.state, v.primary.text, v.primary.element),
        layer('4', 'The real problem', v.origin.state, v.origin.text),
        h('h3', {}, 'Your hypotheses'), h('div.row', {}, ...hypo),
        h('h3', {}, 'Related evidence'),
        ...(related.length ? related.map((e) => h('div.entry', {}, h('b', {}, e.title), e.text)) : [h('div.entry.locked', {}, 'Nothing recorded yet. Investigate the world, talk to people, and watch how it behaves.')]),
        h('button.btn', { style: { width: '100%', marginTop: '8px' }, onclick: () => bg.remove() }, 'Back to battle')));
    this.$.overlay.append(bg);
  }

  private openMochi() {
    const eng = this.session.combat!;
    const ids: MochiAbilityId[] = ['lucky_sniff', 'reality_paws', 'puppy_eyes', 'cheeky_distraction', 'magical_bark', 'loyal_guardian', 'ultimate_cuteness'];
    const bg = h('div.modal-bg', { 'data-testid': 'mochi-sheet', onclick: (e: Event) => { if (e.target === bg) bg.remove(); } },
      h('div.sheet', {}, h('h2', {}, '🐶 Mochi'), h('div.muted', {}, `Gauge ${eng.s.mochi.gauge}/${MOCHI_GAUGE_MAX} — fills by one with every card you play.`),
        ...ids.map((id) => {
          const a = MOCHI_ABILITIES[id];
          const av = eng.mochiAvailable(id);
          const passiveState = id === 'loyal_guardian' ? (eng.s.mochi.guardianUsed ? 'Used this battle' : 'Ready (passive)') : '';
          return h('button.entry', { style: { width: '100%', textAlign: 'left', opacity: av.ok || passiveState ? '1' : '.5' }, 'data-mochi': id, disabled: !av.ok,
            onclick: () => { bg.remove(); if (eng.useMochi(id)) { if (id === 'reality_paws') { this.flash(eng.s.reality); this.audio.ambient(eng.s.reality); } this.afterCombatAction(); } } },
            h('b', {}, `${a.name}${a.passive ? '' : ` · ${a.cost} gauge`}${a.oncePerBattle && !a.passive ? ' · once per battle' : ''}`), a.text,
            h('div.muted', { style: { fontSize: '12px', marginTop: '4px' } }, passiveState || (av.ok ? 'Tap to use' : av.reason)));
        })));
    this.$.overlay.append(bg);
  }

  private cardDetail(cardId: string, reality: Reality) {
    const c = CARDS[cardId];
    const other: Reality = reality === 'kasumi' ? 'veil' : 'kasumi';
    const bg = h('div.modal-bg.center', { onclick: () => bg.remove(), 'data-testid': 'card-detail' },
      h('div.sheet', {}, h('div.muted', {}, `${ELEMENTS[c.element].glyph} ${ELEMENTS[c.element].name} · ${c.discipline} discipline · ${c.rarity}`), h('h2', {}, c.name),
        h('div.entry', {}, h('b', {}, reality === 'kasumi' ? 'Awake (now)' : 'In the Dream (now)'), c.faces[reality].text),
        h('div.entry', {}, h('b', {}, other === 'kasumi' ? 'Awake' : 'In the Dream'), c.faces[other].text),
        h('h3', {}, 'Memory'), h('div.muted', {}, `“${c.memory}”`), h('div.muted', { style: { marginTop: '6px', fontSize: '12px' } }, `Where it came from: ${c.origin}. ${c.personality}`)));
    this.$.overlay.append(bg);
  }


  // =================================================================== loot
  showLoot() {
    const p = this.session.state.pendingLoot;
    if (!p) { this.explore(); return; }
    this.$.combat.hidden = true;
    this.r.exitCombat();
    document.body.classList.remove('in-combat');
    const st = this.session.state;
    const best = p.drops.reduce((acc, d) => d.kind === 'item' && ['legendary', 'mythic', 'eternal'].includes(d.item.rarity) ? true : acc, false);
    if (best) { this.flash('loot'); this.audio.sfx('legendary'); } else this.audio.sfx('loot');
    const list = h('div.loot-grid');
    const mats = h('div.mats');
    const doneBtn = h('button.btn.primary', { 'data-testid': 'loot-continue', style: { width: '100%', marginTop: '12px' }, onclick: () => finish() }, 'Continue');
    const render = () => {
      clear(list);
      clear(mats);
      const matTotals = new Map<string, number>();
      p.drops.forEach((d) => { if (d.kind === 'material') matTotals.set(d.material, (matTotals.get(d.material) ?? 0) + d.amount); });
      for (const [m, n] of matTotals) mats.append(h('span.chip', {}, `+${n} ${MATERIALS[m].name}`));
      p.drops.forEach((d, i) => {
        if (d.kind === 'material') return;
        if (d.kind === 'memory') { mats.append(h('span.chip', { style: { borderColor: 'var(--cyan)' } }, `📜 Memory: ${EVIDENCE[d.evidence].title}`)); return; }
        list.append(this.lootCard(d, i, render));
      });
      doneBtn.textContent = this.session.lootComplete() ? 'Continue' : 'Recycle the rest & continue';
    };
    const bg = h('div.modal-bg', { 'data-testid': 'loot' },
      h('div.sheet', {},
        h('div.muted', { style: { fontSize: '12px', letterSpacing: '.14em', textTransform: 'uppercase' } }, p.outcome === 'resolved' ? 'Peace made · special reward' : 'You won! · Finds'),
        h('h2', {}, 'Eternal Treasures'),
        h('div.muted', {}, `+${p.xp} XP · Level ${st.player.level} (${st.player.xp}/${xpForLevel(st.player.level)})`),
        ...p.evolutions.map((e) => h('div.entry', { style: { borderColor: 'var(--gold)' } }, h('b', {}, `✧ Card evolution: ${CARDS[e.from].name} → ${CARDS[e.to].name}`), CARDS[e.to].faces.kasumi.text)),
        h('h3', {}, 'Materials & memories'), mats,
        h('h3', {}, 'Rewards'), list, doneBtn));
    this.$.overlay.append(bg);
    render();
    const finish = async () => {
      bg.remove();
      const res = this.session.finishLoot();
      for (const l of res.forgeLog.slice(-3)) this.toast(`⚒ ${l}`, 'combo');
      this.explore();
      if (res.scene) { this.busy = true; await this.playScene(res.scene); this.busy = false; this.afterExploreAction(); }
    };
  }

  private lootCard(d: LootDrop, i: number, rerender: () => void): HTMLElement {
    const p = this.session.state.pendingLoot!;
    const decided = p.decided[i];
    let preserve = false;
    if (d.kind === 'card') {
      const c = CARDS[d.cardId];
      return h('div.loot-item.r-' + c.rarity + '.' + c.rarity, { 'data-testid': 'loot-item' },
        h('div.rar', {}, `${c.rarity} · Card · ${ELEMENTS[c.element].glyph} ${ELEMENTS[c.element].name}`), h('div.lname', {}, c.name),
        h('div.cmp', {}, `☀️ Awake: ${c.faces.kasumi.text}`, h('br'), `💭 Dream: ${c.faces.veil.text}`),
        decided ? h('div.done', {}, decided.includes('adventure') ? '✓ Added to your deck' : '✓ Recycled at the Fix-It Bench') :
          h('div.row', {}, h('button.btn.primary', { 'data-testid': 'loot-adventure', onclick: () => { this.session.decideLoot(i, 'adventure'); rerender(); } }, 'Use it: add to deck'),
            h('button.btn', { 'data-testid': 'loot-forge', onclick: () => { this.session.decideLoot(i, 'forge'); rerender(); } }, 'Recycle')));
    }
    if (d.kind !== 'item') return h('div');
    const item = d.item;
    const t = ITEM_TEMPLATES[item.templateId];
    const cmp = compare(this.session.state, item);
    const prot = item.unique || ['mythic', 'eternal'].includes(item.rarity);
    const pres = h('label.preserve', {}, h('input', { type: 'checkbox', checked: prot, disabled: prot, onchange: (e: Event) => (preserve = (e.target as HTMLInputElement).checked) }), prot ? 'Kept safe automatically (one of a kind)' : 'Keep safe (never recycle)');
    return h('div.loot-item.r-' + item.rarity + '.' + item.rarity, { 'data-testid': 'loot-item' },
      h('div.rar', {}, `${item.rarity} · ${SLOT_LABEL[t.slot]}${t.unique ? ' · One of a kind' : ''}`), h('div.lname', {}, t.name),
      h('div.muted', { style: { fontSize: '12px' } }, t.description),
      h('div.cmp', {}, h('b', {}, cmp.summary), h('br'), ...cmp.lines.map((l, k) => [k ? ' · ' : '', h('span.' + (l.startsWith('-') ? 'down' : 'up'), {}, l)]).flat()),
      decided ? h('div.done', {}, decided.includes('adventure') ? `✓ Equipped as your ${SLOT_LABEL[t.slot]}` : '✓ Set aside to recycle', decided.startsWith('preserve') ? ' · Kept safe' : '') :
        h('div', {}, h('div.row', {},
          h('button.btn' + (cmp.score >= 0 ? '.primary' : ''), { 'data-testid': 'loot-adventure', onclick: () => { this.session.decideLoot(i, 'adventure', preserve); rerender(); } }, 'Use it: wear it'),
          h('button.btn' + (cmp.score < 0 ? '.primary' : ''), { 'data-testid': 'loot-forge', onclick: () => { this.session.decideLoot(i, 'forge', preserve); rerender(); } }, 'Recycle')), pres));
  }

  // =================================================================== journal
  openJournal(tab: 'quests' | 'evidence' | 'enemies' | 'codex' | 'deck' | 'gear' | 'identity' | 'bonds' = 'quests') {
    const st = this.session.state;
    const body = h('div');
    const tabs: [typeof tab, string][] = [['quests', 'Quests'], ['evidence', 'Notebook'], ['enemies', 'Enemies'], ['codex', 'Combos'], ['deck', 'Deck'], ['gear', 'Gear & Fix-It'], ['identity', 'You'], ['bonds', 'Bonds']];
    const tabBar = h('div.tabs', {}, ...tabs.map(([id, label]) => h('button' + (id === tab ? '.on' : ''), { 'data-tab': id, onclick: () => { bg.remove(); this.openJournal(id); } }, label)));
    const add = (...n: (Node | null)[]) => n.forEach((x) => x && body.append(x));
    if (tab === 'quests') {
      add(h('div.entry', { style: { borderColor: 'var(--cyan)' } }, h('b', {}, '◆ Main story'), currentObjective(st)));
      const avail = QUESTS.filter((q) => check(st, q.available));
      for (const q of avail) {
        const cur = q.steps.find((x) => !check(st, x.done));
        add(h('div.entry', { 'data-quest': q.id }, h('b', {}, `${q.kind === 'personal' ? '♡' : '◆'} ${q.title}${q.character ? ` — ${CHARACTERS[q.character].name}` : ''}`),
          ...q.steps.map((x) => h('div', { style: { fontSize: '13px', opacity: check(st, x.done) ? '.55' : x === cur ? '1' : '.4' } }, `${check(st, x.done) ? '✓' : x === cur ? '▸' : '·'} ${x.text}`))));
      }
      if (!avail.length) add(h('div.muted', {}, 'Personal quests appear as you get to know people.'));
    } else if (tab === 'evidence') {
      const known = Object.values(EVIDENCE).filter((e) => st.archive.evidence[e.id]);
      const unknown = Object.values(EVIDENCE).filter((e) => !st.archive.evidence[e.id]);
      add(h('div.muted', {}, 'Every clue you find stays here forever. The ??? ones tell you where to look next.'));
      known.forEach((e) => add(h('div.entry', {}, h('b', {}, `${e.world === 'veil' ? '💭' : '☀️'} ${e.title}`), e.text)));
      if (unknown.length) add(h('h3', {}, 'Still to find'));
      unknown.forEach((e) => add(h('div.entry.locked', {}, `??? — ${e.sources[0]}`)));
    } else if (tab === 'enemies') {
      for (const def of Object.values(ENEMIES)) {
        const k = st.archive.enemies[def.id];
        if (!k) { add(h('div.entry.locked', {}, `??? — ${def.realm}`)); continue; }
        const v = intelView(st, def);
        add(h('div.entry', {}, h('b', {}, `${def.name} · met ${k.encounters}× · beaten ${k.defeats}×${k.resolutions ? ` · made peace ${k.resolutions}×` : ''}`),
          `Obvious: ${v.surface.state}${v.surface.element ? ` (${ELEMENTS[v.surface.element].glyph})` : ''} · Timing: ${v.behaviour.state}${v.behaviour.element ? ` (${ELEMENTS[v.behaviour.element].glyph})` : ''} · Secret: ${v.primary.state}${v.primary.element ? ` (${ELEMENTS[v.primary.element].glyph})` : ''} · Real problem: ${v.origin.state}`,
          h('div.muted', { style: { marginTop: '4px' } }, v.origin.text)));
      }
    } else if (tab === 'codex') {
      add(h('div.muted', {}, 'Combos: play two different kinds of card in a row and see what happens.'));
      for (const c of COMBOS) {
        const known = st.codex.combos.includes(c.id);
        add(h('div.entry' + (known ? '' : '.locked'), {}, h('b', {}, known ? `${c.name}${c.reality ? (c.reality === 'veil' ? ' (Dream only)' : ' (awake only)') : ''}` : '??? Not found yet'),
          known ? `${ELEMENTS[c.elements[0]].glyph} + ${ELEMENTS[c.elements[1]].glyph}: ${c.text}` : `Hint: uses ${ELEMENTS[c.elements[0]].glyph} ${ELEMENTS[c.elements[0]].name}…`));
      }
      add(h('div.muted', { style: { marginTop: '8px' } }, `${st.codex.combos.length} / ${COMBOS.length} combos found.`));
    } else if (tab === 'deck') {
      for (const ci of st.deck) {
        const c = CARDS[ci.cardId];
        const ev = evolutionProgress(ci);
        add(h('div.entry.el-' + c.element, { style: { borderColor: 'var(--el)' } }, h('b', {}, `${ELEMENTS[c.element].glyph} ${c.name} · cost ${c.cost}${ci.history.length ? ` · grew from ${ci.history.map((x) => CARDS[x].name).join(' → ')}` : ''}`),
          `☀️ ${c.faces.kasumi.text} | 💭 ${c.faces.veil.text}`,
          ev ? h('div.muted', { style: { fontSize: '12px' } }, `Grows up: ${ev.label} (${Math.min(ev.have, ev.need)}/${ev.need}) → ${CARDS[ev.target].name}`) : null));
      }
    } else if (tab === 'gear') {
      const stats = computeStats(st);
      add(h('div.muted', {}, `Max HP ${stats.maxHp} · Start Block ${stats.startBlock} · Power ${Object.entries(stats.power).map(([k, v]) => `${ELEMENTS[k as ElementId].glyph} +${v}`).join(', ') || '—'}`));
      for (const slot of EQUIP_SLOTS) {
        const it = equippedIn(st, slot);
        add(h('div.entry', {}, h('b', {}, SLOT_LABEL[slot]), it ? `${itemName(it)} (${it.rarity}) — ${ITEM_TEMPLATES[it.templateId].description}` : h('span.muted', {}, 'Empty')));
      }
      add(h('h3', {}, 'Fix-It Bench'));
      const modes: [typeof st.forge.mode, string][] = [['adaptive', 'Upgrade my gear'], ['discovery', 'Try new recipes'], ['collector', 'Save rare bits']];
      add(h('div.row', {}, ...modes.map(([m, label]) => h('button.btn' + (st.forge.mode === m ? '.primary' : '.ghost'), { 'data-forge-mode': m, onclick: () => { st.forge.mode = m; this.session.save(); bg.remove(); this.openJournal('gear'); } }, label))));
      add(h('h3', {}, 'Materials'), h('div.mats', {}, ...Object.entries(st.inventory.materials).filter(([, n]) => n > 0).map(([m, n]) => h('span.chip', {}, `${MATERIALS[m].name} ×${n}`))));
      const bag = st.inventory.items.filter((i) => !Object.values(st.equipment).includes(i.uid));
      if (bag.length) add(h('h3', {}, 'Bag'));
      for (const it of bag) {
        const t = ITEM_TEMPLATES[it.templateId];
        const prot = isProtected(st, it);
        add(h('div.entry', { 'data-item': it.uid }, h('b', {}, `${itemName(it)} · ${it.rarity} · ${SLOT_LABEL[t.slot]}`), t.living ? h('div.muted', { style: { fontSize: '12px' } }, `🌱 Growing keepsake: ${t.living.label} (${it.livingXp ?? 0}/${t.living.perLevel})`) : null,
          h('div.row', {},
            h('button.btn', { onclick: () => { equip(st, it.uid); this.session.save(); bg.remove(); this.openJournal('gear'); } }, 'Equip'),
            prot ? h('span.muted', { style: { fontSize: '12px' } }, it.archived ? 'Set aside · kept safe' : 'Kept safe') :
              h('button.btn.ghost', { onclick: () => { it.archived = !it.archived; this.session.save(); bg.remove(); this.openJournal('gear'); } }, it.archived ? 'Keep it' : 'Set aside to recycle'))));
      }
      if (st.forge.log.length) add(h('h3', {}, 'Fix-It log'), ...st.forge.log.slice(-6).reverse().map((l) => h('div.entry', {}, l)));
    } else if (tab === 'identity') {
      const a = archetype(st);
      const max = Math.max(10, ...Object.values(st.player.identity));
      add(h('div.entry', { style: { borderColor: 'var(--cyan)' } }, h('b', {}, `Personality: ${a.name}`), a.text, h('div.muted', { style: { fontSize: '12px' } }, 'Your personality changes with how you play. Nothing is locked in.')));
      IDENTITY_DIMS.forEach((d) => add(h('div.dimbar', {}, h('span', {}, d.name), h('div.bar', {}, h('i', { style: { width: `${(st.player.identity[d.id] / max) * 100}%` } })), h('span', {}, String(st.player.identity[d.id])))));
      add(h('div.muted', { style: { fontSize: '12px' } }, IDENTITY_DIMS.map((d) => `${d.name}: ${d.trainedBy}`).join(' · ')));
      add(h('h3', {}, 'Record'), h('div.muted', {}, `Level ${st.player.level} · Battles ${st.stats.battles} · Victories ${st.stats.victories} · Combos ${st.stats.combos} · Daydreams ${st.stats.realitySwitches} · Mochi assists ${st.mochi.assists} · Treats ${st.mochi.treats}`));
    } else if (tab === 'bonds') {
      add(h('div.entry', {}, h('b', {}, '🐶 Mochi — Family'), 'Always with you. In every world, in every ending.'));
      const fighters = st.companions.recruited.filter((id) => CHARACTERS[id]?.combat);
      if (fighters.length) {
        add(h('h3', {}, 'Fighting beside you'));
        add(h('div.row', {}, ...fighters.map((id) => h('button.btn' + (st.companions.active === id ? '.primary' : '.ghost'), { 'data-companion': id, onclick: () => { this.session.setActiveCompanion(st.companions.active === id ? null : id); bg.remove(); this.openJournal('bonds'); } }, `${CHARACTERS[id].name} · Lv ${companionLevel(st, id)}`))));
        const a = st.companions.active ? CHARACTERS[st.companions.active].combat : null;
        if (a) add(h('div.entry', {}, h('b', {}, `${a.title} — ${a.ability.name} (every ${a.ability.cooldown} turns)`), a.ability.text, h('div.muted', { style: { fontSize: '12px' } }, `Passive: ${a.passive.text} · Team combo: ${a.combo.name} — ${a.combo.text} · Bond (${STAGE_LABEL[a.bond.stage]}): ${a.bond.text}`)));
      }
      for (const [id, r] of Object.entries(st.relationships)) {
        const c = CHARACTERS[id];
        add(h('div.entry', {}, h('b', { style: { color: c.color } }, `${c.name} — ${STAGE_LABEL[r.stage]}${r.stage === 'unspoken' || r.stage === 'devotion' ? '' : ''}`), c.bio ?? c.role, ...r.memories.map((m) => h('div.muted', { style: { fontSize: '12px' } }, `“${m}”`))));
      }
      if (!Object.keys(st.relationships).length) add(h('div.entry.locked', {}, 'No one else yet. Some people you meet might feel strangely familiar.'));
    }
    const bg = h('div.modal-bg', { 'data-testid': 'journal', onclick: (e: Event) => { if (e.target === bg) bg.remove(); } },
      h('div.sheet', {}, h('h2', {}, '📖 Journal'), tabBar, body, h('button.btn', { 'data-testid': 'close-journal', style: { width: '100%', marginTop: '10px' }, onclick: () => bg.remove() }, 'Close')));
    this.$.overlay.append(bg);
  }

  openSettings() {
    const st = this.session.state;
    const qBtn = (q: typeof st.settings.quality) => h('button.btn' + (st.settings.quality === q ? '.primary' : '.ghost'), { onclick: () => { st.settings.quality = q; this.r.setQuality(q); this.session.save(); bg.remove(); this.openSettings(); } }, q);
    const bg = h('div.modal-bg', { 'data-testid': 'settings', onclick: (e: Event) => { if (e.target === bg) bg.remove(); } },
      h('div.sheet', {}, h('h2', {}, 'Settings'),
        h('h3', {}, `Graphics (now: ${this.r.quality.tier})`), h('div.row', {}, qBtn('auto'), qBtn('low'), qBtn('medium'), qBtn('high')),
        h('h3', {}, 'Audio & comfort'),
        h('div.row', {},
          h('button.btn.ghost', { onclick: () => { st.settings.audio = !st.settings.audio; this.audio.setEnabled(st.settings.audio); this.session.save(); bg.remove(); this.openSettings(); } }, `Sound: ${st.settings.audio ? 'On' : 'Off'}`),
          h('button.btn.ghost', { 'data-setting': 'music', onclick: () => { st.settings.music = !st.settings.music; this.audio.setMusic(st.settings.music); this.session.save(); bg.remove(); this.openSettings(); } }, `Music: ${st.settings.music ? 'On' : 'Off'}`),
          h('button.btn.ghost', { onclick: () => { st.settings.reducedMotion = !st.settings.reducedMotion; applyAccessibility(st.settings); this.session.save(); bg.remove(); this.openSettings(); } }, `Reduced motion: ${st.settings.reducedMotion ? 'On' : 'Off'}`)),
        h('h3', {}, 'Accessibility'),
        h('div.row', {},
          ...([0.9, 1, 1.15, 1.3] as const).map((v) => h('button.btn' + (st.settings.textScale === v ? '.primary' : '.ghost'), { 'data-text-scale': String(v), 'aria-label': `Text size ${Math.round(v * 100)}%`, onclick: () => { st.settings.textScale = v; applyAccessibility(st.settings); this.session.save(); bg.remove(); this.openSettings(); } }, `${v === 0.9 ? 'A−' : v === 1 ? 'A' : v === 1.15 ? 'A+' : 'A++'}`))),
        h('div.row', { style: { marginTop: '8px' } },
          h('button.btn.ghost', { 'data-setting': 'contrast', onclick: () => { st.settings.highContrast = !st.settings.highContrast; applyAccessibility(st.settings); this.session.save(); bg.remove(); this.openSettings(); } }, `High contrast: ${st.settings.highContrast ? 'On' : 'Off'}`),
          h('button.btn.ghost', { 'data-setting': 'colour', onclick: () => { st.settings.colourAssist = !st.settings.colourAssist; applyAccessibility(st.settings); this.session.save(); bg.remove(); this.openSettings(); } }, `Colour assist: ${st.settings.colourAssist ? 'On' : 'Off'}`)),
        h('h3', {}, 'Game'),
        h('div.row', {},
          h('button.btn.ghost', { onclick: () => { this.session.save(); this.toast('Saved.', 'info'); } }, 'Save now'),
          h('button.btn.ghost', { onclick: () => { this.debugOn = !this.debugOn; } }, 'Performance overlay'),
          h('button.btn.ghost', { onclick: () => { bg.remove(); this.showTitle(); } }, 'Title screen')),
        h('button.btn', { style: { width: '100%', marginTop: '12px' }, onclick: () => bg.remove() }, 'Close')));
    this.$.overlay.append(bg);
  }

  // =================================================================== feedback
  toast(text: string, kind: 'info' | 'discovery' | 'combo' = 'info') {
    const t = h('div.toast.' + kind, {}, text);
    this.$.toasts.append(t);
    setTimeout(() => t.remove(), 3800);
  }

  private comboPop(name: string, first: boolean) {
    const el = h('div.combo-pop', {}, h('small', {}, first ? 'NEW COMBO!' : 'COMBO!'), name);
    this.$.overlay.append(el);
    this.shake(1);
    setTimeout(() => el.remove(), 1400);
  }

  /** A damage number that scales with the hit; big hits shout. */
  private floatNum(text: string, who: 'enemy' | 'player', color: string, size = 1, label?: string) {
    const base = who === 'enemy' ? { x: window.innerWidth * 0.66, y: window.innerHeight * 0.36 } : { x: window.innerWidth * 0.3, y: window.innerHeight * 0.5 };
    const el = h('div.float-num', { style: { left: `${base.x + (Math.random() - 0.5) * 60}px`, top: `${base.y}px`, color, fontSize: `${Math.round(30 * size)}px` } }, text, label ? h('small', {}, label) : null);
    this.$.overlay.append(el);
    setTimeout(() => el.remove(), 1100);
  }

  /** A short centred word: the enemy's move name, "Your turn". */
  private callout(text: string, tone: 'good' | 'bad' | 'info') {
    document.querySelectorAll('.callout').forEach((e) => e.remove());
    const el = h('div.callout.' + tone, {}, text);
    this.$.overlay.append(el);
    setTimeout(() => el.remove(), 1000);
  }

  /** Screen shake (1 small, 2 medium, 3 big). Off with reduced motion. */
  private shake(level: 1 | 2 | 3) {
    const b = document.body;
    if (b.classList.contains('reduced-motion')) return;
    const app = document.getElementById('app')!;
    app.classList.remove('shake-1', 'shake-2', 'shake-3');
    void app.offsetWidth;
    app.classList.add(`shake-${level}`);
    setTimeout(() => app.classList.remove(`shake-${level}`), 400);
  }

  /** Hit-stop: a few frames of freeze-and-flash that make a big hit land. */
  private hitStop() {
    if (document.body.classList.contains('reduced-motion')) return;
    const w = document.getElementById('world')!;
    w.classList.add('hitstop');
    setTimeout(() => w.classList.remove('hitstop'), 110);
  }

  /** The played card flies up toward the enemy before the hand redraws. */
  private flyCard(src: HTMLElement, rect: DOMRect) {
    if (document.body.classList.contains('reduced-motion')) return;
    const ghost = src.cloneNode(true) as HTMLElement;
    ghost.classList.add('card-fly');
    ghost.removeAttribute('data-testid');
    Object.assign(ghost.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    this.$.overlay.append(ghost);
    setTimeout(() => ghost.remove(), 420);
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Applies comfort and accessibility settings to the document (text size, contrast, colour assist, motion). */
export function applyAccessibility(st: { textScale: number; highContrast: boolean; colourAssist: boolean; reducedMotion: boolean }): void {
  const b = document.body;
  document.documentElement.style.setProperty('--ts', String(st.textScale || 1));
  b.classList.toggle('high-contrast', !!st.highContrast);
  b.classList.toggle('colour-assist', !!st.colourAssist);
  b.classList.toggle('reduced-motion', !!st.reducedMotion);
}
