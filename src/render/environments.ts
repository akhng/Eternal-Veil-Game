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

// ===================================================================== Kasumi-9
const SIGNS = ['KASUMI-9', 'ECHO', 'ラーメン', 'MEMORY 24H', '夢屋', 'NEURAL BAR', 'カスミ', 'AETHER', '記憶', 'LANTERN'];
const NEON = ['#ff3d9a', '#3df2ff', '#ffe14a', '#9b6bff', '#ff6a3d', '#5fe08a'];

function windowTexture(seed: number): THREE.CanvasTexture {
  return canvasTexture(64, 128, (g) => {
    g.fillStyle = '#0a0818';
    g.fillRect(0, 0, 64, 128);
    for (let y = 4; y < 128; y += 8) {
      for (let x = 4; x < 64; x += 8) {
        const r = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453;
        const v = r - Math.floor(r);
        if (v > 0.55) {
          g.fillStyle = v > 0.92 ? '#ffd9a0' : v > 0.8 ? '#7fe6ff' : v > 0.7 ? '#ff9ad5' : '#3a3560';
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

export function buildKasumi(q: QualityProfile): Environment {
  const group = new THREE.Group();
  // Wet asphalt street with lane markings and puddle reflections faked by emissive streaks.
  const streetTex = canvasTexture(512, 128, (g) => {
    g.fillStyle = '#0d0b1c';
    g.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,61,154' : '61,242,255'},${Math.random() * 0.12})`;
      g.fillRect(Math.random() * 512, Math.random() * 128, Math.random() * 40, 1 + Math.random() * 2);
    }
    g.fillStyle = 'rgba(255,225,74,0.5)';
    for (let x = 0; x < 512; x += 48) g.fillRect(x, 62, 26, 3);
  });
  const ground = mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshStandardMaterial({ map: streetTex, roughness: 0.35, metalness: 0.5, emissive: 0xffffff, emissiveMap: streetTex, emissiveIntensity: 0.6 }));
  ground.rotation.x = -Math.PI / 2;
  ground.userData.ground = true;
  group.add(ground);
  const sidewalk = mesh(new THREE.BoxGeometry(40, 0.25, 4), toon(0x221d38), [0, 0.12, -7]);
  group.add(sidewalk);

  // Building rows behind the street (and a lower row in front for depth, kept short so it never hides the player).
  const winMats = [0, 1, 2, 3].map((i) => new THREE.MeshBasicMaterial({ map: windowTexture(i * 7.1), toneMapped: false }));
  const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
  const count = q.buildings;
  for (let i = 0; i < count; i++) {
    const w = rand(2.5, 4.5), h = rand(8, 22), d = rand(3, 5);
    const x = -22 + (i / count) * 44 + rand(-0.5, 0.5);
    const b = new THREE.Mesh(buildingGeo, winMats[i % winMats.length]);
    b.scale.set(w, h, d);
    b.position.set(x, h / 2, -9.5 - rand(0, 3));
    group.add(b);
    if (Math.random() < 0.7) {
      const color = NEON[i % NEON.length];
      const sign = mesh(new THREE.PlaneGeometry(2.4, 0.9), new THREE.MeshBasicMaterial({ map: signTexture(SIGNS[i % SIGNS.length], color), transparent: true, toneMapped: false }));
      sign.position.set(x, rand(3, Math.min(h - 1, 9)), b.position.z + d / 2 + 0.05);
      group.add(sign);
    }
    // Vertical neon strip on building edges.
    if (i % 2 === 0) {
      const strip = mesh(new THREE.BoxGeometry(0.08, h * 0.8, 0.08), glow(NEON[(i + 2) % NEON.length]), [x + w / 2, h * 0.4, b.position.z + d / 2]);
      group.add(strip);
    }
  }
  // Distant megatowers.
  for (let i = 0; i < 6; i++) {
    const t = mesh(new THREE.BoxGeometry(rand(4, 7), rand(35, 60), 4), winMats[i % 4], [rand(-30, 30), 20, -30 - rand(0, 10)]);
    group.add(t);
  }
  // A giant hologram billboard: "THE CITY THAT NEVER REMEMBERS".
  const holoTex = canvasTexture(512, 256, (g) => {
    const grd = g.createLinearGradient(0, 0, 512, 256);
    grd.addColorStop(0, 'rgba(61,242,255,0.55)');
    grd.addColorStop(1, 'rgba(255,61,154,0.55)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = 'rgba(255,255,255,0.08)';
    for (let y = 0; y < 256; y += 4) g.fillRect(0, y, 512, 1);
    g.fillStyle = '#fff';
    g.font = 'bold 54px sans-serif';
    g.textAlign = 'center';
    g.fillText('ECHO', 256, 100);
    g.font = '24px sans-serif';
    g.fillText('THE CITY THAT NEVER REMEMBERS', 256, 150);
    g.fillText('AETHER DYNAMICS', 256, 200);
  });
  const holo = mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: holoTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), [4, 13, -12]);
  group.add(holo);

  // Strings of red paper lanterns hung along the storefronts — Lantern Row.
  const lanternGeo = new THREE.SphereGeometry(0.22, 10, 8);
  const lanternMat = glow(0xff4a3a);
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
  group.add(lanterns);
  // Vending machines and street props give the street scale.
  for (const x of [-9, 0.5, 8.5]) {
    const vm = mesh(new THREE.BoxGeometry(1, 1.9, 0.8), toon(0x2a3a8a), [x, 0.95, -5.9], 0.03);
    vm.add(mesh(new THREE.PlaneGeometry(0.8, 1.3), glow(0x9ff3ff), [0, 0.15, 0.41]));
    group.add(vm);
  }

  // Rain.
  const rainCount = q.rain;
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
  group.add(new THREE.HemisphereLight(0x9a8cff, 0x201030, 1.0));
  const pink = new THREE.PointLight(0xff3d9a, 26, 16, 1.6); pink.position.set(-6, 5, -4);
  const cyan = new THREE.PointLight(0x3df2ff, 26, 16, 1.6); cyan.position.set(6, 5, -4);
  const key = new THREE.DirectionalLight(0xfff0f8, 1.6); key.position.set(-6, 8, 12);
  group.add(pink, cyan, key);

  return {
    group, fog: new THREE.Fog(0x1a0f33, 14, 46), background: new THREE.Color(0x120a26),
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
