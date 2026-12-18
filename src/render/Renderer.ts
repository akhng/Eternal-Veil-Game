import * as THREE from 'three';
import { buildKasumi, buildVeil, Environment } from './environments';
import { makeProtagonist, makeMochi, makeDrone, makeKing, makeNpc, Model } from './models/characters';
import { PROFILES, QualityTier, detectTier, QualityProfile } from './quality';
import { additive, glow, mesh } from './toon';
import type { PoiDef } from '../core/types';

type World = 'kasumi' | 'veil';

const POI_COLORS: Record<PoiDef['kind'], number> = {
  evidence: 0x7fe6ff, encounter: 0xff4a6a, portal: 0xc9a7ff, npc: 0xffd36a, discovery: 0xffb36a, boss: 0xff6a1f,
};
const NPC_FOR_POI: Record<string, 'hama' | 'gentleman' | 'wisp'> = { noodle_stand: 'hama', cafe: 'gentleman', wisp: 'wisp' };

export class Renderer {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  quality: QualityProfile;
  autoQuality: boolean;
  private envs: Partial<Record<World, Environment>> = {};
  private activeWorld: World | null = null;
  player: Model;
  mochi: Model;
  private enemy: Model | null = null;
  private enemyKind = '';
  private poiGroup = new THREE.Group();
  private poiMarkers = new Map<string, { group: THREE.Group; poi: PoiDef; npc?: Model }>();
  private target: THREE.Vector3 | null = null;
  private onArrive: (() => void) | null = null;
  private moving = false;
  mode: 'explore' | 'combat' | 'menu' = 'explore';
  reality: World = 'kasumi';
  enemyMood = '';
  bounds: [number, number, number, number] = [-13, 13, -5, 5];
  private clock = new THREE.Clock();
  private t = 0;
  private fpsSamples: number[] = [];
  private running = true;
  private camTarget = new THREE.Vector3();
  private bursts: { m: THREE.Mesh; life: number }[] = [];
  onFrame: (() => void) | null = null;
  stats = { fps: 0, drawCalls: 0, triangles: 0, geometries: 0, textures: 0 };

  constructor(private container: HTMLElement, tier: QualityTier | 'auto') {
    this.autoQuality = tier === 'auto';
    this.quality = PROFILES[tier === 'auto' ? detectTier() : tier];
    this.renderer = new THREE.WebGLRenderer({ antialias: this.quality.antialias, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.quality.pixelRatio));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.setAttribute('data-testid', 'world-canvas');
    this.player = makeProtagonist();
    this.mochi = makeMochi();
    this.scene.add(this.player.root, this.mochi.root, this.poiGroup);
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => { this.running = !document.hidden; if (this.running) { this.clock.getDelta(); this.loop(); } });
    this.resize();
    this.loop();
  }

  setQuality(tier: QualityTier | 'auto') {
    this.autoQuality = tier === 'auto';
    const next = PROFILES[tier === 'auto' ? detectTier() : tier];
    if (next.tier === this.quality.tier) return;
    this.quality = next;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, next.pixelRatio));
    // Rebuild environments at the new density.
    for (const w of Object.keys(this.envs) as World[]) {
      const env = this.envs[w]!;
      this.scene.remove(env.group);
      disposeTree(env.group);
      delete this.envs[w];
    }
    const cur = this.activeWorld;
    this.activeWorld = null;
    if (cur) this.setWorld(cur);
    this.resize();
  }

  private env(w: World): Environment {
    if (!this.envs[w]) {
      const e = w === 'kasumi' ? buildKasumi(this.quality) : buildVeil(this.quality);
      e.group.visible = false;
      this.scene.add(e.group);
      this.envs[w] = e;
    }
    return this.envs[w]!;
  }

  setWorld(w: World) {
    if (this.activeWorld === w) return;
    for (const [k, e] of Object.entries(this.envs)) e!.group.visible = k === w;
    const e = this.env(w);
    e.group.visible = true;
    this.scene.fog = e.fog;
    this.scene.background = e.background;
    this.activeWorld = w;
    this.reality = w;
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 58 : 45;
    this.camera.updateProjectionMatrix();
  }

  // ------------------------------------------------------------------ exploration
  placePlayer(x: number, z: number) {
    this.player.root.position.set(x, 0, z);
    this.mochi.root.position.set(x - 1.1, 0, z + 0.6);
    this.target = null;
    this.moving = false;
    this.snapCamera();
  }

  setPois(pois: PoiDef[], visited: (id: string) => boolean) {
    for (const [, m] of this.poiMarkers) { this.poiGroup.remove(m.group); }
    this.poiMarkers.clear();
    for (const p of pois) {
      const g = new THREE.Group();
      g.position.set(p.pos[0], 0, p.pos[1]);
      const color = POI_COLORS[p.kind];
      const seen = visited(p.id) && !p.repeatable;
      const ring = mesh(new THREE.RingGeometry(0.55, 0.72, 32), additive(color, seen ? 0.25 : 0.7));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      g.add(ring);
      let npc: Model | undefined;
      if (NPC_FOR_POI[p.id]) { npc = makeNpc(NPC_FOR_POI[p.id]); g.add(npc.root); }
      if (p.kind === 'encounter' && p.encounter === 'kr7_patrol') { npc = makeDrone(); npc.root.scale.setScalar(0.8); g.add(npc.root); }
      if (p.kind === 'boss') { npc = makeKing(); npc.root.position.x = 1.2; g.add(npc.root); }
      if (p.kind === 'portal') {
        const tear = mesh(new THREE.PlaneGeometry(1.6, 3.2), additive(0xc9a7ff, 0.55), [0, 1.7, 0]);
        tear.add(mesh(new THREE.PlaneGeometry(0.5, 2.8), glow(0xffffff), [0, 0, 0.01]));
        tear.userData.spin = true;
        g.add(tear);
      }
      if (!npc && p.kind !== 'portal') {
        const gem = mesh(new THREE.OctahedronGeometry(0.22), glow(color), [0, 1.3, 0]);
        gem.userData.bob = true;
        g.add(gem);
      }
      this.poiGroup.add(g);
      this.poiMarkers.set(p.id, { group: g, poi: p, npc });
    }
  }

  walkTo(x: number, z: number, onArrive?: () => void) {
    const [x0, x1, z0, z1] = this.bounds;
    this.target = new THREE.Vector3(THREE.MathUtils.clamp(x, x0, x1), 0, THREE.MathUtils.clamp(z, z0, z1));
    this.onArrive = onArrive ?? null;
  }

  stop() { this.target = null; this.onArrive = null; this.moving = false; }

  playerPos(): [number, number] { return [this.player.root.position.x, this.player.root.position.z]; }

  /** Ground point under a screen position (for tap-to-move). */
  groundAt(clientX: number, clientY: number): THREE.Vector3 | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const hit = new THREE.Vector3();
    return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit) ? hit : null;
  }

  /** Screen position of a world point (for DOM labels). */
  project(x: number, y: number, z: number): { x: number; y: number; visible: boolean } {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * rect.width, y: (-v.y * 0.5 + 0.5) * rect.height, visible: v.z < 1 };
  }

  // ------------------------------------------------------------------ combat staging
  enterCombat(enemyModel: string, reality: World) {
    this.mode = 'combat';
    this.stop();
    if (this.enemy) this.scene.remove(this.enemy.root);
    this.enemyKind = enemyModel;
    this.enemy = enemyModel === 'king' ? makeKing() : makeDrone();
    const [px, pz] = this.playerPos();
    const ex = THREE.MathUtils.clamp(px + 4.5, this.bounds[0] + 4, this.bounds[1] + 2);
    this.enemy.root.position.set(ex, 0, pz - 0.5);
    this.enemy.root.rotation.y = -Math.PI / 2.6;
    this.player.root.position.set(ex - 4.5, 0, pz + 0.3);
    this.player.root.rotation.y = Math.PI / 2.4;
    this.mochi.root.position.set(ex - 5.6, 0, pz + 1.3);
    this.mochi.root.rotation.y = Math.PI / 2.4;
    this.scene.add(this.enemy.root);
    this.poiGroup.visible = false;
    this.setWorld(reality);
    this.snapCamera(); // cinematic cut into the battle
  }

  exitCombat() {
    this.mode = 'explore';
    if (this.enemy) { this.scene.remove(this.enemy.root); disposeTree(this.enemy.root); }
    this.enemy = null;
    this.poiGroup.visible = true;
    this.snapCamera();
  }

  react(who: 'player' | 'mochi' | 'enemy', kind: 'hit' | 'cast' | 'happy' | 'bark') {
    const m = who === 'player' ? this.player : who === 'mochi' ? this.mochi : this.enemy;
    m?.react?.(kind);
  }

  burst(color: number, at: 'enemy' | 'player' = 'enemy') {
    const src = at === 'enemy' ? this.enemy?.root : this.player.root;
    if (!src) return;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), additive(color, 0.8).clone());
    m.position.copy(src.position).add(new THREE.Vector3(0, this.enemyKind === 'king' && at === 'enemy' ? 2 : 1.4, 0));
    this.scene.add(m);
    this.bursts.push({ m, life: 0.5 });
  }

  // ------------------------------------------------------------------ loop
  private snapCamera() {
    this.updateCamera(1);
    this.camera.updateMatrixWorld();
  }

  private updateCamera(lerp: number) {
    const portrait = this.camera.aspect < 1;
    const p = this.player.root.position;
    let focus: THREE.Vector3;
    let offset: THREE.Vector3;
    if (this.mode === 'combat' && this.enemy) {
      focus = p.clone().lerp(this.enemy.root.position, 0.42).add(new THREE.Vector3(0, portrait ? 1.6 : 1.3, 0));
      offset = portrait ? new THREE.Vector3(-1.2, 2.4, 12.5) : new THREE.Vector3(-1, 2.2, 9.5);
    } else {
      // A diagonal 3/4 view looking down the street: in portrait the street recedes
      // into depth so more of the district (and what lies ahead) is visible.
      const ahead = portrait ? 3.5 : 1.5;
      focus = new THREE.Vector3(THREE.MathUtils.clamp(p.x + ahead, this.bounds[0] + 2, this.bounds[1] - 1), portrait ? 1.9 : 1.1, p.z * 0.35);
      offset = portrait ? new THREE.Vector3(-7, 5.2, 9.5) : new THREE.Vector3(-3.5, 5, 11);
    }
    this.camTarget.lerp(focus, lerp);
    this.camera.position.lerp(this.camTarget.clone().add(offset), lerp);
    this.camera.lookAt(this.camTarget);
  }

  private loop = () => {
    if (!this.running) return;
    requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    this.t += dt;
    const t = this.t;

    // Movement toward the tap target.
    if (this.target && this.mode === 'explore') {
      const p = this.player.root.position;
      const d = this.target.clone().sub(p);
      d.y = 0;
      const dist = d.length();
      if (dist < 0.08) {
        this.moving = false;
        this.target = null;
        const cb = this.onArrive;
        this.onArrive = null;
        cb?.();
      } else {
        this.moving = true;
        const step = Math.min(dist, dt * 6);
        p.add(d.normalize().multiplyScalar(step));
        this.player.root.rotation.y = Math.atan2(d.x, d.z);
      }
    } else if (this.mode === 'explore') this.moving = false;

    // Mochi follows a little behind, always.
    if (this.mode === 'explore') {
      const p = this.player.root.position;
      const m = this.mochi.root.position;
      const want = p.clone().add(new THREE.Vector3(-0.9, 0, 0.7));
      const d = want.clone().sub(m);
      const mochiMoving = d.length() > 0.25;
      if (mochiMoving) {
        m.add(d.multiplyScalar(Math.min(1, dt * 4)));
        this.mochi.root.rotation.y = Math.atan2(d.x, d.z);
      }
      this.mochi.animate(t, dt, { moving: mochiMoving, reality: this.reality });
    } else {
      this.mochi.animate(t, dt, { moving: false, reality: this.reality });
    }
    this.player.animate(t, dt, { moving: this.moving, reality: this.reality });
    this.enemy?.animate(t, dt, { moving: false, reality: this.reality, mood: this.enemyMood });

    for (const [, mk] of this.poiMarkers) {
      mk.npc?.animate(t, dt, { moving: false, reality: this.reality });
      for (const c of mk.group.children) {
        if (c.userData.bob) { c.position.y = 1.3 + Math.sin(t * 2.5) * 0.12; c.rotation.y = t * 1.5; }
        if (c.userData.spin) { c.lookAt(this.camera.position.x, c.position.y, this.camera.position.z); c.scale.x = 1 + Math.sin(t * 5) * 0.08; }
      }
    }
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life -= dt;
      b.m.scale.setScalar(1 + (0.5 - b.life) * 5);
      (b.m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, b.life * 1.6);
      if (b.life <= 0) { this.scene.remove(b.m); b.m.geometry.dispose(); (b.m.material as THREE.Material).dispose(); this.bursts.splice(i, 1); }
    }
    if (this.activeWorld) this.envs[this.activeWorld]!.update(t, dt);
    this.updateCamera(Math.min(1, dt * 4));
    this.renderer.render(this.scene, this.camera);
    this.measure(dt);
    this.onFrame?.();
  };

  private measure(dt: number) {
    const info = this.renderer.info;
    this.stats.drawCalls = info.render.calls;
    this.stats.triangles = info.render.triangles;
    this.stats.geometries = info.memory.geometries;
    this.stats.textures = info.memory.textures;
    this.fpsSamples.push(1 / Math.max(dt, 1e-3));
    if (this.fpsSamples.length >= 120) {
      const avg = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
      this.fpsSamples = [];
      this.stats.fps = Math.round(avg);
      if (this.autoQuality && avg < 35 && this.quality.tier !== 'low') {
        const down: QualityTier = this.quality.tier === 'high' ? 'medium' : 'low';
        this.autoQuality = false;
        this.setQuality(down);
        this.autoQuality = true;
      }
    }
  }
}

function disposeTree(o: THREE.Object3D) {
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.geometry && !m.userData.isOutline) m.geometry.dispose();
  });
}
