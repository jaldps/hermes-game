// Cars on the road: a handful that keep moving ahead of the player. They brake for riders who are down in front of them.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { frameAt, lerpArr } from './track.js';
import { mulberry, clamp, smoothstep } from './rng.js';

const _f = {}, KINDS = [{ len: 4.1, w: 1.75, h: 1.35 }, { len: 4.7, w: 1.95, h: 2.1 }, { len: 4.3, w: 1.8, h: 1.55 }, { len: 8.6, w: 2.3, h: 3.1, slow: 0.85 }, { len: 5.6, w: 1.9, h: 2.5, slow: 0.5 }], ORDER = [0, 3, 2, 1, 4, 0, 3, 2, 1], COLORS = [0xd8392b, 0x2f77c8, 0xf0f0ea, 0xf2b21e, 0x3a9a62, 0x4a4f5a], COUNT = 9, SEEN = 290, LANE = 0.45;

export class Traffic {
  constructor(T, seed, level = 4) { this.T = T; this.seed = seed; this.lane = Math.max(17, 27 - level * 1.2); this.max = Math.min(COUNT, 3 + Math.round(level * 0.7));   // the first races have an open road
     this.reset(); }
  reset() { this.R = mulberry(this.seed * 7 + 9); this.next = { 1: 120, '-1': 170 }; this.cars = Array.from({ length: COUNT }, (_, i) => ({ id: i, on: false, kind: ORDER[i], col: COLORS[(i * 5 + 1) % COLORS.length], ...KINDS[ORDER[i]], v: 0, dir: 1, s: 0, u: 0 })); }
  /** where the lane runs: towards the middle where roadworks or a trailer take up the edge */
  laneAt(dir, s) {
    const T = this.T, tw = lerpArr(T.W, clamp(s, 0, T.N - 2)) / 2; let u = tw * LANE; const ease = (a, b, to) => { u += (to - u) * smoothstep(a - 30, a - 4, s) * (1 - smoothstep(b + 2, b + 28, s)); };
    for (const w of T.works || []) if (w.side === dir) ease(w.s0, w.s1, 1.15); for (const f of T.feats) if ((f.type === 'truck' || f.type === 'kicker') && Math.sign(f.u0) === dir) ease(f.s0, f.s1, 1.8); return dir * u;
  }
  put(c, dir, s) { c.on = true; c.dir = dir; c.s = s; c.u = this.laneAt(dir, s); c.top = (dir > 0 ? this.lane + this.R() * 6 : 10 + this.R() * 4) * (c.slow ?? 1); c.v = c.top; c.braked = 0; c.passed = false; }
  step(dt, all, p) {
    const T = this.T;
    for (const c of this.cars) {
      if (!c.on) { const dir = this.cars.filter((q) => q.on && q.dir < 0).length < Math.ceil(this.max * 0.4) ? -1 : 1, s = p.s + SEEN - 20 + this.R() * 170; if (this.cars.filter((q) => q.on).length < this.max && s < T.finish - 45 && s > 260 && !this.cars.some((q) => q.on && q.dir === dir && Math.abs(q.s - s) < 60)) this.put(c, dir, s); continue; }
      let stop = false; for (const r of all) { const d = (r.world && r.crashT > 0 && r.rag ? r.rag.sCrash + 4 : r.s) - c.s, a = d * c.dir; if (a > -1 && a < 8 + c.v * 1.6 && (r.crashT > 0 || (r.v < 6 && Math.abs(r.u - c.u) < 1.7)) && !r.out) stop = true; }
      for (const q of this.cars) if (q !== c && q.on && q.dir === c.dir) { const a = (q.s - c.s) * c.dir; if (a > 0 && a < 8 + c.v * 0.6 && q.v < c.v) stop = true; }
      c.v = clamp(c.v + (stop ? -13 : 4) * dt, 0, c.top); c.s += c.dir * c.v * dt; c.u = this.laneAt(c.dir, c.s);
      if (c.s < p.s - 30 || c.s > T.finish - 8 || c.s < 30) c.on = false;
    }
  }
  /** the car this rider is touching, if any */
  hit(r) { for (const c of this.cars) if (c.on && Math.abs(c.s - r.s) < c.len / 2 + 0.8 && Math.abs(c.u - r.u) < c.w / 2 + 0.24 && r.y - r.groundAt(r.s, r.u) < c.h - 0.1) return c; return null; }
}

const paint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(hex); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
/** a side view cut out and given a width: car bodies and their windows. pts: [z, y], front at +z */
const slab = (pts, w, hex, bevel = 0.06) => paint(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))), { depth: w - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, steps: 1 }).translate(0, 0, -w / 2 + bevel).rotateY(-Math.PI / 2), hex);
function model(k, col) {
  const p = [], L = KINDS[k].len / 2, W = KINDS[k].w, dark = 0x1c2530, box = (w, h, d, x, y, z, c) => p.push(paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c)), pane = (z0, y0, z1, y1, w) => p.push(slab([[z0 + 0.04, y0], [z1 + 0.04, y1], [z1 - 0.03, y1], [z0 - 0.03, y0]], w, dark, 0));   // the windscreen
  const wheel = (x, z, r, w) => { p.push(paint(new THREE.CylinderGeometry(r, r, w, 18).rotateZ(Math.PI / 2).translate(x, r, z), 0x17181b)); p.push(paint(new THREE.CylinderGeometry(r * 0.52, r * 0.52, w + 0.02, 12).rotateZ(Math.PI / 2).translate(x, r, z), 0xb9bec6)); };
  const lamps = (w, y, z0, z1) => { for (const x of [-1, 1]) { box(0.3, 0.16, 0.06, x * (w / 2 - 0.25), y, z1 + 0.03, 0xfff3c4); box(0.28, 0.16, 0.06, x * (w / 2 - 0.22), y, z0 - 0.03, 0xe02a1e); } };
  if (k === 3) {   // lorry: cab, and a big box behind it
    p.push(slab([[L - 2.1, 0.55], [L, 0.55], [L, 1.35], [L - 0.22, 2.55], [L - 2.1, 2.62]], W - 0.1, col)); pane(L + 0.02, 1.45, L - 0.17, 2.4, W - 0.4); p.push(slab([[L - 0.5, 1.45], [L - 0.62, 2.3], [L - 1.55, 2.3], [L - 1.55, 1.45]], W - 0.06, dark, 0));
    p.push(slab([[-L, 0.95], [L - 2.3, 0.95], [L - 2.3, 3.1], [-L, 3.1]], W, 0xe9e7e0, 0.04)); box(W + 0.02, 0.5, 5.2, 0, 1.55, -L + 3.2, col); box(W - 0.7, 0.3, KINDS[k].len - 0.6, 0, 0.72, 0, 0x2a2d33); box(0.05, 2, 0.03, 0, 2, -L - 0.03, 0x9a988f); box(W - 0.2, 0.16, 0.1, 0, 0.55, -L - 0.03, 0xe0301e); box(W - 0.2, 0.3, 0.1, 0, 0.5, L + 0.03, 0x2a2d33);
    for (const x of [-1, 1]) for (const z of [L - 1.15, -L + 2.5, -L + 1.4]) wheel(x * (W / 2 - 0.16), z, 0.48, 0.3); lamps(W, 0.85, -L, L); return mergeGeometries(p);
  }
  if (k === 4) {   // tractor with a small trailer of hay
    p.push(slab([[L - 2.1, 0.75], [L, 0.75], [L, 1.3], [L - 0.2, 1.45], [L - 2.1, 1.5]], 0.85, col)); box(1.1, 0.5, 1, 0, 1.0, L - 2.4, col); for (const [x, z] of [[-0.55, L - 2], [0.55, L - 2], [-0.55, L - 3], [0.55, L - 3]]) box(0.07, 1.1, 0.07, x, 1.9, z, 0x2a2d33); box(1.35, 0.08, 1.3, 0, 2.48, L - 2.5, 0xf0f0ea); box(1, 0.9, 0.03, 0, 1.95, L - 1.98, dark); box(0.08, 0.9, 0.08, 0.25, 1.8, L - 0.7, 0x2a2d33);
    for (const x of [-1, 1]) { wheel(x * 0.72, L - 2.5, 0.72, 0.38); wheel(x * 0.62, L - 0.55, 0.42, 0.24); wheel(x * 0.8, -L + 0.9, 0.38, 0.22); } box(1.8, 0.14, 2.1, 0, 0.85, -L + 1.05, 0x7a5230); for (const [x, y, z] of [[0, 1.3, 1.5], [0, 1.3, 0.6], [0, 1.95, 1.05]]) box(1.55, 0.66, 0.85, x, y, -L + z, y > 1.5 ? 0xe2c063 : 0xd2ae52); box(0.1, 0.1, 0.9, 0, 0.8, L - 3.3, 0x2a2d33); lamps(1.8, 0.78, -L, L - 3.5); lamps(0.8, 1.15, L - 3, L); return mergeGeometries(p);
  }
  if (k === 1) { p.push(slab([[-L, 0.35], [L, 0.35], [L, 0.95], [L - 0.35, 1.15], [L - 0.95, 2.02], [-L, 2.02]], W, col)); p.push(slab([[L - 0.42, 1.2], [L - 1, 1.86], [L - 1.9, 1.86], [L - 1.9, 1.2]], W + 0.03, dark, 0)); pane(L - 0.38, 1.24, L - 0.9, 1.94, W - 0.3); box(W * 0.8, 0.5, 0.05, 0, 1.55, -L - 0.03, dark); }
  else { const h = k ? 0.12 : 0; p.push(slab([[-L, 0.34], [L, 0.34], [L, 0.72], [L - 0.9, 0.9 + h], [-L + 0.55, 0.92 + h], [-L, 0.84 + h]], W, col)); p.push(slab([[L - 1.15, 0.86 + h], [L - 1.85, 1.34 + h], [-L + 1.05, 1.36 + h], [-L + (k ? 0.18 : 0.55), 0.9 + h]], W - 0.24, col)); p.push(slab([[L - 1.24, 0.9 + h], [L - 1.86, 1.27 + h], [-L + 1.1, 1.28 + h], [-L + (k ? 0.36 : 0.72), 0.94 + h]], W - 0.18, dark, 0)); box(W - 0.5, 0.3, 0.03, 0, 1.1 + h, -L + (k ? 0.5 : 0.72), dark); pane(L - 1.17, 0.9 + h, L - 1.82, 1.3 + h, W - 0.5); }
  for (const x of [-1, 1]) for (const z of [L - 0.85, -L + 0.8]) { p.push(paint(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 16).rotateZ(Math.PI / 2).translate(x * (W / 2 - 0.09), 0.34, z), 0x17181b)); p.push(paint(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 10).rotateZ(Math.PI / 2).translate(x * (W / 2 - 0.09), 0.34, z), 0xb9bec6)); }
  for (const x of [-1, 1]) { box(0.34, 0.15, 0.06, x * (W / 2 - 0.32), 0.68, L + 0.04, 0xfff3c4); box(0.3, 0.16, 0.06, x * (W / 2 - 0.28), 0.76, -L - 0.04, 0xe02a1e); } box(W - 0.2, 0.14, 0.1, 0, 0.42, L + 0.04, 0x2a2d33); box(W - 0.2, 0.14, 0.1, 0, 0.42, -L - 0.04, 0x2a2d33);
  return mergeGeometries(p);
}
export class TrafficView {
  constructor(scene, tr) { this.scene = scene; this.tr = tr; this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.15 }); this.m = tr.cars.map((c) => { const m = new THREE.Mesh(model(c.kind, c.col), this.mat); m.castShadow = true; m.visible = false; scene.add(m); return m; }); }
  update() {
    this.tr.cars.forEach((c, i) => { const m = this.m[i]; m.visible = c.on; if (!c.on) return; frameAt(this.tr.T, c.s, _f); const y0 = lerpArr(this.tr.T.Y, clamp(c.s - 1.3, 0, this.tr.T.N - 2)), y1 = lerpArr(this.tr.T.Y, clamp(c.s + 1.3, 0, this.tr.T.N - 2)); m.position.set(_f.x - Math.cos(_f.th) * c.u, _f.y + _f.bank * c.u, _f.z + Math.sin(_f.th) * c.u); m.rotation.set(Math.atan2(y0 - y1, 2.6) * c.dir, _f.th + (c.dir > 0 ? 0 : Math.PI), -Math.atan(_f.bank) * c.dir, 'YXZ'); });
  }
  dispose() { this.m.forEach((m) => { this.scene.remove(m); m.geometry.dispose(); }); this.mat.dispose(); }
}
