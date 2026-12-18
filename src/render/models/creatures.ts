import * as THREE from 'three';
import { toon, glow, additive, mesh, blobShadow } from '../toon';
import { Model, makeDrone, makeKing, makeNpc } from './characters';

// Parametric models. Every realm creature and every companion is built from a small
// spec (body plan + palette + accessory), so content packs add characters as data.
// Each keeps the shared Model interface, so authored glTF can replace any of them later.

const S = (r: number, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
const C = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 6, 12);

export type BodyPlan = 'golem' | 'serpent' | 'moth' | 'knight' | 'tree' | 'wraith' | 'sentinel' | 'beast';
export interface CreatureSpec { body: BodyPlan; primary: number; secondary: number; glow: number; scale?: number; boss?: boolean }

export const CREATURES: Record<string, CreatureSpec> = {
  thornling: { body: 'beast', primary: 0x2f6b3a, secondary: 0x6b4a2a, glow: 0x7dff9a },
  mother_of_roots: { body: 'tree', primary: 0x3d5a2a, secondary: 0x5a3a22, glow: 0xb8ff6a, scale: 1.25, boss: true },
  glitch_sentinel: { body: 'sentinel', primary: 0x2a2a3a, secondary: 0x8a4dff, glow: 0xc9a7ff },
  architect: { body: 'knight', primary: 0x1c1c28, secondary: 0x9b6bff, glow: 0xd9c8ff, scale: 1.3, boss: true },
  tide_wraith: { body: 'wraith', primary: 0x1a4a6a, secondary: 0x2a7a8a, glow: 0x6ff0ff },
  drowned_empress: { body: 'serpent', primary: 0x123a5a, secondary: 0xd8c08a, glow: 0xff3f6c, scale: 1.3, boss: true },
  star_moth: { body: 'moth', primary: 0x2a2450, secondary: 0xfff3c2, glow: 0xfff0b0 },
  the_starborn: { body: 'knight', primary: 0xf2eaff, secondary: 0xffd36a, glow: 0xfff3c2, scale: 1.3, boss: true },
  rime_sentinel: { body: 'golem', primary: 0x9fd8ff, secondary: 0x3a6a8a, glow: 0xdff6ff },
  eternal_witness: { body: 'wraith', primary: 0xd8d0ff, secondary: 0x6a5aa0, glow: 0xc9a7ff, scale: 1.35, boss: true },
  echo_shade: { body: 'sentinel', primary: 0x0c0c14, secondary: 0x3df2ff, glow: 0x3df2ff },
  echo_prime: { body: 'knight', primary: 0x0a0a12, secondary: 0x3df2ff, glow: 0xffffff, scale: 1.45, boss: true },
  memory_broker: { body: 'golem', primary: 0x2b2f3d, secondary: 0xffe14a, glow: 0xffe14a },
};

/** Builds the Veil body; in Kasumi-9 the same creature is shown as a corrupted ECHO hologram. */
export function makeCreature(spec: CreatureSpec): Model {
  const root = new THREE.Group();
  const fig = new THREE.Group();
  root.add(fig, blobShadow(spec.boss ? 2.6 : 1.8));
  const P = toon(spec.primary), Q = toon(spec.secondary), G = glow(spec.glow);
  const parts: THREE.Object3D[] = [];
  let height = 2;
  switch (spec.body) {
    case 'golem': {
      fig.add(mesh(new THREE.BoxGeometry(1.4, 1.4, 1), P, [0, 1.3, 0], 0.04), mesh(new THREE.BoxGeometry(0.7, 0.6, 0.6), Q, [0, 2.3, 0.1], 0.05));
      for (const x of [-0.95, 0.95]) fig.add(mesh(new THREE.BoxGeometry(0.4, 1.2, 0.4), Q, [x, 1.2, 0], 0.05));
      for (const x of [-0.35, 0.35]) fig.add(mesh(new THREE.BoxGeometry(0.45, 0.7, 0.45), P, [x, 0.35, 0], 0.05));
      fig.add(mesh(new THREE.BoxGeometry(0.45, 0.1, 0.05), G, [0, 2.35, 0.42]));
      height = 2.6; break;
    }
    case 'serpent': {
      for (let i = 0; i < 7; i++) {
        const seg = mesh(S(0.42 - i * 0.03), i % 2 ? Q : P, [Math.sin(i * 0.9) * 0.5, 0.5 + i * 0.38, -i * 0.12], 0.04);
        parts.push(seg); fig.add(seg);
      }
      const head = mesh(new THREE.ConeGeometry(0.35, 0.8, 8), P, [0.2, 3.2, 0.2], 0.05);
      head.rotation.x = Math.PI / 2.5;
      fig.add(head, mesh(S(0.07), G, [0.05, 3.3, 0.5]), mesh(S(0.07), G, [0.35, 3.3, 0.5]));
      const crown = mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 20), toon(spec.secondary, 0x332200, 0.5), [0.2, 3.55, 0.1]);
      crown.rotation.x = Math.PI / 2; fig.add(crown);
      height = 3.6; break;
    }
    case 'moth': {
      fig.add(mesh(C(0.25, 0.8), P, [0, 1.6, 0], 0.05), mesh(S(0.22), Q, [0, 2.2, 0.05], 0.05));
      for (const x of [-1, 1]) {
        const wing = mesh(new THREE.CircleGeometry(0.9, 6), additive(spec.glow, 0.45), [x * 0.75, 1.8, -0.05]);
        wing.scale.set(1, 1.4, 1); parts.push(wing); fig.add(wing);
      }
      fig.add(mesh(S(0.05), G, [-0.08, 2.24, 0.24]), mesh(S(0.05), G, [0.08, 2.24, 0.24]));
      height = 2.6; break;
    }
    case 'knight': {
      fig.add(mesh(new THREE.ConeGeometry(0.85, 2.2, 8), P, [0, 1.1, 0], 0.04), mesh(S(0.65, 12, 8, ), Q, [0, 2.25, 0], 0.04));
      fig.add(mesh(new THREE.BoxGeometry(0.5, 0.55, 0.5), P, [0, 2.85, 0], 0.05), mesh(new THREE.BoxGeometry(0.4, 0.06, 0.05), G, [0, 2.9, 0.27]));
      const blade = mesh(new THREE.BoxGeometry(0.12, 2.2, 0.04), G, [0.95, 1.6, 0.2]);
      blade.rotation.z = -0.2; parts.push(blade); fig.add(blade);
      const halo = mesh(new THREE.TorusGeometry(0.5, 0.03, 6, 28), G, [0, 3.4, -0.1]);
      parts.push(halo); fig.add(halo);
      height = 3.5; break;
    }
    case 'tree': {
      fig.add(mesh(new THREE.CylinderGeometry(0.45, 0.8, 2.6, 8), Q, [0, 1.3, 0], 0.04));
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const branch = mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.4, 5), Q, [Math.cos(a) * 0.6, 3, Math.sin(a) * 0.6], 0.06);
        branch.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); fig.add(branch);
        const leaf = mesh(S(0.45, 10, 8), P, [Math.cos(a) * 1.1, 3.6, Math.sin(a) * 1.1], 0.04);
        parts.push(leaf); fig.add(leaf);
      }
      fig.add(mesh(S(0.08), G, [-0.15, 2.1, 0.5]), mesh(S(0.08), G, [0.15, 2.1, 0.5]));
      for (let i = 0; i < 4; i++) fig.add(mesh(S(0.08), G, [Math.cos(i) * 0.7, 0.4 + i * 0.5, Math.sin(i) * 0.7]));
      height = 4; break;
    }
    case 'wraith': {
      fig.add(mesh(new THREE.ConeGeometry(0.75, 2.4, 10, 1, true), additive(spec.primary, 0.75), [0, 1.4, 0]));
      fig.add(mesh(S(0.4), P, [0, 2.8, 0], 0.04), mesh(S(0.06), G, [-0.13, 2.82, 0.34]), mesh(S(0.06), G, [0.13, 2.82, 0.34]));
      for (const x of [-0.8, 0.8]) { const arm = mesh(C(0.08, 0.9), Q, [x, 2, 0.2], 0.06); arm.rotation.z = x > 0 ? -0.6 : 0.6; parts.push(arm); fig.add(arm); }
      height = 3.2; break;
    }
    case 'sentinel': {
      fig.add(mesh(new THREE.OctahedronGeometry(0.75), P, [0, 1.8, 0], 0.05));
      const ring = mesh(new THREE.TorusGeometry(1, 0.05, 6, 32), G, [0, 1.8, 0]);
      ring.rotation.x = Math.PI / 2; parts.push(ring); fig.add(ring);
      fig.add(mesh(S(0.18), G, [0, 1.8, 0.62]));
      for (let i = 0; i < 4; i++) { const sh = mesh(new THREE.TetrahedronGeometry(0.2), Q, [Math.cos(i * 1.57) * 1.3, 1.8, Math.sin(i * 1.57) * 1.3]); parts.push(sh); fig.add(sh); }
      height = 2.6; break;
    }
    case 'beast': {
      const body = mesh(C(0.45, 0.9), P, [0, 0.9, 0], 0.05); body.rotation.z = Math.PI / 2; fig.add(body);
      fig.add(mesh(S(0.38), Q, [0.85, 1.25, 0], 0.05), mesh(S(0.06), G, [1.15, 1.32, 0.14]), mesh(S(0.06), G, [1.15, 1.32, -0.14]));
      for (const [x, z] of [[-0.45, 0.25], [-0.45, -0.25], [0.45, 0.25], [0.45, -0.25]]) fig.add(mesh(C(0.1, 0.4), Q, [x, 0.35, z], 0.06));
      for (let i = 0; i < 5; i++) { const th = mesh(new THREE.ConeGeometry(0.08, 0.4, 5), G, [-0.5 + i * 0.25, 1.45, 0]); fig.add(th); }
      height = 1.6; break;
    }
  }
  root.scale.setScalar(spec.scale ?? 1);
  const holo = new THREE.MeshBasicMaterial({ color: 0x5ff0ff, transparent: true, opacity: 0.3, wireframe: true, toneMapped: false });
  const shell = mesh(new THREE.CylinderGeometry(0.9, 1.1, height + 0.4, 10, 5, true), holo, [0, height / 2, 0]);
  root.add(shell);
  let hitT = 0, castT = 0;
  return {
    root,
    animate(t, dt, s) {
      const veil = s.reality !== 'kasumi';
      shell.visible = !veil;
      shell.rotation.y = -t * 0.6;
      fig.visible = veil || Math.random() > 0.05;
      fig.position.y = Math.sin(t * 1.4) * 0.07;
      parts.forEach((p, i) => { p.rotation.y += dt * (0.4 + (i % 3) * 0.2); p.position.y += Math.sin(t * 2 + i) * 0.002; });
      fig.position.x = hitT > 0 ? Math.sin(hitT * 45) * 0.14 : 0;
      fig.scale.setScalar(1 + (s.mood === 'kindling' ? 0.05 * Math.sin(t * 12) : 0) + castT * 0.1);
      hitT = Math.max(0, hitT - dt);
      castT = Math.max(0, castT - dt);
    },
    react(kind) { if (kind === 'hit') hitT = 0.35; else castT = 0.4; },
  };
}

// ---------------------------------------------------------------- people
export interface PersonSpec { coat: number; skin: number; hair: number; accent: number; height: number; accessory: 'antlers' | 'halo' | 'blindfold' | 'crown' | 'goggles' | 'veil' | 'stars' | 'scarf' | 'none' }

export const PEOPLE: Record<string, PersonSpec> = {
  botanist: { coat: 0x3d7a4a, skin: 0xe8c0a0, hair: 0x2a1a10, accent: 0xb8ff6a, height: 1, accessory: 'goggles' },
  engineer: { coat: 0x2a2a3a, skin: 0xc89a7a, hair: 0x101018, accent: 0x9b6bff, height: 1, accessory: 'goggles' },
  heiress: { coat: 0x1a3a5a, skin: 0xf6d3bf, hair: 0xe8e0d0, accent: 0xff3f6c, height: 1.05, accessory: 'veil' },
  influencer: { coat: 0xffd0f0, skin: 0xf0cfb8, hair: 0xffe14a, accent: 0xfff3c2, height: 1, accessory: 'stars' },
  timekeeper: { coat: 0x4a3a6a, skin: 0xd8b8a0, hair: 0xd8d8e8, accent: 0xc9a7ff, height: 1.1, accessory: 'none' },
  seraphine: { coat: 0xe9e4ff, skin: 0xf6d3bf, hair: 0xf2f2ff, accent: 0xffd36a, height: 1.1, accessory: 'halo' },
  elara: { coat: 0x3a6a3a, skin: 0xd8a888, hair: 0x6b4a2a, accent: 0x6fe39a, height: 0.95, accessory: 'antlers' },
  kael: { coat: 0x5a5a6a, skin: 0xc8a080, hair: 0x2a2a2a, accent: 0x9aa7b8, height: 1.05, accessory: 'blindfold' },
  nerissa: { coat: 0x1a5a7a, skin: 0xb8d8e8, hair: 0x2a8a9a, accent: 0x6ff0ff, height: 1, accessory: 'veil' },
  orion: { coat: 0x1a1a3a, skin: 0xe8d0c0, hair: 0x101020, accent: 0xfff3c2, height: 1.1, accessory: 'crown' },
  isolde: { coat: 0xcfeaff, skin: 0xf0e0e8, hair: 0xffffff, accent: 0x7fd8ff, height: 1, accessory: 'crown' },
  vesper: { coat: 0x101018, skin: 0xd0c8d8, hair: 0x3a2a4a, accent: 0xff3d9a, height: 0.95, accessory: 'scarf' },
  broker: { coat: 0x3a3020, skin: 0xd8b090, hair: 0x101010, accent: 0xffe14a, height: 1, accessory: 'goggles' },
  echo_voice: { coat: 0x0a0a12, skin: 0x3df2ff, hair: 0x0a0a12, accent: 0x3df2ff, height: 1.05, accessory: 'none' },
};

export function makePerson(p: PersonSpec): Model {
  const root = new THREE.Group();
  root.add(blobShadow(1));
  const body = new THREE.Group();
  root.add(body);
  const torso = mesh(C(0.3, 0.9 * p.height), toon(p.coat), [0, 1.0 * p.height, 0], 0.05);
  const head = mesh(S(0.3), toon(p.skin), [0, 1.85 * p.height, 0], 0.05);
  const hair = mesh(S(0.31, 12, 8), toon(p.hair), [0, 1.93 * p.height, -0.04], 0.05);
  hair.scale.set(1, 0.75, 1);
  const trim = mesh(new THREE.BoxGeometry(0.05, 0.7 * p.height, 0.02), glow(p.accent), [0, 1.0 * p.height, 0.3]);
  body.add(torso, head, hair, trim);
  for (const x of [-0.1, 0.1]) body.add(mesh(S(0.045, 8, 6), glow(0x161a3a), [x, 1.85 * p.height, 0.27]));
  const y = 2.15 * p.height;
  const A = glow(p.accent);
  switch (p.accessory) {
    case 'antlers': for (const x of [-0.18, 0.18]) { const a = mesh(new THREE.ConeGeometry(0.04, 0.5, 5), toon(0x6b4a2a), [x, y + 0.15, 0]); a.rotation.z = x > 0 ? -0.4 : 0.4; body.add(a, mesh(S(0.06), A, [x * 1.8, y + 0.35, 0])); } break;
    case 'halo': { const r = mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 24), A, [0, y + 0.2, -0.05]); r.rotation.x = Math.PI / 2.4; body.add(r); break; }
    case 'blindfold': body.add(mesh(new THREE.BoxGeometry(0.64, 0.09, 0.62), toon(0x2a2a30), [0, 1.86 * p.height, 0])); break;
    case 'crown': for (let i = 0; i < 5; i++) body.add(mesh(new THREE.ConeGeometry(0.04, 0.18, 4), A, [Math.cos(i * 1.25) * 0.22, y, Math.sin(i * 1.25) * 0.22])); break;
    case 'goggles': body.add(mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 20), A, [0, 2.0 * p.height, 0])); break;
    case 'veil': body.add(mesh(new THREE.ConeGeometry(0.4, 0.9, 10, 1, true), additive(p.accent, 0.3), [0, 1.75 * p.height, -0.05])); break;
    case 'stars': for (let i = 0; i < 3; i++) body.add(mesh(new THREE.OctahedronGeometry(0.06), A, [Math.cos(i * 2.1) * 0.45, y + 0.1, Math.sin(i * 2.1) * 0.45])); break;
    case 'scarf': { const sc = mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 18), A, [0, 1.55 * p.height, 0]); sc.rotation.x = Math.PI / 2; body.add(sc); break; }
    case 'none': break;
  }
  let castT = 0;
  return {
    root,
    animate(t, dt) {
      body.position.y = Math.sin(t * 1.6) * 0.03 + castT * 0.3;
      body.rotation.y = Math.sin(t * 0.5) * 0.1;
      castT = Math.max(0, castT - dt);
    },
    react() { castT = 0.35; },
  };
}

/** Single entry point: builds any model by key ('drone', 'king', 'creature:x', 'npc:x', 'hama', ...). */
export function buildModel(key: string): Model {
  if (key === 'drone') return makeDrone();
  if (key === 'king') return makeKing();
  if (key === 'hama' || key === 'gentleman' || key === 'wisp') return makeNpc(key);
  const [kind, id] = key.split(':');
  if (kind === 'creature' && CREATURES[id]) return makeCreature(CREATURES[id]);
  if (kind === 'npc' && PEOPLE[id]) return makePerson(PEOPLE[id]);
  if (CREATURES[key]) return makeCreature(CREATURES[key]);
  if (PEOPLE[key]) return makePerson(PEOPLE[key]);
  return makeNpc('wisp');
}

export function hasModel(key: string): boolean {
  if (['drone', 'king', 'hama', 'gentleman', 'wisp'].includes(key)) return true;
  const [kind, id] = key.split(':');
  return (kind === 'creature' && !!CREATURES[id]) || (kind === 'npc' && !!PEOPLE[id]);
}
