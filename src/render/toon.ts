import * as THREE from 'three';

// Stylised anime look: toon (cel) shading with a 3-step ramp plus inverted-hull outlines.
// Materials are cached so the whole game shares a small number of programs/textures.

let ramp: THREE.DataTexture | null = null;
function gradientMap(): THREE.DataTexture {
  if (ramp) return ramp;
  const data = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]);
  ramp = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  ramp.userData.shared = true;
  return ramp;
}

const cache = new Map<string, THREE.Material>();

export function toon(color: number | string, emissive = 0x000000, emissiveIntensity = 1): THREE.MeshToonMaterial {
  const key = `t:${color}:${emissive}:${emissiveIntensity}`;
  let m = cache.get(key) as THREE.MeshToonMaterial | undefined;
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: gradientMap(), emissive, emissiveIntensity });
    m.userData.shared = true;
    cache.set(key, m);
  }
  return m;
}

export function glow(color: number | string, opacity = 1): THREE.MeshBasicMaterial {
  const key = `g:${color}:${opacity}`;
  let m = cache.get(key) as THREE.MeshBasicMaterial | undefined;
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false });
    m.userData.shared = true;
    cache.set(key, m);
  }
  return m;
}

export function additive(color: number | string, opacity = 0.6): THREE.MeshBasicMaterial {
  const key = `a:${color}:${opacity}`;
  let m = cache.get(key) as THREE.MeshBasicMaterial | undefined;
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    m.userData.shared = true;
    cache.set(key, m);
  }
  return m;
}

const outlineMat = new THREE.MeshBasicMaterial({ color: 0x0b0716, side: THREE.BackSide });
outlineMat.userData.shared = true;

/** Adds an inverted-hull outline to a mesh (anime ink line). */
export function outline<T extends THREE.Mesh>(mesh: T, thickness = 0.06): T {
  const o = new THREE.Mesh(mesh.geometry, outlineMat);
  o.scale.setScalar(1 + thickness);
  o.userData.isOutline = true;
  mesh.add(o);
  return mesh;
}

export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, pos?: [number, number, number], ink = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (ink > 0) outline(m, ink);
  return m;
}

/** Soft circular blob shadow (cheaper than real shadow maps on mobile). */
let blobTex: THREE.CanvasTexture | null = null;
export function blobShadow(size = 1.2): THREE.Mesh {
  if (!blobTex) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(0,0,0,0.55)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    blobTex = new THREE.CanvasTexture(c);
    blobTex.userData.shared = true;
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.02;
  return m;
}

/** Canvas texture helper used for neon signs, windows and ground details. */
export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  return t;
}

/** Frees GPU resources owned by an object tree. Cached (shared) materials and textures are kept;
 *  outline meshes share their parent's geometry, so they are skipped. */
export function disposeObject(o: THREE.Object3D): void {
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.userData.isOutline) return;
    m.geometry?.dispose();
    const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
    for (const mat of mats) {
      if (mat.userData.shared) continue;
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture && !v.userData.shared) v.dispose();
      mat.dispose();
    }
  });
}
