import * as THREE from 'three';
import { toon, glow, additive, mesh, blobShadow } from '../toon';

// Procedural, stylised character models. Each model exposes an `animate` function so the
// renderer can drive idle / walk / reaction states without a skeletal animation pipeline.
// (Phase 6 replaces these with authored glTF models through the same interface.)

export interface Model {
  root: THREE.Group;
  animate(t: number, dt: number, s: AnimState): void;
  react?(kind: 'hit' | 'cast' | 'happy' | 'bark'): void;
}

export interface AnimState { moving: boolean; reality?: 'kasumi' | 'veil'; mood?: string }

const S = (r: number, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
const C = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 6, 12);

// ---------------------------------------------------------------- protagonist
export function makeProtagonist(): Model {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body, blobShadow(1.3));

  const skin = toon(0xf6d3bf, 0x2a1810, 0.5);
  const jacket = toon(0x1d2240);
  const trim = glow(0x46f0ff);
  const pants = toon(0x141526);

  const legL = mesh(C(0.13, 0.5), pants, [-0.14, 0.42, 0], 0.08);
  const legR = mesh(C(0.13, 0.5), pants, [0.14, 0.42, 0], 0.08);
  const shoeMat = toon(0xf2f2f2);
  legL.add(mesh(new THREE.BoxGeometry(0.22, 0.12, 0.34), shoeMat, [0, -0.36, 0.05]));
  legR.add(mesh(new THREE.BoxGeometry(0.22, 0.12, 0.34), shoeMat, [0, -0.36, 0.05]));
  const torso = mesh(C(0.3, 0.45), jacket, [0, 1.1, 0], 0.06);
  torso.scale.set(1, 1, 0.75);
  // Neon trim on the jacket: the protagonist's signature cyan.
  const zip = mesh(new THREE.BoxGeometry(0.04, 0.6, 0.02), trim, [0, 0, 0.3]);
  const hem = mesh(new THREE.TorusGeometry(0.3, 0.02, 6, 24), trim, [0, -0.32, 0]);
  hem.rotation.x = Math.PI / 2;
  torso.add(zip, hem);
  const scarf = mesh(new THREE.TorusGeometry(0.2, 0.08, 8, 20), toon(0xff3d6e), [0, 1.48, 0], 0.08);
  scarf.rotation.x = Math.PI / 2;
  const tail = mesh(new THREE.BoxGeometry(0.12, 0.42, 0.05), toon(0xff3d6e), [0.12, 1.3, -0.22]);
  tail.rotation.z = 0.25;
  const armL = mesh(C(0.09, 0.45), jacket, [-0.4, 1.12, 0], 0.08);
  const armR = mesh(C(0.09, 0.45), jacket, [0.4, 1.12, 0], 0.08);
  armL.rotation.z = 0.15;
  armR.rotation.z = -0.15;
  const head = new THREE.Group();
  head.position.set(0, 1.86, 0);
  head.add(mesh(S(0.34), skin, [0, 0, 0], 0.05));
  // Big anime eyes.
  for (const x of [-0.12, 0.12]) {
    const eye = mesh(new THREE.SphereGeometry(0.075, 12, 10), glow(0x161a3a), [x, -0.02, 0.29]);
    eye.scale.set(0.8, 1.15, 0.5);
    eye.add(mesh(new THREE.SphereGeometry(0.028, 8, 6), glow(0xffffff), [0.025, 0.035, 0.04]));
    eye.add(mesh(new THREE.SphereGeometry(0.035, 8, 6), glow(0x46f0ff), [0, -0.03, 0.03]));
    head.add(eye);
  }
  // Spiky hair with a cyan streak.
  const hairMat = toon(0x1a1530);
  const hairCap = mesh(S(0.37, 16, 10), hairMat, [0, 0.07, -0.03], 0.05);
  hairCap.scale.set(1.05, 0.9, 1.05);
  head.add(hairCap);
  const spikes: [number, number, number, number, number][] = [
    [0, 0.33, 0.12, -0.5, 0], [-0.2, 0.28, 0.16, -0.6, 0.5], [0.2, 0.28, 0.16, -0.6, -0.5], [-0.3, 0.05, 0.12, -0.3, 1.2],
    [0.3, 0.05, 0.12, -0.3, -1.2], [0, 0.2, -0.3, 0.6, 0], [-0.1, 0.25, 0.28, -1.2, 0.2],
  ];
  spikes.forEach(([x, y, z, rx, rz], i) => {
    const sp = mesh(new THREE.ConeGeometry(0.11, 0.42, 6), i === 6 ? toon(0x46f0ff, 0x1aa0b0, 0.6) : hairMat, [x, y, z]);
    sp.rotation.set(rx, 0, rz);
    head.add(sp);
  });
  body.add(legL, legR, torso, scarf, tail, armL, armR, head);

  let hitT = 0, castT = 0;
  return {
    root,
    animate(t, _dt, s) {
      const sp = s.moving ? 10 : 0;
      const swing = s.moving ? Math.sin(t * sp) * 0.6 : 0;
      legL.rotation.x = swing;
      legR.rotation.x = -swing;
      armL.rotation.x = -swing * 0.8;
      armR.rotation.x = swing * 0.8 - castT * 2.2;
      body.position.y = s.moving ? Math.abs(Math.sin(t * sp)) * 0.08 : Math.sin(t * 2) * 0.02;
      head.rotation.z = Math.sin(t * 1.3) * 0.04;
      tail.rotation.x = Math.sin(t * 4) * 0.2 - (s.moving ? 0.5 : 0);
      body.position.x = hitT > 0 ? Math.sin(hitT * 60) * 0.06 : 0;
      hitT = Math.max(0, hitT - _dt);
      castT = Math.max(0, castT - _dt * 2.5);
    },
    react(kind) { if (kind === 'hit') hitT = 0.35; if (kind === 'cast') castT = 1; },
  };
}

// ---------------------------------------------------------------- Mochi
export function makeMochi(): Model {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body, blobShadow(0.9));
  const fur = toon(0xfff4e6, 0x3a2a1a, 0.6);
  const fur2 = toon(0xf3c99a, 0x2a1808, 0.5);
  const torso = mesh(S(0.34), fur, [0, 0.4, 0], 0.07);
  torso.scale.set(1, 0.9, 1.2);
  // Fluff tufts for a soft silhouette.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const tuft = mesh(S(0.13, 8, 6), fur, [Math.cos(a) * 0.3, 0.42 + Math.sin(a * 2) * 0.05, Math.sin(a) * 0.36]);
    body.add(tuft);
  }
  const chest = mesh(S(0.2, 10, 8), fur, [0, 0.38, 0.32]);
  const head = new THREE.Group();
  head.position.set(0, 0.82, 0.22);
  const skull = mesh(S(0.31), fur, [0, 0, 0], 0.07);
  skull.scale.set(1.08, 0.95, 1);
  head.add(skull);
  const cheekL = mesh(S(0.12, 8, 6), fur, [-0.2, -0.1, 0.14]);
  const cheekR = mesh(S(0.12, 8, 6), fur, [0.2, -0.1, 0.14]);
  const snout = mesh(S(0.13, 10, 8), fur, [0, -0.08, 0.27]);
  snout.scale.set(1.2, 0.8, 1);
  const nose = mesh(S(0.05, 8, 6), glow(0x2a1a22), [0, -0.03, 0.39]);
  const blushMat = additive(0xff7aa8, 0.5);
  const blushL = mesh(new THREE.CircleGeometry(0.06, 12), blushMat, [-0.2, -0.08, 0.26]);
  const blushR = mesh(new THREE.CircleGeometry(0.06, 12), blushMat, [0.2, -0.08, 0.26]);
  blushL.rotation.y = -0.5; blushR.rotation.y = 0.5;
  const eyes: THREE.Mesh[] = [];
  for (const x of [-0.12, 0.12]) {
    const eye = mesh(new THREE.SphereGeometry(0.07, 12, 10), glow(0x1d1220), [x, 0.04, 0.26]);
    eye.scale.set(0.9, 1.1, 0.6);
    eye.add(mesh(new THREE.SphereGeometry(0.028, 8, 6), glow(0xffffff), [0.02, 0.03, 0.04]));
    eye.add(mesh(new THREE.SphereGeometry(0.014, 6, 4), glow(0xffffff), [-0.02, -0.025, 0.045]));
    eyes.push(eye);
    head.add(eye);
  }
  const earL = new THREE.Group(); earL.position.set(-0.26, 0.12, -0.02);
  const earR = new THREE.Group(); earR.position.set(0.26, 0.12, -0.02);
  const earGeo = S(0.13, 10, 8);
  const eL = mesh(earGeo, fur2, [-0.04, -0.12, 0], 0.08); eL.scale.set(0.6, 1.4, 0.5);
  const eR = mesh(earGeo, fur2, [0.04, -0.12, 0], 0.08); eR.scale.set(0.6, 1.4, 0.5);
  earL.add(eL); earR.add(eR);
  head.add(cheekL, cheekR, snout, nose, blushL, blushR, earL, earR);
  // Collar with the ancient guardian imprint (glows in the Veil).
  const collar = mesh(new THREE.TorusGeometry(0.24, 0.035, 6, 20), toon(0xe0324f), [0, 0.6, 0.12]);
  collar.rotation.x = Math.PI / 2 - 0.3;
  const tagMat = new THREE.MeshBasicMaterial({ color: 0xffd36a, toneMapped: false });
  const tag = mesh(new THREE.OctahedronGeometry(0.06), tagMat, [0, 0.5, 0.38]);
  const tagHalo = mesh(new THREE.SphereGeometry(0.16, 10, 8), additive(0xffc66a, 0.0).clone(), [0, 0.5, 0.38]);
  const legs: THREE.Mesh[] = [];
  for (const [x, z] of [[-0.17, 0.2], [0.17, 0.2], [-0.17, -0.22], [0.17, -0.22]]) {
    const l = mesh(C(0.07, 0.14), fur, [x, 0.12, z], 0.1);
    legs.push(l);
    body.add(l);
  }
  const tailG = new THREE.Group(); tailG.position.set(0, 0.5, -0.38);
  const tailPuff = mesh(S(0.13, 10, 8), fur2, [0, 0.12, -0.04], 0.1);
  tailG.add(tailPuff);
  body.add(torso, chest, head, collar, tag, tagHalo, tailG);

  let happyT = 0, barkT = 0;
  return {
    root,
    animate(t, dt, s) {
      const hop = s.moving ? Math.abs(Math.sin(t * 12)) * 0.16 : Math.abs(Math.sin(t * 3)) * 0.02;
      body.position.y = hop + (happyT > 0 ? Math.abs(Math.sin(happyT * 18)) * 0.25 : 0);
      tailG.rotation.y = Math.sin(t * (s.moving || happyT > 0 ? 22 : 9)) * 0.7;
      tailG.rotation.x = -0.4;
      earL.rotation.z = Math.sin(t * 3) * 0.1 + (s.moving ? 0.35 : 0);
      earR.rotation.z = -Math.sin(t * 3 + 1) * 0.1 - (s.moving ? 0.35 : 0);
      legs.forEach((l, i) => (l.rotation.x = s.moving ? Math.sin(t * 14 + i * Math.PI) * 0.7 : 0));
      head.rotation.z = Math.sin(t * 0.9) * 0.08;
      head.rotation.x = barkT > 0 ? -0.35 : Math.sin(t * 0.7) * 0.05;
      // Blink, and squint-smile when happy.
      const blink = (t % 3.7) < 0.12 ? 0.15 : 1;
      eyes.forEach((e) => (e.scale.y = (happyT > 0 ? 0.35 : 1.1) * blink));
      const veil = s.reality === 'veil';
      (tagHalo.material as THREE.MeshBasicMaterial).opacity = veil ? 0.35 + Math.sin(t * 4) * 0.15 : 0.0;
      tagMat.color.setHex(veil ? 0xfff0a0 : 0xffd36a);
      happyT = Math.max(0, happyT - dt);
      barkT = Math.max(0, barkT - dt);
    },
    react(kind) { if (kind === 'happy' || kind === 'cast') happyT = 0.9; if (kind === 'bark') { barkT = 0.4; happyT = 0.3; } },
  };
}

// ---------------------------------------------------------------- KR-7 drone / bound wisp
export function makeDrone(): Model {
  const root = new THREE.Group();
  const kasumi = new THREE.Group();
  const veil = new THREE.Group();
  root.add(kasumi, veil, blobShadow(1.8));
  const shell = toon(0xeef1f7);
  const dark = toon(0x2b2f3d);
  const body = mesh(C(0.55, 0.5), shell, [0, 0, 0], 0.05);
  body.rotation.z = Math.PI / 2;
  body.scale.set(1, 1.15, 0.9);
  const visor = mesh(new THREE.BoxGeometry(0.9, 0.18, 0.1), glow(0xff2d55), [0, 0.1, 0.5]);
  const plate = mesh(new THREE.BoxGeometry(0.5, 0.12, 0.05), glow(0x5ad1ff), [0, -0.25, 0.48]);
  const ventMat = glow(0xff7a2a);
  const vents: THREE.Mesh[] = [];
  for (const x of [-0.75, 0.75]) {
    const pod = mesh(C(0.2, 0.35), dark, [x, -0.05, 0], 0.08);
    pod.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) {
      const v = mesh(new THREE.BoxGeometry(0.3, 0.04, 0.05), ventMat, [0, -0.1 + i * 0.1, 0.22]);
      v.rotation.x = -Math.PI / 2;
      pod.add(v);
      vents.push(v);
    }
    kasumi.add(pod);
  }
  const ring = mesh(new THREE.TorusGeometry(0.75, 0.04, 6, 32), glow(0x5ad1ff), [0, -0.65, 0]);
  ring.rotation.x = Math.PI / 2;
  const ant = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5), dark, [0.25, 0.75, 0]);
  ant.add(mesh(S(0.05, 6, 4), glow(0xff2d55), [0, 0.27, 0]));
  kasumi.add(body, visor, plate, ring, ant);
  kasumi.position.y = 1.6;

  // Veil reality: the truth — a small frightened ash-wisp in chains of light.
  const core = mesh(S(0.32, 16, 12), additive(0xffa040, 0.9), [0, 0, 0]);
  const halo = mesh(S(0.6, 16, 12), additive(0xff6a20, 0.25), [0, 0, 0]);
  const wispEyes = new THREE.Group();
  for (const x of [-0.1, 0.1]) wispEyes.add(mesh(S(0.05, 8, 6), glow(0x2a0d00), [x, 0.05, 0.3]));
  const chains = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const c = mesh(new THREE.TorusGeometry(0.75 + i * 0.12, 0.025, 4, 28), glow(0xbfe8ff), [0, 0, 0]);
    c.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    chains.add(c);
  }
  veil.add(core, halo, wispEyes, chains);
  veil.position.y = 1.5;

  let hitT = 0;
  return {
    root,
    animate(t, dt, s) {
      const v = s.reality === 'veil';
      kasumi.visible = !v;
      veil.visible = v;
      kasumi.position.y = 1.6 + Math.sin(t * 2.2) * 0.12;
      kasumi.rotation.y = Math.sin(t * 0.7) * 0.3;
      ring.rotation.z = t * 2;
      vents.forEach((x, i) => ((x.material as THREE.MeshBasicMaterial).color.setHSL(0.06, 1, 0.45 + 0.15 * Math.sin(t * 6 + i))));
      veil.position.y = 1.5 + Math.sin(t * 3) * 0.1;
      core.scale.setScalar(1 + Math.sin(t * 9) * 0.08 + (Math.random() < 0.05 ? 0.2 : 0));
      chains.children.forEach((c, i) => { c.rotation.x += dt * (0.5 + i * 0.3); c.rotation.y += dt * 0.4; });
      const shake = hitT > 0 ? Math.sin(hitT * 50) * 0.12 : 0;
      kasumi.position.x = shake;
      veil.position.x = shake;
      hitT = Math.max(0, hitT - dt);
    },
    react(kind) { if (kind === 'hit') hitT = 0.35; },
  };
}

// ---------------------------------------------------------------- The Hollow King
export function makeKing(): Model {
  const root = new THREE.Group();
  const fig = new THREE.Group();
  root.add(fig, blobShadow(2.6));
  const ash = toon(0x2a2224);
  const ashLight = toon(0x4a3a3a);
  const robe = mesh(new THREE.ConeGeometry(1.1, 2.8, 12, 1, true), ash, [0, 1.4, 0], 0.03);
  const robeInner = mesh(new THREE.ConeGeometry(1.05, 2.75, 12), toon(0x120c0e), [0, 1.38, 0]);
  // Ember cracks running through the robe.
  const crackMat = glow(0xff6a1f);
  const cracks: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const c = mesh(new THREE.BoxGeometry(0.04, 1.4 + (i % 3) * 0.3, 0.02), crackMat, [Math.cos(a) * 0.72, 0.9, Math.sin(a) * 0.72]);
    c.rotation.y = -a;
    c.rotation.z = 0.15 * ((i % 2) * 2 - 1);
    cracks.push(c);
    fig.add(c);
  }
  const shoulders = mesh(new THREE.SphereGeometry(0.75, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), ashLight, [0, 2.65, 0], 0.04);
  shoulders.scale.set(1.3, 0.55, 0.9);
  const mantle = mesh(new THREE.TorusGeometry(0.62, 0.14, 8, 20), toon(0x6b1d1d), [0, 2.72, 0], 0.06);
  mantle.rotation.x = Math.PI / 2;
  const head = mesh(S(0.36), toon(0x0d090b), [0, 3.15, 0.05], 0.05);
  const eyes = new THREE.Group();
  for (const x of [-0.13, 0.13]) {
    const e = mesh(new THREE.SphereGeometry(0.06, 8, 6), glow(0xffb347), [x, 3.17, 0.36]);
    e.scale.set(1.4, 0.6, 0.5);
    eyes.add(e);
  }
  // Hollow crown floating above his head.
  const crown = new THREE.Group();
  crown.position.y = 3.75;
  const gold = toon(0xd8a24a, 0x3a2000, 0.5);
  const band = mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 32), gold, [0, 0, 0], 0.08);
  band.rotation.x = Math.PI / 2;
  crown.add(band);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const sp = mesh(new THREE.ConeGeometry(0.07, 0.36, 5), gold, [Math.cos(a) * 0.42, 0.18, Math.sin(a) * 0.42]);
    crown.add(sp);
  }
  const crownFire = mesh(S(0.4, 12, 10), additive(0xff7a1a, 0.0).clone(), [0, 0.1, 0]);
  crown.add(crownFire);
  const sceptre = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6), toon(0x3a2a20), [0.95, 1.6, 0.3], 0.1);
  sceptre.rotation.z = -0.12;
  sceptre.add(mesh(new THREE.OctahedronGeometry(0.2), glow(0xff8a3d), [0, 1.35, 0]));
  fig.add(robe, robeInner, shoulders, mantle, head, eyes, crown, sceptre);

  const holo = new THREE.MeshBasicMaterial({ color: 0x5ff0ff, transparent: true, opacity: 0.35, wireframe: true, toneMapped: false });
  const holoShell = mesh(new THREE.ConeGeometry(1.15, 3.6, 12, 6, true), holo, [0, 1.8, 0]);
  root.add(holoShell);

  let hitT = 0, kindle = 0;
  return {
    root,
    animate(t, dt, s) {
      const v = s.reality !== 'kasumi';
      fig.position.y = Math.sin(t * 1.2) * 0.06;
      crown.rotation.y = t * 0.6;
      crown.position.y = 3.75 + Math.sin(t * 1.6) * 0.08;
      cracks.forEach((c, i) => ((c.material as THREE.MeshBasicMaterial).color.setHSL(0.05, 1, 0.4 + 0.15 * Math.sin(t * 3 + i))));
      (crownFire.material as THREE.MeshBasicMaterial).opacity = kindle;
      crownFire.scale.setScalar(1 + Math.sin(t * 10) * 0.1);
      holoShell.visible = !v;
      holoShell.rotation.y = -t * 0.5;
      fig.visible = v || Math.random() > 0.06; // hologram flicker in Kasumi-9
      fig.position.x = hitT > 0 ? Math.sin(hitT * 40) * 0.12 : 0;
      hitT = Math.max(0, hitT - dt);
      const target = s.mood === 'kindling' ? 0.8 : 0;
      kindle += (target - kindle) * Math.min(1, dt * 4);
    },
    react(kind) { if (kind === 'hit') hitT = 0.35; },
  };
}

// ---------------------------------------------------------------- NPCs
export function makeNpc(kind: 'hama' | 'gentleman' | 'wisp'): Model {
  const root = new THREE.Group();
  root.add(blobShadow(1));
  if (kind === 'wisp') {
    const core = mesh(S(0.22, 12, 10), additive(0xffb36a, 0.9), [0, 1.3, 0]);
    const halo = mesh(S(0.45, 12, 10), additive(0xff7a2a, 0.25), [0, 1.3, 0]);
    root.add(core, halo);
    return { root, animate(t) { core.position.y = halo.position.y = 1.3 + Math.sin(t * 2.5) * 0.2; core.position.x = Math.sin(t * 1.3) * 0.3; halo.position.x = core.position.x; } };
  }
  const tall = kind === 'gentleman';
  const coat = toon(tall ? 0x2b2b33 : 0xd65a3a);
  const torso = mesh(C(tall ? 0.3 : 0.36, tall ? 1.1 : 0.55), coat, [0, tall ? 1.1 : 0.8, 0], 0.05);
  const head = mesh(S(0.3), toon(tall ? 0xf0cfb8 : 0xe8c0a0), [0, tall ? 2.05 : 1.45, 0], 0.05);
  root.add(torso, head);
  if (tall) {
    const cravat = mesh(new THREE.ConeGeometry(0.1, 0.3, 4), glow(0xe8b75a), [0, 1.62, 0.25]);
    cravat.rotation.x = Math.PI;
    const hair = mesh(S(0.31, 12, 8), toon(0x3b2a20), [0, 2.13, -0.04], 0.05);
    hair.scale.set(1, 0.75, 1);
    const scar = mesh(new THREE.BoxGeometry(0.4, 0.02, 0.02), glow(0xe8b75a), [0, 2.17, 0.27]);
    root.add(cravat, hair, scar);
  } else {
    const bandana = mesh(new THREE.TorusGeometry(0.28, 0.05, 6, 16), toon(0xffffff), [0, 1.6, 0]);
    bandana.rotation.x = Math.PI / 2;
    root.add(bandana);
  }
  return { root, animate(t) { root.children[1].position.y = (tall ? 1.1 : 0.8) + Math.sin(t * 1.5) * 0.02; } };
}
