import { exposeTestHook } from '../core/testhooks';
import { h, clear } from './dom';
import type { Session, PoiAction } from '../game/Session';
import type { Renderer } from '../render/Renderer';
import type { Audio } from '../audio/Audio';
import type { Effect, PoiDef, LootDrop, ElementId, Reality } from '../core/types';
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
const INTERACT_RANGE = 2.4;
const MG_LABEL: Record<MinigameId, string> = { neuralBreach: 'Neural Breach', mochiDiscovery: 'Mochi\'s Discovery', echoDeduction: 'Echo Deduction', resonanceAlign: 'Resonance Align', shadowPursuit: 'Shadow Pursuit', socialGambit: 'Social Gambit' };

export function brief(effects: Effect[]): string {
  return effects.map((e) => {
    switch (e.kind) {
      case 'damage': return `${e.amount} dmg${e.vsTag ? ` (x${e.vsTag.mult} ${e.vsTag.tag})` : ''}`;
      case 'block': return `${e.amount} block`;
      case 'heal': return `heal ${e.amount}`;
      case 'status': return `${e.stacks} ${e.status}`;
      case 'stripBlock': return 'shatter block';
      case 'interrupt': return `interrupt ${e.tags.join('/')}`;
      case 'resonance': return `+${e.amount} res`;
      case 'draw': return `draw ${e.amount}`;
      case 'preserve': return 'preserve';
    }
  }).join(' · ');
}

export class UI {
  private $ = {
    hud: document.getElementById('hud')!,
    labels: document.getElementById('labels')!,
    context: document.getElementById('context')!,
    bubble: document.getElementById('mochi-bubble')!,
    combat: document.getElementById('combat')!,
    overlay: document.getElementById('overlay')!,
    flash: document.getElementById('flash')!,
    toasts: document.getElementById('toasts')!,
    debug: document.getElementById('debug')!,
  };
  private labelEls = new Map<string, HTMLElement>();
  private busy = false;               // a modal flow is running: world taps are ignored
  private nearPoi: PoiDef | null = null;
  private pendingInteract: string | null = null;
  private bubbleTimer = 0;
  private lastBubble = 0;
  private debugOn = new URLSearchParams(location.search).has('debug');

  constructor(private session: Session, private r: Renderer, private audio: Audio) {
    r.onFrame = () => this.frame();
    r.encounterModel = (id) => ENEMIES[ENCOUNTERS[id]?.enemy]?.model;
    r.renderer.domElement.addEventListener('pointerup', (e) => this.onTap(e));
    session.bus.on((e) => {
      switch (e.type) {
        case 'evidence': this.toast(`📜 Echo Archive: ${e.title}`, 'discovery'); this.audio.sfx('discovery'); break;
        case 'weakness': this.toast(`◆ ${ENEMIES[e.enemyId].name}: ${e.layer.toUpperCase()} weakness confirmed`, 'discovery'); break;
        case 'combo': this.comboPop(e.name, e.firstTime); this.audio.sfx('combo'); break;
        case 'evolution': this.toast(`✧ ${CARDS[e.from].name} evolved into ${CARDS[e.to].name}!`, 'combo'); break;
        case 'damage':
          if (e.target === 'enemy' && e.amount > 0) { this.floatNum(`${e.amount}`, 'enemy', e.element ? ELEMENTS[e.element as ElementId].color : '#fff'); this.r.react('enemy', 'hit'); this.r.burst(e.element ? ELEMENTS[e.element as ElementId].glow : 0xffffff); this.audio.sfx('hit'); }
          if (e.target === 'player') { this.floatNum(e.amount ? `-${e.amount}` : 'BLOCKED', 'player', e.amount ? '#ff5a7a' : '#7fd8ff'); this.r.react('player', 'hit'); if (e.amount) this.audio.sfx('hurt'); }
          break;
        case 'mochi': this.r.react('mochi', e.ability === 'magical_bark' ? 'bark' : 'happy'); this.audio.sfx('bark'); break;
        case 'phase': if (e.text) this.toast(e.text, 'combo'); break;
        case 'adapted': this.toast(`⚠ ${ENEMIES[e.enemyId].name} adapted to ${ELEMENTS[e.element as ElementId].name} — vary your elements`, 'info'); break;
        case 'companion': this.r.react('companion', 'cast'); if (e.combo) this.comboPop(e.ability, false); this.audio.sfx('combo'); break;
        case 'living': this.toast(`🌱 ${e.text ?? `${e.name} grew`}`, 'combo'); break;
        case 'aspect': this.toast(`✦ Primordial aspect recovered`, 'combo'); this.audio.sfx('legendary'); break;
        case 'saved': break;
      }
    });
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
      h('div.logo', {}, h('div.the', {}, 'THE'), h('h1', {}, 'ETERNAL', h('br'), 'VEIL'), h('div.tag', {}, 'Kasumi-9 · The Veil')),
      h('div.menu', {},
        hasSave ? h('button.btn.primary', { 'data-testid': 'continue', onclick: () => { this.audio.unlock(); el.remove(); this.enterGame(); } }, 'Continue') : null,
        h('button.btn' + (hasSave ? '.ghost' : '.primary'), { 'data-testid': 'new-game', onclick: () => { this.audio.unlock(); el.remove(); this.session.newGame(); this.enterGame(); } }, hasSave ? 'New Game' : 'Begin'),
        h('div.muted', { style: { textAlign: 'center', fontSize: '12px' } }, 'v1.0 · Tap anywhere to move. Tap a glowing marker to interact.'),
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
    this.renderHud();
    this.mochiSay(MOCHI_IDLE[zone.world][Math.floor(Math.random() * MOCHI_IDLE[zone.world].length)]);
  }

  private refreshPois() {
    this.r.setPois(this.session.pois(), (id) => this.session.visited(id));
    clear(this.$.labels);
    this.labelEls.clear();
    for (const p of this.session.pois()) {
      const seen = this.session.visited(p.id) && !p.repeatable;
      const el = h('button.poi-label' + (seen ? '.seen' : ''), { style: { '--c': POI_COLOR[p.kind] } as any, 'data-poi': p.id, onclick: () => { if (!this.busy && !this.$.overlay.childElementCount) { this.audio.unlock(); this.goInteract(p.id); } } }, h('span.k', {}, POI_ICON[p.kind]), p.label);
      this.$.labels.append(el);
      this.labelEls.set(p.id, el);
    }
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
        h('div.objective', { 'data-testid': 'objective' }, h('span', {}, '◆'), currentObjective(st))),
      h('div.icons', {},
        h('button.icon-btn.panel', { 'aria-label': 'Journal', 'data-testid': 'open-journal', onclick: () => this.openJournal() }, '📖', h('span.badge', {}, String(evidenceCount))),
        h('button.icon-btn.panel', { 'aria-label': 'Settings', 'data-testid': 'open-settings', onclick: () => this.openSettings() }, '⚙')),
    );
  }

  private onTap(e: PointerEvent) {
    if (this.busy || this.r.mode !== 'explore' || this.$.overlay.childElementCount > 0) return;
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
    if (g) { this.pendingInteract = null; this.r.walkTo(g.x, g.z); }
  }

  goInteract(poiId: string) {
    const p = this.session.pois().find((x) => x.id === poiId);
    if (!p) return;
    this.pendingInteract = poiId;
    const [px] = this.r.playerPos();
    const side = px < p.pos[0] ? -1.3 : 1.3;
    this.r.walkTo(p.pos[0] + side, p.pos[1] + 0.6, () => {
      if (this.pendingInteract === poiId) { this.pendingInteract = null; this.interact(poiId); }
    });
  }

  private frame() {
    if (this.r.mode !== 'explore') { this.$.labels.hidden = true; this.$.context.hidden = true; this.debug(); return; }
    this.$.labels.hidden = this.busy;
    // Position labels over their markers, clamped to the playable area, then push apart
    // any that overlap so every point of interest stays tappable.
    const top = this.$.hud.getBoundingClientRect().bottom + 44;
    const bottom = window.innerHeight - 160;
    const placed: { x: number; y: number; w: number }[] = [];
    const items = this.session.pois().map((p) => {
      const s = this.r.project(p.pos[0], p.kind === 'boss' ? 4.6 : 2.3, p.pos[1]);
      return { p, s, el: this.labelEls.get(p.id) };
    }).filter((i) => i.el).sort((a, b) => a.s.y - b.s.y);
    for (const { s, el } of items) {
      const w = el!.offsetWidth || 120;
      const clampX = (v: number) => Math.min(window.innerWidth - w / 2 - 6, Math.max(w / 2 + 6, v));
      const clampY = (v: number) => Math.min(bottom, Math.max(top, v));
      const x0 = clampX(s.x), y0 = clampY(s.y);
      const free = (cx: number, cy: number) => !placed.some((q) => Math.abs(q.x - cx) < (q.w + w) / 2 + 4 && Math.abs(q.y - cy) < 42);
      // Nearest free slot: first straight down/up in rows, then sideways.
      let x = x0, y = y0;
      search: for (const dx of [0, -1, 1, -2, 2]) {
        for (const dy of [0, 44, -44, 88, -88, 132, -132]) {
          const cx = clampX(x0 + dx * (w / 2 + 40)), cy = clampY(y0 + dy);
          if (free(cx, cy)) { x = cx; y = cy; break search; }
        }
      }
      placed.push({ x, y, w });
      el!.style.left = `${x}px`;
      el!.style.top = `${y}px`;
      el!.style.display = s.visible ? '' : 'none';
    }
    // Contextual action for the nearest point of interest.
    const [x, z] = this.r.playerPos();
    let near: PoiDef | null = null;
    let bd = INTERACT_RANGE;
    for (const p of this.session.pois()) {
      const d = Math.hypot(p.pos[0] - x, p.pos[1] - z);
      if (d < bd) { bd = d; near = p; }
    }
    if (near?.id !== this.nearPoi?.id) {
      this.nearPoi = near;
      clear(this.$.context);
      if (near && !this.busy) {
        const verb = { evidence: 'Investigate', encounter: 'Confront', portal: 'Enter', npc: 'Talk', discovery: 'Search with Mochi', boss: 'Approach', puzzle: 'Examine' }[near.kind];
        this.$.context.append(h('button.btn.primary', { 'data-testid': 'context-action', onclick: () => this.interact(near!.id) }, `${verb}: ${near.label}`));
      }
    }
    this.$.context.hidden = this.busy || !near;
    this.session.setPosition(x, z);
    // Mochi occasionally comments while exploring.
    const now = performance.now();
    if (now - this.lastBubble > 22000 && !this.busy) this.mochiSay(MOCHI_IDLE[this.session.state.location.world][Math.floor(Math.random() * 4)]);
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
    this.nearPoi = null;
  }

  async travel(world: Reality, zone: string) {
    this.flash(world);
    this.audio.sfx('switch');
    await wait(450);
    this.session.doTravel(world, zone);
    this.explore();
  }

  flash(kind: 'veil' | 'kasumi' | 'loot') {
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
        view.append(h('b', {}, lens === 'kasumi' ? '◇ Seen from Kasumi-9' : '◈ Seen through the Veil'), lens === 'kasumi' ? def.kasumiView : def.veilView);
        clear(dials);
        def.dials.forEach((d, i) => dials.append(h('button.btn', { 'data-dial': i, style: { minWidth: '56px', fontSize: '22px' }, onclick: () => { setting[i] = (setting[i] + 1) % d.length; this.audio.sfx('tap'); draw(); } }, d[setting[i]])));
      };
      const bg = h('div.modal-bg.center', { 'data-testid': 'puzzle' },
        h('div.sheet', {}, h('h2', {}, def.title), view,
          h('button.btn.ghost', { 'data-testid': 'puzzle-lens', style: { width: '100%' }, onclick: () => { lens = lens === 'kasumi' ? 'veil' : 'kasumi'; this.flash(lens); this.audio.sfx('switch'); draw(); } }, '⇄ Weave reality (look through the other world)'),
          dials, status,
          h('div.row', {},
            h('button.btn.primary', { 'data-testid': 'puzzle-try', onclick: () => {
              if (checkPuzzle(def, setting)) { bg.remove(); resolve(true); }
              else { status.textContent = 'Nothing happens. Something in the other world might tell you more.'; this.audio.sfx('hurt'); }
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
          if (ok) this.toast('Success — you go in with an edge!', 'discovery');
          else if (ok === false) this.toast('It didn\'t work — but the fight goes on. (You can try again next time.)', 'info');
        }
        if (enc.introScene && !this.session.state.flags[`seen_${enc.introScene}`]) await this.playScene(enc.introScene);
        else if (def.tier === 'boss' && enc.introScene) this.toast(`${def.name} — again. His echo remembers you.`, 'combo');
        this.startCombat(encId, buffs);
        resolve();
      };
      const bg = h('div.modal-bg', { 'data-testid': 'encounter-prompt' },
        h('div.sheet', {},
          h('div.muted', { style: { fontSize: '12px', letterSpacing: '.14em', textTransform: 'uppercase' } }, def.tier === 'boss' ? 'Unique Boss' : 'Encounter', ` · ${def.realm}`),
          h('h2', {}, def.name),
          h('div.muted', {}, def.title),
          h('h3', {}, 'What you notice'),
          ...def.visualClues.map((c) => h('div.entry', {}, '👁 ', c)),
          k.encounters > 0 ? h('div.entry', {}, `Intel: ${['surface', 'behaviour', 'primary', 'origin'].filter((l) => (view as any)[l].state === 'confirmed').length}/4 weakness layers understood.`) : null,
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
          h('div.muted', { style: { fontSize: '12px', letterSpacing: '.14em', textTransform: 'uppercase' } }, 'ECHO · Last Memory Protocol'),
          h('h2', {}, 'What happens to the two worlds?'),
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
    const statusChips = Object.entries(s.enemy.statuses).filter(([, n]) => (n ?? 0) > 0).map(([k, n]) => h('span.chip', {}, `${k} ${n}`));
    for (const el of s.enemy.adapted ?? []) statusChips.push(h('span.chip', { style: { borderColor: '#ff5a7a', color: '#ff5a7a' } }, `adapted: ${ELEMENTS[el].name}`));
    if (s.enemy.fractured) statusChips.unshift(h('span.chip', { style: { borderColor: '#fff3c2', color: '#fff3c2' } }, 'ORIGIN FRACTURED'));
    const traits = eng.traits();
    let dmgShown = intent.damage ? Math.round(intent.damage * (traits.damageDealtMult ?? 1) * s.enemy.damageMult * ((s.enemy.statuses.chill ?? 0) > 0 ? 0.75 : 1) * (s.enemy.distracted ? 0.5 : 1)) : 0;
    const charging = intent.tags.includes('charging') && !s.enemy.intentCancelled;
    const phase = def.phases.find((p) => p.id === s.enemy.phase)!;
    const upcoming = s.revealed > 0 ? eng.previewIntents(2) : [];
    const enemyPanel = h('div.enemy-panel.panel', { 'data-testid': 'enemy-panel' },
      h('div.top', {}, h('div.name', {}, def.name), h('div.phase', {}, phase.name)),
      h('div.bar', {}, h('i', { style: { width: `${(s.enemy.hp / s.enemy.maxHp) * 100}%` } }), h('span', { 'data-testid': 'enemy-hp' }, `${s.enemy.hp} / ${s.enemy.maxHp}${s.enemy.block ? `  ·  🛡 ${s.enemy.block}` : ''}`)),
      statusChips.length ? h('div.statuses', {}, ...statusChips) : null,
      h('div.intent' + (s.enemy.intentCancelled ? '.cancelled' : '') + (charging ? '.charging' : ''), { 'data-testid': 'intent' },
        h('span.ico', {}, intent.damage ? '⚔' : intent.block ? '🛡' : charging ? '⚡' : '◌'),
        h('div', {}, h('div.what', {}, `${intent.name}${s.enemy.intentCancelled ? ' — CANCELLED' : ''}`), h('div.desc', {}, intent.telegraph)),
        dmgShown && !s.enemy.intentCancelled ? h('span.dmg', {}, String(dmgShown)) : null),
      upcoming.length ? h('div.upcoming', {}, `🐾 Mochi sniffed: next ${upcoming.map((i) => i.name).join(' → ')}`) : null,
      h('div.actions', {},
        h('button.btn.ghost', { 'data-testid': 'open-intel', onclick: () => this.openIntel() }, '◆ Enemy Intel'),
        h('button.btn.ghost', { onclick: () => this.openCodexQuick() }, '✧ Codex')),
    );

    // Origin Fracture: a contextual action that only exists once the truth is known.
    const oa = eng.originActions();
    let originBtn: HTMLElement | null = null;
    if (oa.resolve) originBtn = h('button.origin-btn' + (oa.resolve.ready ? '' : '.notready'), { 'data-testid': 'origin-resolve', disabled: !oa.resolve.ready, onclick: () => { eng.resolve(); this.afterCombatAction(); } }, oa.resolve.ready ? `✦ ${oa.resolve.name}` : `✦ ${oa.resolve.name} — ${oa.resolve.reason}`);
    else if (oa.fracture) originBtn = h('button.origin-btn' + (oa.fracture.ready ? '' : '.notready'), { 'data-testid': 'origin-fracture', disabled: !oa.fracture.ready, onclick: () => { eng.fracture(); this.audio.sfx('legendary'); this.flash('loot'); this.afterCombatAction(); } }, oa.fracture.ready ? `✦ ${oa.fracture.name} (${oa.fracture.cost} ◆ + a ${ELEMENTS[def.origin!.element].name} card)` : `✦ ${oa.fracture.name} — ${oa.fracture.reason}`);

    const k = knowledge(this.session.state, def.id);
    const hand = h('div.hand', { 'data-testid': 'hand' }, ...s.hand.map((uid) => {
      const card = eng.cardOf(uid);
      const face = card.faces[s.reality];
      const playable = eng.canPlay(uid);
      let tag: HTMLElement | null = null;
      const combos = findCombos(s.chain, card.element, s.reality);
      const bw = def.weaknesses.find((w) => w.layer === 'behaviour');
      const resist = traits.resist[card.element];
      if (resist !== undefined && resist < 0 && !s.enemy.resistRemoved.includes(card.element) && k.surface !== 'unknown') tag = h('span.tag.absorb', {}, 'ABSORBED');
      else if (combos.length) tag = combos.some((c) => this.session.state.codex.combos.includes(c.id)) ? h('span.tag.combo', {}, combos[0].name) : h('span.tag.resonates', {}, 'resonates…');
      else if (k.behaviour === 'confirmed' && bw && bw.element === card.element && (!bw.reality || bw.reality === s.reality) && !s.enemy.intentCancelled && (bw.reactsToTags ?? []).some((t) => intent.tags.includes(t))) tag = h('span.tag.counter', {}, 'COUNTER');
      const el = h('button.card.el-' + card.element + (playable ? '' : '.unplayable'), { 'data-testid': 'card', 'data-card': card.id, 'aria-label': `${card.name}: ${face.text}` },
        h('span.cost', {}, String(card.cost)),
        h('div.glyph', {}, ELEMENTS[card.element].glyph, h('span.elname', {}, ELEMENTS[card.element].name)),
        h('div.cname', {}, card.name),
        h('div.brief', {}, brief(face.effects)), tag);
      let pressT = 0, longFired = false;
      el.addEventListener('pointerdown', () => { longFired = false; pressT = window.setTimeout(() => { longFired = true; this.cardDetail(card.id, s.reality); }, 450); });
      el.addEventListener('pointerup', () => clearTimeout(pressT));
      el.addEventListener('pointerleave', () => clearTimeout(pressT));
      el.addEventListener('click', () => {
        if (longFired) return;
        if (!playable) { this.toast(`Not enough Resonance (${card.cost} needed).`, 'info'); return; }
        eng.playCard(uid);
        this.r.react('player', 'cast');
        this.audio.sfx('card', card.element);
        this.afterCombatAction();
      });
      return el;
    }));

    const toVeil = s.reality === 'kasumi';
    const realityBtn = h('button.reality-btn.' + (toVeil ? 'to-veil' : 'to-kasumi'), { 'data-testid': 'switch-reality', disabled: !eng.canSwitch(), onclick: () => this.doSwitch() },
      h('span.big', {}, '⇄'), toVeil ? 'To the Veil' : 'To Kasumi-9', h('br'), '1 ◆');
    const orbs = h('div.res-orbs', { 'data-testid': 'resonance' }, ...Array.from({ length: Math.max(s.player.maxResonance, s.player.resonance) }, (_, i) => h('i' + (i < s.player.resonance ? '.on' : ''))), ` Resonance · ${s.reality === 'kasumi' ? 'Kasumi-9' : 'The Veil'}`);
    const log = h('div.ticker', { 'data-testid': 'combat-log' }, ...s.log.slice(-3).map((l) => h('div.' + l.tone, {}, l.text)));
    const bottom = h('div.combat-bottom', {},
      log,
      originBtn,
      h('div.player-bar.panel', {},
        h('div.vitals', {},
          h('div.bar.player', {}, h('i', { style: { width: `${(Math.max(0, s.player.hp) / s.player.maxHp) * 100}%` } }), h('span', { 'data-testid': 'player-hp' }, `${s.player.hp} / ${s.player.maxHp}${s.player.block ? `  ·  🛡 ${s.player.block}` : ''}${(s.player.statuses?.regrowth ?? 0) > 0 ? `  ·  ❦ ${s.player.statuses!.regrowth}` : ''}`)),
          orbs),
        realityBtn,
        s.companion ? this.companionButton() : null,
        h('button.mochi-btn', { 'data-testid': 'mochi-btn', 'aria-label': 'Mochi abilities', onclick: () => this.openMochi() }, '🐶', h('span.pips', {}, ...Array.from({ length: MOCHI_GAUGE_MAX }, (_, i) => h('i' + (i < s.mochi.gauge ? '.on' : ''))))),
        h('button.end-btn', { 'data-testid': 'end-turn', onclick: () => { eng.endTurn(); this.afterCombatAction(); } }, 'END', h('br'), 'TURN')),
      hand,
    );
    root.append(enemyPanel, bottom);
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
    this.audio.sfx(outcome === 'defeat' ? 'defeat' : 'victory');
    const banner = h('div.banner', { 'data-testid': 'combat-banner' }, h('div.big', {}, outcome === 'victory' ? 'VICTORY' : outcome === 'resolved' ? 'RESOLVED' : 'FALLEN',
      h('small', {}, outcome === 'resolved' ? 'Origin understood · an alternative ending' : outcome === 'victory' ? def.name + ' defeated' : 'Mochi drags you to safety…')));
    this.$.overlay.append(banner);
    await wait(1500);
    banner.remove();
    const res = this.session.concludeCombat();
    if (res.outcome === 'defeat') {
      this.$.combat.hidden = true;
      this.r.exitCombat();
      this.mochiSay('We\'re okay. We\'re okay. Everything we learned is still in the Archive — let\'s try again, smarter.');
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
        h('h3', {}, 'Fourfold Weakness Matrix'),
        layer('I', 'Surface', v.surface.state, v.surface.state === 'confirmed' ? v.surface.text : `Visual clue: ${v.surface.clue}`, v.surface.element),
        layer('II', 'Behaviour', v.behaviour.state, v.behaviour.text, v.behaviour.element),
        layer('III', 'Primary (secret)', v.primary.state, v.primary.text, v.primary.element),
        layer('IV', 'Origin Fracture', v.origin.state, v.origin.text),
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
        h('div.entry', {}, h('b', {}, reality === 'kasumi' ? 'In Kasumi-9 (now)' : 'In the Veil (now)'), c.faces[reality].text),
        h('div.entry', {}, h('b', {}, other === 'kasumi' ? 'In Kasumi-9' : 'In the Veil'), c.faces[other].text),
        h('h3', {}, 'Memory'), h('div.muted', {}, `“${c.memory}”`), h('div.muted', { style: { marginTop: '6px', fontSize: '12px' } }, `Origin: ${c.origin}. ${c.personality}`)));
    this.$.overlay.append(bg);
  }

  private openCodexQuick() { this.openJournal('codex'); }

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
      doneBtn.textContent = this.session.lootComplete() ? 'Continue' : 'Auto-Forge the rest & continue';
    };
    const bg = h('div.modal-bg', { 'data-testid': 'loot' },
      h('div.sheet', {},
        h('div.muted', { style: { fontSize: '12px', letterSpacing: '.14em', textTransform: 'uppercase' } }, p.outcome === 'resolved' ? 'Resolved · Origin reward' : 'Victory'),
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
        h('div.rar', {}, `${c.rarity} · Resonance Card · ${ELEMENTS[c.element].name}`), h('div.lname', {}, c.name),
        h('div.cmp', {}, `Kasumi-9: ${c.faces.kasumi.text}`, h('br'), `Veil: ${c.faces.veil.text}`),
        decided ? h('div.done', {}, decided.includes('adventure') ? '✓ Added to your deck' : '✓ Dissolved into the Forge') :
          h('div.row', {}, h('button.btn.primary', { 'data-testid': 'loot-adventure', onclick: () => { this.session.decideLoot(i, 'adventure'); rerender(); } }, 'Adventure: Add to deck'),
            h('button.btn', { 'data-testid': 'loot-forge', onclick: () => { this.session.decideLoot(i, 'forge'); rerender(); } }, 'Auto-Forge')));
    }
    if (d.kind !== 'item') return h('div');
    const item = d.item;
    const t = ITEM_TEMPLATES[item.templateId];
    const cmp = compare(this.session.state, item);
    const prot = item.unique || ['mythic', 'eternal'].includes(item.rarity);
    const pres = h('label.preserve', {}, h('input', { type: 'checkbox', checked: prot, disabled: prot, onchange: (e: Event) => (preserve = (e.target as HTMLInputElement).checked) }), prot ? 'Protected automatically (unique)' : 'Preserve (never consumed by the Forge)');
    return h('div.loot-item.r-' + item.rarity + '.' + item.rarity, { 'data-testid': 'loot-item' },
      h('div.rar', {}, `${item.rarity} · ${SLOT_LABEL[t.slot]}${t.unique ? ' · Unique' : ''}`), h('div.lname', {}, t.name),
      h('div.muted', { style: { fontSize: '12px' } }, t.description),
      h('div.cmp', {}, h('b', {}, cmp.summary), h('br'), ...cmp.lines.map((l, k) => [k ? ' · ' : '', h('span.' + (l.startsWith('-') ? 'down' : 'up'), {}, l)]).flat()),
      decided ? h('div.done', {}, decided.includes('adventure') ? `✓ Equipped as your ${SLOT_LABEL[t.slot]}` : '✓ Archived for the Auto-Forge', decided.startsWith('preserve') ? ' · Preserved' : '') :
        h('div', {}, h('div.row', {},
          h('button.btn' + (cmp.score >= 0 ? '.primary' : ''), { 'data-testid': 'loot-adventure', onclick: () => { this.session.decideLoot(i, 'adventure', preserve); rerender(); } }, 'Adventure: Equip'),
          h('button.btn' + (cmp.score < 0 ? '.primary' : ''), { 'data-testid': 'loot-forge', onclick: () => { this.session.decideLoot(i, 'forge', preserve); rerender(); } }, 'Auto-Forge')), pres));
  }

  // =================================================================== journal
  openJournal(tab: 'quests' | 'evidence' | 'enemies' | 'codex' | 'deck' | 'gear' | 'identity' | 'bonds' = 'quests') {
    const st = this.session.state;
    const body = h('div');
    const tabs: [typeof tab, string][] = [['quests', 'Quests'], ['evidence', 'Echo Archive'], ['enemies', 'Enemies'], ['codex', 'Codex'], ['deck', 'Deck'], ['gear', 'Gear & Forge'], ['identity', 'Identity'], ['bonds', 'Bonds']];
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
      add(h('div.muted', {}, 'Everything you learn is kept forever. Unresolved leads tell you where to look.'));
      known.forEach((e) => add(h('div.entry', {}, h('b', {}, `${e.world === 'veil' ? '◈' : '◇'} ${e.title}`), e.text)));
      if (unknown.length) add(h('h3', {}, 'Unresolved leads'));
      unknown.forEach((e) => add(h('div.entry.locked', {}, `??? — ${e.sources[0]}`)));
    } else if (tab === 'enemies') {
      for (const def of Object.values(ENEMIES)) {
        const k = st.archive.enemies[def.id];
        if (!k) { add(h('div.entry.locked', {}, `??? — ${def.realm}`)); continue; }
        const v = intelView(st, def);
        add(h('div.entry', {}, h('b', {}, `${def.name} · encountered ${k.encounters}× · defeated ${k.defeats}×${k.resolutions ? ` · resolved ${k.resolutions}×` : ''}`),
          `I Surface: ${v.surface.state}${v.surface.element ? ` (${ELEMENTS[v.surface.element].name})` : ''} · II Behaviour: ${v.behaviour.state}${v.behaviour.element ? ` (${ELEMENTS[v.behaviour.element].name})` : ''} · III Primary: ${v.primary.state}${v.primary.element ? ` (${ELEMENTS[v.primary.element].name})` : ''} · IV Origin: ${v.origin.state}`,
          h('div.muted', { style: { marginTop: '4px' } }, v.origin.text)));
      }
    } else if (tab === 'codex') {
      add(h('div.muted', {}, 'Resonance combos are discovered by playing two different elements in a row.'));
      for (const c of COMBOS) {
        const known = st.codex.combos.includes(c.id);
        add(h('div.entry' + (known ? '' : '.locked'), {}, h('b', {}, known ? `${c.name}${c.reality ? ` (Veil only)` : ''}` : '??? Undiscovered resonance'),
          known ? `${ELEMENTS[c.elements[0]].name} + ${ELEMENTS[c.elements[1]].name}: ${c.text}` : `Hint: involves ${ELEMENTS[c.elements[0]].name}…`));
      }
      add(h('div.muted', { style: { marginTop: '8px' } }, `${st.codex.combos.length} / ${COMBOS.length} resonances recorded.`));
    } else if (tab === 'deck') {
      for (const ci of st.deck) {
        const c = CARDS[ci.cardId];
        const ev = evolutionProgress(ci);
        add(h('div.entry.el-' + c.element, { style: { borderColor: 'var(--el)' } }, h('b', {}, `${ELEMENTS[c.element].glyph} ${c.name} · cost ${c.cost}${ci.history.length ? ` · evolved from ${ci.history.map((x) => CARDS[x].name).join(' → ')}` : ''}`),
          `Kasumi-9: ${c.faces.kasumi.text} | Veil: ${c.faces.veil.text}`,
          ev ? h('div.muted', { style: { fontSize: '12px' } }, `Evolution: ${ev.label} (${Math.min(ev.have, ev.need)}/${ev.need}) → ${CARDS[ev.target].name}`) : null));
      }
    } else if (tab === 'gear') {
      const stats = computeStats(st);
      add(h('div.muted', {}, `Max HP ${stats.maxHp} · Start Block ${stats.startBlock} · Power ${Object.entries(stats.power).map(([k, v]) => `${ELEMENTS[k as ElementId].name} +${v}`).join(', ') || '—'}`));
      for (const slot of EQUIP_SLOTS) {
        const it = equippedIn(st, slot);
        add(h('div.entry', {}, h('b', {}, SLOT_LABEL[slot]), it ? `${itemName(it)} (${it.rarity}) — ${ITEM_TEMPLATES[it.templateId].description}` : h('span.muted', {}, 'Empty')));
      }
      add(h('h3', {}, 'Eternal Forge mode'));
      const modes: [typeof st.forge.mode, string][] = [['adaptive', 'Adaptive — upgrade my build'], ['discovery', 'Discovery — new recipes first'], ['collector', 'Collector — keep rare materials']];
      add(h('div.row', {}, ...modes.map(([m, label]) => h('button.btn' + (st.forge.mode === m ? '.primary' : '.ghost'), { 'data-forge-mode': m, onclick: () => { st.forge.mode = m; this.session.save(); bg.remove(); this.openJournal('gear'); } }, label))));
      add(h('h3', {}, 'Materials'), h('div.mats', {}, ...Object.entries(st.inventory.materials).filter(([, n]) => n > 0).map(([m, n]) => h('span.chip', {}, `${MATERIALS[m].name} ×${n}`))));
      const bag = st.inventory.items.filter((i) => !Object.values(st.equipment).includes(i.uid));
      if (bag.length) add(h('h3', {}, 'Bag'));
      for (const it of bag) {
        const t = ITEM_TEMPLATES[it.templateId];
        const prot = isProtected(st, it);
        add(h('div.entry', { 'data-item': it.uid }, h('b', {}, `${itemName(it)} · ${it.rarity} · ${SLOT_LABEL[t.slot]}`), t.living ? h('div.muted', { style: { fontSize: '12px' } }, `🌱 Living: ${t.living.label} (${it.livingXp ?? 0}/${t.living.perLevel})`) : null,
          h('div.row', {},
            h('button.btn', { onclick: () => { equip(st, it.uid); this.session.save(); bg.remove(); this.openJournal('gear'); } }, 'Equip'),
            prot ? h('span.muted', { style: { fontSize: '12px' } }, it.archived ? 'Archived · protected' : 'Protected') :
              h('button.btn.ghost', { onclick: () => { it.archived = !it.archived; this.session.save(); bg.remove(); this.openJournal('gear'); } }, it.archived ? 'Un-archive' : 'Archive for the Forge'))));
      }
      if (st.forge.log.length) add(h('h3', {}, 'Forge log'), ...st.forge.log.slice(-6).reverse().map((l) => h('div.entry', {}, l)));
    } else if (tab === 'identity') {
      const a = archetype(st);
      const max = Math.max(10, ...Object.values(st.player.identity));
      add(h('div.entry', { style: { borderColor: 'var(--cyan)' } }, h('b', {}, `Archetype: ${a.name}`), a.text, h('div.muted', { style: { fontSize: '12px' } }, 'Your identity re-forms from how you play. Nothing is locked in.')));
      IDENTITY_DIMS.forEach((d) => add(h('div.dimbar', {}, h('span', {}, d.name), h('div.bar', {}, h('i', { style: { width: `${(st.player.identity[d.id] / max) * 100}%` } })), h('span', {}, String(st.player.identity[d.id])))));
      add(h('div.muted', { style: { fontSize: '12px' } }, IDENTITY_DIMS.map((d) => `${d.name}: ${d.trainedBy}`).join(' · ')));
      add(h('h3', {}, 'Record'), h('div.muted', {}, `Level ${st.player.level} · Battles ${st.stats.battles} · Victories ${st.stats.victories} · Combos ${st.stats.combos} · Reality switches ${st.stats.realitySwitches} · Mochi assists ${st.mochi.assists} · Treats ${st.mochi.treats}`));
    } else if (tab === 'bonds') {
      add(h('div.entry', {}, h('b', {}, '🐶 Mochi — Family'), 'Always with you. In every world, in every ending.'));
      const fighters = st.companions.recruited.filter((id) => CHARACTERS[id]?.combat);
      if (fighters.length) {
        add(h('h3', {}, 'Fighting beside you'));
        add(h('div.row', {}, ...fighters.map((id) => h('button.btn' + (st.companions.active === id ? '.primary' : '.ghost'), { 'data-companion': id, onclick: () => { this.session.setActiveCompanion(st.companions.active === id ? null : id); bg.remove(); this.openJournal('bonds'); } }, `${CHARACTERS[id].name} · Lv ${companionLevel(st, id)}`))));
        const a = st.companions.active ? CHARACTERS[st.companions.active].combat : null;
        if (a) add(h('div.entry', {}, h('b', {}, `${a.title} — ${a.ability.name} (every ${a.ability.cooldown} turns)`), a.ability.text, h('div.muted', { style: { fontSize: '12px' } }, `Passive: ${a.passive.text} · Signature: ${a.combo.name} — ${a.combo.text} · Bond (${STAGE_LABEL[a.bond.stage]}): ${a.bond.text}`)));
      }
      for (const [id, r] of Object.entries(st.relationships)) {
        const c = CHARACTERS[id];
        add(h('div.entry', {}, h('b', { style: { color: c.color } }, `${c.name} — ${STAGE_LABEL[r.stage]}${r.stage === 'unspoken' || r.stage === 'devotion' ? '' : ''}`), c.bio ?? c.role, ...r.memories.map((m) => h('div.muted', { style: { fontSize: '12px' } }, `“${m}”`))));
      }
      if (!Object.keys(st.relationships).length) add(h('div.entry.locked', {}, 'No one else yet. Some of the people you meet will have met you before — in another life.'));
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
    const el = h('div.combo-pop', {}, h('small', {}, first ? 'NEW RESONANCE DISCOVERED' : 'RESONANCE'), name);
    this.$.overlay.append(el);
    setTimeout(() => el.remove(), 1400);
  }

  private floatNum(text: string, who: 'enemy' | 'player', color: string) {
    const base = who === 'enemy' ? { x: window.innerWidth * 0.68, y: window.innerHeight * 0.36 } : { x: window.innerWidth * 0.3, y: window.innerHeight * 0.45 };
    const el = h('div.float-num', { style: { left: `${base.x + (Math.random() - 0.5) * 50}px`, top: `${base.y}px`, color } }, text);
    this.$.overlay.append(el);
    setTimeout(() => el.remove(), 1000);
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
