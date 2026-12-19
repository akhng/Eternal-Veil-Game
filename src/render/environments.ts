import * as THREE from 'three';
import { toon, glow, additive, mesh, canvasTexture } from './toon';
import type { QualityProfile } from './quality';

export interface Environment {
  group: THREE.Group;
  fog: THREE.Fog;
  background: THREE.Color;
  update(t: number, dt: number): void;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

// ===================================================================== Kasumi, an ordinary seaside town
const SIGNS = ['NOODLES', 'CAFÉ', 'LAUNDRY', 'BAKERY', 'ラーメン', 'BOOKS', 'FLOWERS', 'PHARMACY', 'KARAOKE', 'LANTERN ST.'];
const NEON = ['#ffb36a', '#ff8a8a', '#ffe08a', '#9fe0c0', '#a8c8ff', '#ffc8e0'];

function windowTexture(seed: number): THREE.CanvasTexture {
  return canvasTexture(64, 128, (g) => {
    g.fillStyle = '#2a2236';
    g.fillRect(0, 0, 64, 128);
    for (let y = 4; y < 128; y += 8) {
      for (let x = 4; x < 64; x += 8) {
        const r = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453;
        const v = r - Math.floor(r);
        if (v > 0.55) {
          g.fillStyle = v > 0.85 ? '#ffd9a0' : v > 0.72 ? '#ffc070' : v > 0.66 ? '#fff0c8' : '#4a4058';
          g.fillRect(x, y, 5, 5);
        }
      }
    }
  });
}

function signTexture(text: string, color: string): THREE.CanvasTexture {
  return canvasTexture(256, 96, (g) => {
    g.fillStyle = 'rgba(8,4,20,0.85)';
    g.fillRect(0, 0, 256, 96);
    g.strokeStyle = color;
    g.lineWidth = 4;
    g.shadowColor = color;
    g.shadowBlur = 16;
    g.strokeRect(6, 6, 244, 84);
    g.font = 'bold 44px "Segoe UI", "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffffff';
    g.fillText(text, 128, 50);
    g.fillStyle = color;
    g.globalAlpha = 0.6;
    g.fillText(text, 128, 50);
  });
}

export interface DistrictTheme {
  signs: string[]; neon: string[]; holo: [string, string, string]; lanterns: number | null;
  fog: number; bg: number; hemi: number; rain: number; street: string;
}

export const DISTRICTS: Record<string, DistrictTheme> = {
  lantern_row: { signs: SIGNS, neon: NEON, holo: ['ECHO', 'Never forget a thing again!', 'Free on every phone'], lanterns: 0xff4a3a, fog: 0x2e2140, bg: 0x241a36, hemi: 0xffc8a0, rain: 0.4, street: '#2a2430' },
  synapse_exchange: { signs: ['MARKET', 'FRUIT & VEG', 'PAWNSHOP', 'FISH', 'BUS STATION', '市場', 'TOYS', 'TEA'], neon: ['#ffe08a', '#9fe0c0', '#ff8a8a', '#a8c8ff'], holo: ['MARKET SQUARE', 'Fresh every morning', 'Next bus: Downtown 5 min'], lanterns: 0xffc070, fog: 0x2a2a3a, bg: 0x1e2232, hemi: 0xffe0b0, rain: 0.2, street: '#2a2a32' },
  aether_spire: { signs: ['ECHO', 'OFFICES', 'TV STUDIO', 'STAFF ONLY', 'LOBBY', 'COFFEE', 'BANK'], neon: ['#ffffff', '#a8c8ff', '#c9b8ff'], holo: ['ECHO', 'We remember, so you don\'t have to', 'The ECHO Company'], lanterns: null, fog: 0x262840, bg: 0x1a1c30, hemi: 0xd8d8ff, rain: 0.1, street: '#24242e' },
  the_lantern: { signs: ['THE LANTERN', 'NOW SHOWING', 'POPCORN', 'TICKETS', 'EXIT', 'HOME'], neon: ['#ffb36a', '#ff8a8a', '#ffe08a'], holo: ['THE LANTERN', 'EVERYONE IS WELCOME', 'MOCHI\'S PLAY AREA →'], lanterns: 0xffb36a, fog: 0x2a1420, bg: 0x1a0a14, hemi: 0xffb38a, rain: 0, street: '#1c1018' },
};

export function buildKasumi(q: QualityProfile, theme: DistrictTheme = DISTRICTS.lantern_row): Environment {
  const SIGNS_ = theme.signs, NEON_ = theme.neon;
  const group = new THREE.Group();
  // Wet asphalt street with lane markings and puddle reflections faked by emissive streaks.
  const streetTex = canvasTexture(512, 128, (g) => {
    g.fillStyle = theme.street;
    g.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,190,110' : '255,230,170'},${Math.random() * 0.08})`;
      g.fillRect(Math.random() * 512, Math.random() * 128, Math.random() * 40, 1 + Math.random() * 2);
    }
    g.fillStyle = 'rgba(255,225,74,0.5)';
    for (let x = 0; x < 512; x += 48) g.fillRect(x, 62, 26, 3);
  });
  const ground = mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshStandardMaterial({ map: streetTex, roughness: 0.6, metalness: 0.2, emissive: 0xffffff, emissiveMap: streetTex, emissiveIntensity: 0.45 }));
  ground.rotation.x = -Math.PI / 2;
  ground.userData.ground = true;
  group.add(ground);
  const sidewalk = mesh(new THREE.BoxGeometry(40, 0.25, 4), toon(0x4a4250), [0, 0.12, -7]);
  group.add(sidewalk);

  // Building rows behind the street (and a lower row in front for depth, kept short so it never hides the player).
  const winMats = [0, 1, 2, 3].map((i) => new THREE.MeshBasicMaterial({ map: windowTexture(i * 7.1), toneMapped: false }));
  const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
  const count = q.buildings;
  for (let i = 0; i < count; i++) {
    const downtown = theme === DISTRICTS.aether_spire;
    const w = rand(2.5, 4.5), h = downtown ? rand(10, 22) : rand(4.5, 10), d = rand(3, 5);
    const x = -22 + (i / count) * 44 + rand(-0.5, 0.5);
    const b = new THREE.Mesh(buildingGeo, winMats[i % winMats.length]);
    b.scale.set(w, h, d);
    b.position.set(x, h / 2, -9.5 - rand(0, 3));
    group.add(b);
    if (Math.random() < 0.7) {
      const color = NEON_[i % NEON_.length];
      const sign = mesh(new THREE.PlaneGeometry(2.4, 0.9), new THREE.MeshBasicMaterial({ map: signTexture(SIGNS_[i % SIGNS_.length], color), transparent: true, toneMapped: false }));
      sign.position.set(x, rand(3, Math.min(h - 1, 9)), b.position.z + d / 2 + 0.05);
      group.add(sign);
    }
    // Vertical neon strip on building edges.
    if (i % 2 === 0) {
      const strip = mesh(new THREE.BoxGeometry(0.08, h * 0.8, 0.08), glow(NEON_[(i + 2) % NEON_.length]), [x + w / 2, h * 0.4, b.position.z + d / 2]);
      group.add(strip);
    }
  }
  // Distant hills (town) or office towers (Downtown).
  for (let i = 0; i < 6; i++) {
    if (theme !== DISTRICTS.aether_spire) { group.add(mesh(new THREE.SphereGeometry(rand(10, 16), 12, 8), toon(0x3a3a52), [rand(-34, 34), -4, -36 - rand(0, 8)])); continue; }
    const t = mesh(new THREE.BoxGeometry(rand(4, 7), rand(35, 60), 4), winMats[i % 4], [rand(-30, 30), 20, -30 - rand(0, 10)]);
    group.add(t);
  }
  // A big ECHO billboard: the app everybody has.
  const holoTex = canvasTexture(512, 256, (g) => {
    const grd = g.createLinearGradient(0, 0, 512, 256);
    grd.addColorStop(0, 'rgba(120,200,255,0.5)');
    grd.addColorStop(1, 'rgba(200,160,255,0.5)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 256);
        g.fillStyle = '#fff';
    g.font = 'bold 54px sans-serif';
    g.textAlign = 'center';
    g.fillText(theme.holo[0], 256, 100);
    g.font = '24px sans-serif';
    g.fillText(theme.holo[1], 256, 150);
    g.fillText(theme.holo[2], 256, 200);
  });
  const holo = mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: holoTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), [4, 13, -12]);
  group.add(holo);

  // Strings of red paper lanterns hung along the storefronts — Lantern Row.
  const lanternGeo = new THREE.SphereGeometry(0.22, 10, 8);
  const lanternMat = glow(theme.lanterns ?? 0x3df2ff);
  const perRow = 30;
  const lanterns = new THREE.InstancedMesh(lanternGeo, lanternMat, perRow * 2);
  const m4 = new THREE.Matrix4();
  let li = 0;
  for (const [z, y0] of [[-5.6, 4.2], [-7.6, 5.6]] as const) {
    for (let k = 0; k < perRow; k++) {
      const x = -21 + k * 1.45;
      const y = y0 - Math.abs(Math.sin((k / 5) * Math.PI)) * 0.45;
      m4.makeScale(1, 1.25, 1).setPosition(x, y, z);
      lanterns.setMatrixAt(li++, m4);
    }
  }
  if (theme.lanterns !== null) group.add(lanterns);
  // Vending machines and street props give the street scale.
  for (const x of [-9, 0.5, 8.5]) {
    const vm = mesh(new THREE.BoxGeometry(1, 1.9, 0.8), toon(0x2a3a8a), [x, 0.95, -5.9], 0.03);
    vm.add(mesh(new THREE.PlaneGeometry(0.8, 1.3), glow(0x9ff3ff), [0, 0.15, 0.41]));
    group.add(vm);
  }

  // Rain.
  const rainCount = Math.round(q.rain * theme.rain);
  const rainGeo = new THREE.BufferGeometry();
  const rainPos = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const x = rand(-20, 20), y = rand(0, 18), z = rand(-10, 8);
    rainPos.set([x, y, z, x + 0.05, y - 0.5, z], i * 6);
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0x9fb8ff, transparent: true, opacity: 0.35 }));
  rain.frustumCulled = false;
  group.add(rain);

  // Lighting: a small, fixed light budget for mobile.
  group.add(new THREE.HemisphereLight(theme.hemi, 0x201030, 1.0));
  const pink = new THREE.PointLight(0xff3d9a, 26, 16, 1.6); pink.position.set(-6, 5, -4);
  const cyan = new THREE.PointLight(0x3df2ff, 26, 16, 1.6); cyan.position.set(6, 5, -4);
  const key = new THREE.DirectionalLight(0xfff0f8, 1.6); key.position.set(-6, 8, 12);
  group.add(pink, cyan, key);

  return {
    group, fog: new THREE.Fog(theme.fog, 14, 46), background: new THREE.Color(theme.bg),
    update(t, dt) {
      const p = rainGeo.attributes.position as THREE.BufferAttribute;
      const arr = p.array as Float32Array;
      for (let i = 0; i < rainCount; i++) {
        const o = i * 6;
        arr[o + 1] -= dt * 22; arr[o + 4] -= dt * 22;
        if (arr[o + 4] < 0) { arr[o + 1] += 18; arr[o + 4] += 18; }
      }
      p.needsUpdate = true;
      (holo.material as THREE.MeshBasicMaterial).opacity = 0.75 + Math.sin(t * 3) * 0.1 + (Math.random() < 0.02 ? -0.5 : 0);
      pink.intensity = 26 + Math.sin(t * 2) * 5;
    },
  };
}

// ===================================================================== The Veil — Kingdom of Ash
export function buildVeil(q: QualityProfile): Environment {
  const group = new THREE.Group();
  const groundTex = canvasTexture(512, 256, (g) => {
    g.fillStyle = '#1c1416';
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(90,70,70,${Math.random() * 0.25})`;
      g.beginPath();
      g.arc(Math.random() * 512, Math.random() * 256, Math.random() * 6, 0, Math.PI * 2);
      g.fill();
    }
    // Glowing fissures.
    g.strokeStyle = '#ff6a1f';
    g.shadowColor = '#ff8a3d';
    g.shadowBlur = 8;
    for (let i = 0; i < 14; i++) {
      g.lineWidth = 1 + Math.random() * 2;
      g.beginPath();
      let x = Math.random() * 512, y = Math.random() * 256;
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += rand(-40, 40); y += rand(-20, 20); g.lineTo(x, y); }
      g.stroke();
    }
  });
  const ground = mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshStandardMaterial({ map: groundTex, emissive: 0xffffff, emissiveMap: groundTex, emissiveIntensity: 0.5, roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2;
  ground.userData.ground = true;
  group.add(ground);

  // Sky dome with a burning gradient and a vast hollow crown in the sky.
  const skyTex = canvasTexture(16, 256, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, '#12060f');
    grd.addColorStop(0.45, '#4a1420');
    grd.addColorStop(0.75, '#c4471e');
    grd.addColorStop(1, '#ffb070');
    g.fillStyle = grd;
    g.fillRect(0, 0, 16, 256);
  });
  const sky = mesh(new THREE.SphereGeometry(80, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false }));
  group.add(sky);
  const skyCrown = mesh(new THREE.TorusGeometry(9, 0.35, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffb347, fog: false, toneMapped: false }), [10, 22, -45]);
  skyCrown.rotation.x = 1.2;
  group.add(skyCrown);

  // Obsidian monoliths, broken pillars and a ruined castle silhouette.
  const obs = toon(0x1a1418);
  for (let i = 0; i < q.props; i++) {
    const x = rand(-20, 20), z = rand(-16, -8);
    const h = rand(2, 7);
    const m = mesh(new THREE.ConeGeometry(rand(0.4, 1), h, 5), obs, [x, h / 2, z], 0.04);
    m.rotation.z = rand(-0.2, 0.2);
    group.add(m);
  }
  const pillarMat = toon(0x5a4a48);
  for (const [x, z, h] of [[-8, -5.5, 3.2], [-3, -6, 2.1], [4, -5.8, 3.8], [12, -4.5, 2.6], [-12, 5.5, 2]] as const) {
    const p = mesh(new THREE.CylinderGeometry(0.45, 0.5, h, 10), pillarMat, [x, h / 2, z], 0.04);
    group.add(p);
  }
  // Cold-glass pillars near the throne (a visual clue: the King keeps away from them).
  for (const [x, z] of [[6.5, -3.4], [13.5, -3.4], [4, -4.6]] as const) {
    const g = mesh(new THREE.CylinderGeometry(0.35, 0.35, 3.4, 6), new THREE.MeshStandardMaterial({ color: 0x9fe6ff, emissive: 0x2a8ab0, transparent: true, opacity: 0.7, roughness: 0.1 }), [x, 1.7, z]);
    group.add(g);
  }
  const castle = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const h = rand(6, 16);
    castle.add(mesh(new THREE.BoxGeometry(rand(2, 4), h, 3), toon(0x140e10), [-12 + i * 4.5, h / 2, -26]));
    castle.add(mesh(new THREE.ConeGeometry(1.4, 3, 4), toon(0x140e10), [-12 + i * 4.5, h + 1.5, -26]));
  }
  group.add(castle);
  // Throne of Cinders.
  const throne = new THREE.Group();
  throne.position.set(10.5, 0, 0);
  throne.add(mesh(new THREE.BoxGeometry(2.4, 0.6, 2.4), toon(0x2a1c1c), [0, 0.3, 0], 0.03));
  throne.add(mesh(new THREE.BoxGeometry(1.8, 3.6, 0.4), toon(0x2a1c1c), [0, 2, -1], 0.03));
  throne.add(mesh(new THREE.BoxGeometry(0.4, 1.2, 1.8), toon(0x3a2626), [-0.9, 1.1, 0]));
  throne.add(mesh(new THREE.BoxGeometry(0.4, 1.2, 1.8), toon(0x3a2626), [0.9, 1.1, 0]));
  throne.add(mesh(new THREE.OctahedronGeometry(0.4), glow(0xff8a3d), [0, 4.2, -1]));
  group.add(throne);

  // Drifting embers and falling ash.
  const n = q.embers;
  const pos = new Float32Array(n * 3);
  const vel = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos.set([rand(-20, 20), rand(0, 12), rand(-12, 8)], i * 3); vel[i] = rand(0.3, 1.2); }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const emberTex = canvasTexture(32, 32, (g) => {
    const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grd.addColorStop(0, 'rgba(255,220,150,1)');
    grd.addColorStop(0.4, 'rgba(255,120,40,0.8)');
    grd.addColorStop(1, 'rgba(255,60,0,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 32, 32);
  });
  const embers = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.25, map: emberTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  embers.frustumCulled = false;
  group.add(embers);

  group.add(new THREE.HemisphereLight(0xff9a6a, 0x200810, 1.2));
  const fire = new THREE.PointLight(0xff6a1f, 40, 22, 1.5); fire.position.set(9, 4, 1);
  const key = new THREE.DirectionalLight(0xffe2c8, 1.5); key.position.set(-6, 8, 12);
  const rim = new THREE.PointLight(0x9fe6ff, 12, 12, 1.6); rim.position.set(6.5, 3, 0);
  group.add(fire, key, rim);
  const ringGlow = mesh(new THREE.RingGeometry(1.6, 2.2, 40), additive(0xff6a1f, 0.25).clone(), [10.5, 0.03, 0]);
  ringGlow.rotation.x = -Math.PI / 2;
  group.add(ringGlow);

  return {
    group, fog: new THREE.Fog(0x3a1418, 16, 60), background: new THREE.Color(0x2a0c12),
    update(t, dt) {
      const p = pg.attributes.position as THREE.BufferAttribute;
      const arr = p.array as Float32Array;
      for (let i = 0; i < n; i++) {
        arr[i * 3 + 1] += vel[i] * dt;
        arr[i * 3] += Math.sin(t + i) * dt * 0.3;
        if (arr[i * 3 + 1] > 12) arr[i * 3 + 1] = 0;
      }
      p.needsUpdate = true;
      skyCrown.rotation.z = t * 0.03;
      fire.intensity = 36 + Math.sin(t * 7) * 4 + Math.random() * 3;
      (ringGlow.material as THREE.MeshBasicMaterial).opacity = 0.2 + Math.sin(t * 2) * 0.08;
    },
  };
}

// ===================================================================== The Veil — other realms
export interface RealmTheme {
  sky: [string, string, string, string];
  ground: string; vein: string; fog: number; bg: number;
  props: 'trees' | 'crystals' | 'ruins' | 'coral' | 'spires' | 'ice' | 'void';
  propColor: number; accent: number;
  particles: { color: string; dir: 1 | -1; speed: number };
  hemi: [number, number]; key: number;
  landmark: 'tree' | 'tower' | 'arch' | 'moon' | 'clock' | 'rift';
}

export const REALMS: Record<string, RealmTheme> = {
  living_forest: { sky: ['#06140c', '#123a22', '#3a7a3a', '#c8ff9a'], ground: '#14261a', vein: '#7dff9a', fog: 0x10301c, bg: 0x0a1a10, props: 'trees', propColor: 0x1e3a24, accent: 0xb8ff6a, particles: { color: '180,255,140', dir: 1, speed: 0.4 }, hemi: [0x9aff9a, 0x0a1a0a], key: 0xe8ffd8, landmark: 'tree' },
  shattered_city: { sky: ['#05050c', '#1a1430', '#3a2a6a', '#9b6bff'], ground: '#14121e', vein: '#9b6bff', fog: 0x1a1430, bg: 0x0c0a18, props: 'ruins', propColor: 0x2a2838, accent: 0xc9a7ff, particles: { color: '200,170,255', dir: 1, speed: 0.6 }, hemi: [0xb09aff, 0x0a0818], key: 0xe8e0ff, landmark: 'tower' },
  drowned_kingdom: { sky: ['#020a14', '#06283a', '#0a4a5a', '#6ff0ff'], ground: '#0a1e28', vein: '#6ff0ff', fog: 0x06283a, bg: 0x041820, props: 'coral', propColor: 0x1a4a5a, accent: 0xff3f6c, particles: { color: '140,240,255', dir: 1, speed: 0.3 }, hemi: [0x6fd0ff, 0x020a14], key: 0xd8f8ff, landmark: 'arch' },
  astral_dominion: { sky: ['#000008', '#0a0a30', '#2a1a5a', '#fff3c2'], ground: '#12102a', vein: '#fff3c2', fog: 0x0a0a30, bg: 0x04041a, props: 'spires', propColor: 0x2a2450, accent: 0xfff0b0, particles: { color: '255,245,200', dir: -1, speed: 0.2 }, hemi: [0xfff0c0, 0x08081a], key: 0xffffff, landmark: 'moon' },
  frozen_expanse: { sky: ['#0a1420', '#2a4a6a', '#8ac8e8', '#ffffff'], ground: '#bcd8e8', vein: '#ffffff', fog: 0x8ab8d8, bg: 0x4a7898, props: 'ice', propColor: 0x9fd8ff, accent: 0xc9a7ff, particles: { color: '255,255,255', dir: -1, speed: 1.2 }, hemi: [0xdff6ff, 0x2a4a6a], key: 0xffffff, landmark: 'clock' },
  forgotten_realm: { sky: ['#000000', '#08080c', '#14141c', '#3df2ff'], ground: '#0a0a10', vein: '#3df2ff', fog: 0x08080c, bg: 0x020204, props: 'void', propColor: 0x14141c, accent: 0x3df2ff, particles: { color: '61,242,255', dir: 1, speed: 0.25 }, hemi: [0x6a7aa0, 0x000000], key: 0xc8d8ff, landmark: 'rift' },
};

export function buildRealm(q: QualityProfile, th: RealmTheme): Environment {
  const group = new THREE.Group();
  const groundTex = canvasTexture(512, 256, (g) => {
    g.fillStyle = th.ground;
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 300; i++) {
      g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
      g.beginPath(); g.arc(Math.random() * 512, Math.random() * 256, Math.random() * 6, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = th.vein; g.shadowColor = th.vein; g.shadowBlur = 8;
    for (let i = 0; i < 12; i++) {
      g.lineWidth = 1 + Math.random() * 2; g.beginPath();
      let x = Math.random() * 512, y = Math.random() * 256; g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += rand(-40, 40); y += rand(-20, 20); g.lineTo(x, y); }
      g.stroke();
    }
  });
  const ground = mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshStandardMaterial({ map: groundTex, emissive: 0xffffff, emissiveMap: groundTex, emissiveIntensity: 0.45, roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2;
  ground.userData.ground = true;
  group.add(ground);
  const skyTex = canvasTexture(16, 256, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 256);
    th.sky.forEach((c, i) => grd.addColorStop([0, 0.45, 0.75, 1][i], c));
    g.fillStyle = grd; g.fillRect(0, 0, 16, 256);
  });
  group.add(mesh(new THREE.SphereGeometry(80, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false })));

  const P = toon(th.propColor), A = glow(th.accent);
  const props = new THREE.Group();
  for (let i = 0; i < q.props + 6; i++) {
    const x = rand(-20, 20), z = i % 3 === 0 ? rand(5.5, 8) : rand(-16, -6);
    const hgt = rand(2, 7);
    let m: THREE.Object3D;
    switch (th.props) {
      case 'trees': { const g2 = new THREE.Group(); g2.add(mesh(new THREE.CylinderGeometry(0.2, 0.4, hgt, 6), toon(0x3a2a1a), [0, hgt / 2, 0], 0.04), mesh(new THREE.IcosahedronGeometry(hgt * 0.35, 0), P, [0, hgt, 0], 0.03)); if (i % 4 === 0) g2.add(mesh(new THREE.SphereGeometry(0.12, 8, 6), A, [0.4, hgt * 0.7, 0.4])); m = g2; break; }
      case 'crystals': case 'ice': m = mesh(new THREE.OctahedronGeometry(hgt * 0.3), th.props === 'ice' ? new THREE.MeshStandardMaterial({ color: th.propColor, transparent: true, opacity: 0.8, roughness: 0.1, emissive: 0x2a5a7a }) : P, [x, hgt * 0.3, z], 0.03); m.scale.y = 2.2; break;
      case 'ruins': m = mesh(new THREE.BoxGeometry(rand(1, 2.5), hgt, rand(1, 2)), P, [0, hgt / 2, 0], 0.03); m.rotation.z = rand(-0.25, 0.25); break;
      case 'coral': { const g2 = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = mesh(new THREE.CylinderGeometry(0.06, 0.18, hgt * 0.5, 5), k % 2 ? P : toon(0xff6a8a), [rand(-0.4, 0.4), hgt * 0.25, rand(-0.4, 0.4)], 0.05); b.rotation.z = rand(-0.6, 0.6); g2.add(b); } m = g2; break; }
      case 'spires': m = mesh(new THREE.ConeGeometry(rand(0.3, 0.8), hgt * 1.5, 5), P, [0, hgt * 0.75, 0], 0.03); if (i % 3 === 0) (m as THREE.Mesh).add(mesh(new THREE.OctahedronGeometry(0.2), A, [0, hgt * 0.8, 0])); break;
      case 'void': m = mesh(new THREE.BoxGeometry(rand(0.5, 2), rand(0.5, 2), rand(0.5, 2)), P, [0, rand(2, 8), 0], 0.03); m.rotation.set(rand(0, 3), rand(0, 3), 0); m.userData.float = rand(0.3, 1); break;
    }
    if (m.position.x === 0 && m.position.z === 0) m.position.set(x, m.position.y, z);
    else m.position.x = x, m.position.z = z;
    props.add(m);
  }
  group.add(props);

  // Landmark at the far end of the realm (where its boss waits).
  const lm = new THREE.Group();
  lm.position.set(11, 0, -2);
  switch (th.landmark) {
    case 'tree': lm.add(mesh(new THREE.CylinderGeometry(0.8, 1.6, 9, 8), toon(0x3a2a1a), [0, 4.5, -3], 0.03), mesh(new THREE.IcosahedronGeometry(4, 1), P, [0, 10, -3], 0.02)); break;
    case 'tower': for (let i = 0; i < 5; i++) { const b = mesh(new THREE.BoxGeometry(2 - i * 0.3, 2.2, 2 - i * 0.3), P, [rand(-0.6, 0.6), 1.1 + i * 2.6, -4], 0.03); b.rotation.y = rand(-0.5, 0.5); lm.add(b); } break;
    case 'arch': { const a = mesh(new THREE.TorusGeometry(3.5, 0.4, 8, 24, Math.PI), P, [0, 0, -4], 0.03); lm.add(a); break; }
    case 'moon': lm.add(mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: th.accent, fog: false, toneMapped: false }), [0, 18, -40])); break;
    case 'clock': { const c = mesh(new THREE.TorusGeometry(3, 0.25, 8, 40), A, [0, 6, -6]); lm.add(c, mesh(new THREE.BoxGeometry(0.15, 2.6, 0.1), A, [0, 7, -6]), mesh(new THREE.BoxGeometry(1.8, 0.15, 0.1), A, [0.8, 6, -6])); break; }
    case 'rift': lm.add(mesh(new THREE.PlaneGeometry(2, 9), additive(th.accent, 0.5), [0, 4.5, -4])); break;
  }
  group.add(lm);

  const n = q.embers;
  const pos = new Float32Array(n * 3);
  const vel = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos.set([rand(-20, 20), rand(0, 12), rand(-12, 8)], i * 3); vel[i] = rand(0.3, 1.2) * th.particles.speed; }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pTex = canvasTexture(32, 32, (g) => {
    const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grd.addColorStop(0, `rgba(${th.particles.color},1)`); grd.addColorStop(1, `rgba(${th.particles.color},0)`);
    g.fillStyle = grd; g.fillRect(0, 0, 32, 32);
  });
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.22, map: pTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  pts.frustumCulled = false;
  group.add(pts);
  group.add(new THREE.HemisphereLight(th.hemi[0], th.hemi[1], 1.2));
  const key = new THREE.DirectionalLight(th.key, 1.5); key.position.set(-6, 8, 12);
  const accentLight = new THREE.PointLight(th.accent, 30, 22, 1.5); accentLight.position.set(9, 4, 1);
  group.add(key, accentLight);
  return {
    group, fog: new THREE.Fog(th.fog, 16, 60), background: new THREE.Color(th.bg),
    update(t, dt) {
      const p = pg.attributes.position as THREE.BufferAttribute;
      const arr = p.array as Float32Array;
      for (let i = 0; i < n; i++) {
        arr[i * 3 + 1] += vel[i] * dt * th.particles.dir;
        arr[i * 3] += Math.sin(t + i) * dt * 0.3;
        if (arr[i * 3 + 1] > 12) arr[i * 3 + 1] = 0;
        if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 12;
      }
      p.needsUpdate = true;
      for (const c of props.children) if (c.userData.float) { c.rotation.y += dt * 0.2; c.position.y += Math.sin(t * c.userData.float) * 0.003; }
      accentLight.intensity = 26 + Math.sin(t * 2) * 4;
      lm.rotation.y = th.landmark === 'clock' ? 0 : lm.rotation.y;
    },
  };
}

/** Builds any environment by theme key. */
export function buildTheme(q: QualityProfile, key: string): Environment {
  if (key === 'ash') return buildVeil(q);
  if (DISTRICTS[key]) return buildKasumi(q, DISTRICTS[key]);
  if (REALMS[key]) return buildRealm(q, REALMS[key]);
  return buildKasumi(q);
}

export function hasTheme(key: string): boolean { return key === 'ash' || !!DISTRICTS[key] || !!REALMS[key]; }
