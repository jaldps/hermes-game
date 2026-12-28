// Shell model kit (owner: Arrows/VFX/Audio specialist).
// Convention: TIP at the origin, body along -X, total length ~0.7 world units. Models are cached per id and cloned.
import * as THREE from 'three';

const cache = new Map();
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.45, metalness: o.metal ?? 0.2, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1, flatShading: !!o.flat });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
/** solid of revolution along x: [[x, r], ...] from back to front */
const turned = (p, seg = 16) => new THREE.LatheGeometry(p.map(([x, r]) => new THREE.Vector2(Math.max(0.0001, r), x)), seg).rotateZ(-Math.PI / 2);

/** An artillery shell. o: { body, nose, band, r, len, glow (nose), fins (colour), flat (blunt nose for special heads) } */
export function buildShell(o = {}) {
  const g = new THREE.Group(), r = o.r ?? 0.105, L = o.len ?? 0.66, n = Math.min(0.3, L * 0.46);
  g.add(mesh(turned([[-L, 0], [-L, r * 0.78], [-L + 0.07, r], [-n, r], [-n, 0]]), M(o.body ?? 0x6b7348)));
  if (!o.flat) g.add(mesh(turned([[-n, r], [-n * 0.62, r * 0.86], [-n * 0.3, r * 0.56], [-0.03, r * 0.24], [0, 0]]), M(o.nose ?? 0xc9ced6, { metal: 0.7, rough: 0.3, emissive: o.glow ?? 0, ei: o.glow ? 1.4 : 0 })));
  g.add(mesh(turned([[-L + 0.1, r], [-L + 0.11, r * 1.13], [-L + 0.17, r * 1.13], [-L + 0.18, r]]), M(o.band ?? 0xd9a441, { metal: 0.85, rough: 0.3 })));
  if (o.fins) {
    const s = new THREE.Shape(); s.moveTo(-L + 0.2, 0); s.lineTo(-L - 0.02, 0); s.lineTo(-L - 0.1, r * 1.9); s.lineTo(-L + 0.03, r * 1.9); s.closePath();
    const f = new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: false }).translate(0, 0, -0.008), m = M(o.fins); for (let i = 0; i < 4; i++) { const k = mesh(f, m); k.rotation.x = i * Math.PI / 2 + Math.PI / 4; g.add(k); }
  }
  return g;
}

/** Get a fresh instance of a cached model. build: () => Object3D. */
export function instance(id, build) {
  let proto = cache.get(id);
  if (!proto) { proto = build(); cache.set(id, proto); }
  return proto.clone();
}
/** High explosive: warning stripes and a lit fuse cap. */
export function addStripes(g, color = 0xffd23a) {
  for (const x of [-0.36, -0.44]) g.add(mesh(turned([[x - 0.02, 0.13], [x - 0.02, 0.142], [x + 0.02, 0.142], [x + 0.02, 0.13]]), M(color, { emissive: color, ei: 0.25 })));
  g.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), M(0xffd27a, { emissive: 0xffa040, ei: 3 }), -0.02)); return g;
}
/** Cluster: three small warheads around the nose. */
export function addCluster(g, color) {
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; g.add(mesh(turned([[-0.34, 0.05], [-0.14, 0.05], [-0.05, 0.03], [0, 0]], 10), M(color, { metal: 0.6, emissive: 0x2a8acc, ei: 1.3 }), 0, Math.cos(a) * 0.055, Math.sin(a) * 0.055)); }
  return g;
}
/** Bouncer: a rubber ball in steel hoops. */
export function addBall(g, color = 0x7dff4a) {
  g.add(mesh(new THREE.SphereGeometry(0.15, 18, 14), M(color, { rough: 0.3, emissive: 0x2a8a10, ei: 0.6 }), -0.15));
  for (const r of [0, Math.PI / 2]) { const h = mesh(new THREE.TorusGeometry(0.152, 0.02, 6, 22), M(0xffffff, { rough: 0.4 }), -0.15); h.rotation.x = r; g.add(h); }
  return g;
}
/** Drill: a spiralled auger bit. */
export function addDrill(g) {
  g.add(mesh(turned([[-0.36, 0.125], [0, 0]], 7), M(0xffb02a, { metal: 0.8, rough: 0.25, emissive: 0x5a2a00, ei: 0.6 })));
  for (let i = 0; i < 4; i++) { const t = mesh(new THREE.TorusGeometry(0.108 - i * 0.024, 0.014, 5, 14), M(0x3a2a22, { metal: 0.6 }), -0.3 + i * 0.075); t.rotation.y = Math.PI / 2 + 0.35; g.add(t); }
  return g;
}
/** Frost: a faceted ice warhead. */
export function addCrystal(g) {
  const ice = M(0xbff4ff, { rough: 0.1, metal: 0.1, emissive: 0x3ab8ff, ei: 0.9, flat: true });
  const c = mesh(new THREE.OctahedronGeometry(0.14, 0), ice, -0.16); c.scale.set(1.7, 0.95, 0.95); g.add(c);
  for (const s of [1, -1]) { const k = mesh(new THREE.OctahedronGeometry(0.065, 0), ice, -0.27, s * 0.09); k.scale.set(1.7, 0.8, 0.8); k.rotation.z = s * 0.6; g.add(k); }
  return g;
}
/** Storm: a glowing coil between two contacts. */
export function addCoil(g) {
  g.add(mesh(new THREE.SphereGeometry(0.075, 14, 10), M(0xd8b0ff, { emissive: 0xa050ff, ei: 3 }), -0.13));
  for (let i = 0; i < 3; i++) { const t = mesh(new THREE.TorusGeometry(0.1 - i * 0.02, 0.017, 6, 18), M(0xffe94a, { metal: 0.7, emissive: 0xffc800, ei: 1.6 }), -0.24 + i * 0.09); t.rotation.y = Math.PI / 2; g.add(t); }
  g.add(mesh(turned([[-0.06, 0.03], [0, 0]], 8), M(0xffe94a, { emissive: 0xffc800, ei: 2 }))); return g;
}
/** Warp: a beacon core inside a magenta ring. */
export function addBeacon(g) {
  const hm = M(0xff5ad8, { metal: 0.7, rough: 0.25, emissive: 0x8a1070, ei: 1 });
  g.add(mesh(new THREE.OctahedronGeometry(0.085, 0), M(0xffffff, { emissive: 0xff7ae8, ei: 2.5 }), -0.13));
  for (const r of [Math.PI / 2, 0]) { const t = mesh(new THREE.TorusGeometry(0.13, 0.02, 6, 22), hm, -0.13); t.rotation.y = r; g.add(t); }
  return g;
}
