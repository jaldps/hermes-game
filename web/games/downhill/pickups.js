// What stands and lies on the trail: logs to hop over, barrels, crates and tyre stacks to steer around, and energy bolts to pick up.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry, clamp } from './rng.js';
import { frameAt, trackY, propOffset } from './track.js';

const _f = {}, _po = { kind: 0, wall: 0 };
const SOLID = { pine: ['tyres', 'barrel'], village: ['crate', 'barrel'], desert: ['barrel', 'tyres'], autumn: ['crate', 'tyres'] }, RADIUS = { tyres: 0.42, barrel: 0.32, crate: 0.42 };
const LOG = 0.85;   // half the length of a log
const groundAt = (T, s, u) => { frameAt(T, s, _f); return _f.y + _f.bank * u + propOffset(T, s, u, _po); };

/** Obstacles on the open stretches between jumps and corners. There is always a clear way past; `low` ones can also be hopped over. */
export function planHurdles(T, seed) {
  const R = mulberry(seed * 17 + 3), rr = (a, b) => a + (b - a) * R(), out = [], used = new Uint8Array(T.N), kinds = T.road ? ['barrel'] : SOLID[T.biome];
  const block = (a, b) => { for (let j = Math.max(0, Math.floor(a)); j < Math.min(T.N, b); j++) used[j] = 1; };
  for (const f of T.feats) block(f.s0 - 10, f.s1 + (['kicker', 'drop', 'gap'].includes(f.type) ? 24 : 7));
  T.cps.forEach((c) => block(c - 8, c + 6)); for (let j = 0; j < T.N; j++) if (Math.abs(T.K[j]) > (T.road ? 0.012 : 0.034)) block(j - 3, j + 5);
  const free = (a, b) => { for (let j = Math.floor(a); j <= b; j++) if (used[j]) return false; return true; };
  const put = (s, u, kind) => out.push({ s, u, kind, r: kind === 'log' ? LOG : RADIUS[kind], low: kind === 'log', hurdle: true, rot: rr(-0.12, 0.12), turn: rr(0, 6) });
  let s = T.road ? 330 : 100, side = R() < 0.5 ? 1 : -1;
  while (s < T.finish - 60) {
    if (!free(s - 3, s + 3)) { s += 1.5; continue; }
    frameAt(T, s, _f); const tw = _f.w / 2, kind = kinds[Math.floor(R() * kinds.length)], roll = R(); side = -side;
    if (T.road) put(s, side * (tw - rr(0.7, 1.5)), kind);   // the lanes belong to the cars
    else if (roll < 0.45) put(s, side * (tw - LOG - 0.05), 'log');
    else if (roll < 0.75 || !free(s, s + 21)) put(s, side * rr(0.1, 0.55) * tw, kind);
    else { put(s, side * tw * 0.45, kind); put(s + 18, -side * tw * 0.45, kind); s += 18; }   // a small slalom
    s += T.road ? rr(130, 240) : rr(17, 30) / T.course.feat;
  }
  return out;
}
/** energy bolts {s, u, y}, sorted by s, never inside an obstacle */
export function planItems(T, seed) {
  const R = mulberry(seed * 13 + 7), out = [];
  for (let s = T.road ? 240 : 120, side = 1; s < T.finish - 40; s += (T.road ? 330 : 130) + R() * 40, side = -side) { frameAt(T, s, _f); const u = side * (_f.w / 2 - 0.8); if (!T.obstacles.some((o) => Math.abs(o.s - s) < 3 && Math.abs(o.u - u) < o.r + 0.8)) out.push({ s, u, y: groundAt(T, s, u) + 0.95 }); }
  return out;
}

const paint = (g, col) => { const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const cyl = (r, h, col, y = 0, n = 14) => paint(new THREE.CylinderGeometry(r, r, h, n), col).translate(0, y, 0);
const MODEL = {
  log: () => { const L = LOG * 2, p = [cyl(0.17, L, 0xb9783a), cyl(0.15, L + 0.02, 0xf0d6a0), cyl(0.05, 0.34, 0xb9783a, 0, 7).rotateX(1.1).translate(0.02, 0.35, 0.16)]; for (const [y, a] of [[-0.6, 0.4], [-0.25, 2.2], [0.1, 1.2], [0.42, 2.9], [0.66, 0.9]]) p.push(paint(new THREE.BoxGeometry(0.13, 0.035, 0.02), 0x6a3f1c).translate(0, y, 0.165).rotateY(a)); return mergeGeometries(p).rotateZ(Math.PI / 2).translate(0, 0.14, 0); },
  barrel: () => mergeGeometries([cyl(0.29, 0.86, 0xe0301e, 0.43, 18), cyl(0.297, 0.2, 0xffffff, 0.43, 18), cyl(0.31, 0.04, 0xb02416, 0.02, 18), cyl(0.31, 0.04, 0xb02416, 0.84, 18), cyl(0.24, 0.02, 0x8a1c10, 0.865, 18)]),
  tyres: () => mergeGeometries([0x23252a, 0xf4f4f0, 0x23252a, 0xe0301e].map((c, i) => paint(new THREE.TorusGeometry(0.28, 0.12, 9, 18).rotateX(Math.PI / 2), c).translate(0, 0.11 + i * 0.21, 0))),
  crate: () => { const p = [paint(new THREE.BoxGeometry(0.66, 0.66, 0.66), 0xc08a4a).translate(0, 0.35, 0)]; for (const y of [0.06, 0.64]) for (const [w, d] of [[0.74, 0.1], [0.1, 0.74]]) for (const k of [-1, 1]) p.push(paint(new THREE.BoxGeometry(w, 0.1, d), 0x8a5a2a).translate(w < d ? k * 0.32 : 0, y, w < d ? 0 : k * 0.32)); for (const x of [-1, 1]) for (const z of [-1, 1]) p.push(paint(new THREE.BoxGeometry(0.1, 0.66, 0.1), 0x8a5a2a).translate(x * 0.32, 0.35, z * 0.32)); return mergeGeometries(p); },
};
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _m = new THREE.Matrix4();

/** All obstacles of a course are one mesh; the bolts are instanced. */
export class ItemView {
  constructor(scene, T) {
    this.scene = scene; this.T = T;
    const bolt = new THREE.ExtrudeGeometry(new THREE.Shape([[0.06, 0.34], [-0.2, -0.05], [-0.02, -0.05], [-0.08, -0.34], [0.2, 0.08], [0.02, 0.08]].map((p) => new THREE.Vector2(p[0], p[1]))), { depth: 0.09, bevelEnabled: false }).translate(0, 0, -0.045);
    this.bolts = new THREE.InstancedMesh(bolt, new THREE.MeshStandardMaterial({ color: 0x5fe0ff, emissive: 0x19a8ff, emissiveIntensity: 1.1, roughness: 0.35 }), 8); this.bolts.frustumCulled = false; this.bolts.count = 0;
    const base = {}, parts = T.obstacles.filter((o) => o.hurdle).map((o) => {
      const y = groundAt(T, o.s, o.u), pitch = Math.atan2(groundAt(T, o.s - 0.5, o.u) - groundAt(T, o.s + 0.5, o.u), 1); frameAt(T, o.s, _f);
      _q.setFromEuler(_e.set(pitch, _f.th + o.rot, -Math.atan(_f.bank), 'YXZ')); _p.set(_f.x - Math.cos(_f.th) * o.u, y, _f.z + Math.sin(_f.th) * o.u);
      const g = (base[o.kind] ??= MODEL[o.kind]()).clone(); if (!o.low) g.rotateY(o.turn); return g.applyMatrix4(_m.compose(_p, _q, _s.setScalar(1)));
    });
    this.mesh = [this.bolts]; if (parts.length) { const m = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })); m.castShadow = m.receiveShadow = true; this.mesh.push(m); }
    this.mesh.forEach((m) => scene.add(m));
  }
  update(race, time) {
    let n = 0; const p = race.player, it = this.T.items;
    for (let i = 0; i < it.length && n < 8; i++) {
      const o = it[i]; if (o.s < p.s - 6 || race.taken[i]) continue; if (o.s > p.s + 150) break;
      frameAt(this.T, o.s, _f); _q.setFromEuler(_e.set(0, time * 2.6 + o.s * 0.35, 0)); _p.set(_f.x - Math.cos(_f.th) * o.u, o.y + Math.sin(time * 3 + o.s) * 0.05, _f.z + Math.sin(_f.th) * o.u); this.bolts.setMatrixAt(n++, _m.compose(_p, _q, _s.setScalar(1.25)));
    }
    this.bolts.count = n; this.bolts.instanceMatrix.needsUpdate = true; this.bolts.visible = n > 0;
  }
  dispose() { this.mesh.forEach((m) => { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); if (m.isInstancedMesh) m.dispose(); }); }
}
