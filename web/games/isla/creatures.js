// Fish, shark and castaway, built from rings of vertices so they bend like living things.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FISH } from './config.js';
import { submerge } from './water.js';

/** Body along +z (nose at +0.5, tail at -0.5). prof(t) -> [half width, half height, centre y]; paint(t, up) -> [r,g,b] */
function body(prof, paint, rings = 22, sides = 14) {
  const pos = [], col = [], idx = [];
  for (let i = 0; i <= rings; i++) { const t = i / rings, [w, h, cy = 0] = prof(t); for (let k = 0; k < sides; k++) { const a = k / sides * 6.2832, up = Math.cos(a); pos.push(Math.sin(a) * w, cy + up * h, 0.5 - t); col.push(...paint(t, up)); } }
  for (let i = 0; i < rings; i++) for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + (k + 1) % sides, c = a + sides, e = b + sides; idx.push(a, b, c, b, e, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Thin fin from outline points [y, z] on the x = 0 plane, slightly thick in the middle so light catches it. */
function fin(pts, color, tilt = 0, at = [0, 0, 0], thick = 0.012, tip = color) {
  const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]), pos = [], col = [], far = Math.max(...pts.map((p) => Math.abs(p[0])));
  for (const s of [1, -1]) for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], tri = s > 0 ? [[s * thick, ...c], [0, ...a], [0, ...b]] : [[s * thick, ...c], [0, ...b], [0, ...a]]; for (const v of tri) { pos.push(...v); const k = Math.abs(v[1]) / far; col.push(...color.map((q, j) => q + (tip[j] - q) * k * k)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.rotateZ(tilt); g.translate(...at); g.computeVertexNormals(); return g;
}
const ball = (r, color, at) => { const g = new THREE.SphereGeometry(r, 10, 8).toNonIndexed(); g.deleteAttribute('uv'); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => color).flat(), 3)); g.translate(...at); return g; };
const join = (list) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, k)));
const fishProfile = (w, h, tail = 0.16) => (t) => { const b = Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t, 0.62) * 0.93 + 0.03)), 0.8); const k = Math.max(b, t > 0.5 ? tail * (1.5 - t * 0.5) : 0.04); return [w * k * (t > 0.8 ? 0.6 : 1), h * k]; };

function speciesGeometry(id) {
  const tail = (y, c, tip, z = -0.44) => fin([[0.02, z + 0.06], [y, z - 0.2], [y * 0.35, z - 0.1], [0, z - 0.07], [-y * 0.35, z - 0.1], [-y, z - 0.2], [-0.02, z + 0.06]], c, 0, [0, 0, 0], 0.01, tip);
  const eyes = (x, y, z, r) => [ball(r, [0.95, 0.9, 0.7], [x, y, z]), ball(r, [0.95, 0.9, 0.7], [-x, y, z]), ball(r * 0.62, [0.01, 0.01, 0.01], [x * 1.16, y * 1.12, z + r * 0.35]), ball(r * 0.62, [0.01, 0.01, 0.01], [-x * 1.16, y * 1.12, z + r * 0.35])];
  const pect = (c, y, z, l) => [fin([[0, 0.05], [l, -0.1], [l * 0.7, -0.17], [0, -0.05]], c, 2.0, [-0.05, y, z]), fin([[0, 0.05], [l, -0.1], [l * 0.7, -0.17], [0, -0.05]], c, -2.0, [0.05, y, z])];
  if (id === 'sardine') { const back = [0.1, 0.3, 0.45], side = [0.85, 0.93, 0.98]; return join([body(fishProfile(0.075, 0.115), (t, u) => mix(side, back, (u - 0.1) * 2.4)), tail(0.16, [0.35, 0.5, 0.55], [0.6, 0.7, 0.7]), fin([[0.1, 0.04], [0.2, -0.05], [0.09, -0.12]], [0.3, 0.45, 0.5]), ...pect([0.6, 0.7, 0.7], -0.02, 0.22, 0.13), ...eyes(0.055, 0.02, 0.37, 0.022)]); }
  if (id === 'mullet') { const back = [0.27, 0.33, 0.2], side = [0.82, 0.8, 0.62]; return join([body(fishProfile(0.1, 0.13), (t, u) => mix(mix(side, back, (u + 0.1) * 1.7), [0.95, 0.72, 0.2], t > 0.72 ? 0.5 : 0)), tail(0.19, [0.75, 0.6, 0.2], [0.95, 0.8, 0.3]), fin([[0.1, 0.12], [0.24, 0.02], [0.11, -0.05]], [0.55, 0.5, 0.25]), fin([[0.09, -0.12], [0.18, -0.2], [0.08, -0.26]], [0.55, 0.5, 0.25]), ...pect([0.8, 0.65, 0.3], -0.02, 0.2, 0.17), ...eyes(0.075, 0.025, 0.36, 0.024)]); }
  if (id === 'snapper') { const back = [0.72, 0.1, 0.07], side = [0.98, 0.5, 0.36]; return join([body(fishProfile(0.105, 0.205), (t, u) => mix(mix(side, back, (u + 0.25) * 1.5), [1, 0.86, 0.78], -u * 1.6 - 0.5)), tail(0.24, [0.8, 0.14, 0.08], [0.45, 0.03, 0.03]), fin([[0.17, 0.2], [0.33, 0.1], [0.3, -0.12], [0.22, -0.3], [0.12, -0.3]], [0.8, 0.14, 0.08], 0, [0, 0, 0], 0.012, [1, 0.5, 0.3]), fin([[-0.12, -0.12], [-0.27, -0.2], [-0.1, -0.3]], [0.85, 0.25, 0.15]), ...pect([1, 0.55, 0.4], -0.04, 0.2, 0.2), ...eyes(0.082, 0.05, 0.34, 0.03)]); }
  const back = [0.2, 0.15, 0.09], side = [0.5, 0.38, 0.22]; return join([body((t) => { const [w, h] = fishProfile(0.155, 0.2, 0.24)(t); return [w, h]; }, (t, u) => { const spot = Math.sin(t * 41) * Math.sin(u * 7 + t * 23) > 0.35 ? 0.55 : 0; return mix(mix(side, back, (u + 0.3) * 1.3), [0.88, 0.76, 0.5], spot + (u < -0.5 ? 0.45 : 0)); }, 30, 20), fin([[0.06, -0.4], [0.17, -0.58], [0.1, -0.66], [0, -0.68], [-0.1, -0.66], [-0.17, -0.58], [-0.06, -0.4]], [0.35, 0.26, 0.15], 0, [0, 0, 0], 0.02, [0.15, 0.1, 0.06]), fin([[0.16, 0.22], [0.31, 0.14], [0.27, -0.1], [0.3, -0.28], [0.1, -0.34]], [0.35, 0.26, 0.15], 0, [0, 0, 0], 0.02, [0.15, 0.1, 0.06]), fin([[-0.12, -0.15], [-0.25, -0.24], [-0.1, -0.33]], [0.35, 0.26, 0.15]), ...pect([0.55, 0.42, 0.25], -0.05, 0.2, 0.22), ...eyes(0.105, 0.07, 0.35, 0.028)]);
}
const WIGGLE = (amp, freq) => `float tl=clamp(.32-position.z,0.,1.); float ph=uTime*${freq.toFixed(1)}-position.z*5.+float(gl_InstanceID)*1.9; transformed.x+=sin(ph)*${amp.toFixed(3)}*tl*tl;`;
export const FISH_SCALE = 2.2;      // drawn bigger than real so they read on a phone
export class FishView {
  constructor(scene, sim) {
    this.sets = FISH.map((F, k) => { const g = speciesGeometry(F.id), m = submerge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.12, side: THREE.DoubleSide }), WIGGLE(0.34, 9 - k * 1.5)); const im = new THREE.InstancedMesh(g, m, F.n + 1); im.castShadow = true; im.frustumCulled = false; scene.add(im); return im; });
    this.M = new THREE.Matrix4(); this.E = new THREE.Euler(); this.Q = new THREE.Quaternion(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3(); this.age = new Map();
  }
  update(sim, t, bed) {
    const n = this.sets.map(() => 0), put = (k, x, d, y, dir, s, roll = 0) => { this.Q.setFromEuler(this.E.set(0, Math.PI - dir, roll, 'YXZ')); this.sets[k].setMatrixAt(n[k]++, this.M.compose(this.P.set(x, y, -d), this.Q, this.S.setScalar(s))); };
    for (let i = 0; i < sim.fish.length; i++) { const f = sim.fish[i]; if (f.gone > 0) continue; const F = FISH[f.kind], held = sim.fight && sim.fight.fish === f; f.show = Math.min(1, (f.show || 0) + 0.05); const deep = Math.max(bed(f.x, f.d) + 0.18, -0.34 - F.len * 0.4 - (i % 5) * 0.06); put(f.kind, f.x, f.d, held ? -0.1 + Math.sin(t * 17) * 0.1 : deep, f.dir + (held ? Math.sin(t * 21) * 0.5 : 0), F.len * FISH_SCALE * f.show, held ? Math.sin(t * 13) * 0.7 : 0); }
    for (const b of sim.baits) if (n[b.kind] < FISH[b.kind].n + 1) put(b.kind, b.x, b.d, -0.12, 1, FISH[b.kind].len * FISH_SCALE, 1.3);
    this.sets.forEach((s, k) => { s.count = n[k]; s.instanceMatrix.needsUpdate = true; }); for (const f of sim.fish) if (f.gone > 0) f.show = 0;
  }
}
export class SharkView {
  constructor(scene) {
    const back = [0.17, 0.2, 0.225], belly = [0.86, 0.87, 0.85], prof = (t) => { const k = t < 0.34 ? Math.pow(Math.sin(t / 0.34 * Math.PI / 2), 0.62) : Math.pow(Math.cos((t - 0.34) / 0.66 * Math.PI / 2), 0.95); const q = Math.max(k, 0.03 + (t > 0.7 ? 0.1 : 0)); return [0.098 * q, 0.1 * q, t < 0.1 ? 0.012 : 0]; };
    const B = (t, u) => mix(belly, back, (u + 0.2 + Math.sin(t * 37) * 0.06) * 4);
    const g = join([body(prof, B, 40, 24),
      fin([[0.07, 0.1], [0.15, 0.03], [0.205, -0.03], [0.205, -0.055], [0.15, -0.045], [0.075, -0.045]], back, 0, [0, 0, 0], 0.012, [0.1, 0.12, 0.14]),
      fin([[0.0, -0.44], [0.07, -0.52], [0.2, -0.63], [0.19, -0.645], [0.07, -0.575], [0, -0.545], [-0.06, -0.58], [-0.12, -0.61], [-0.11, -0.585], [-0.04, -0.5]], back, 0, [0, 0, 0], 0.012),
      fin([[0, 0.1], [0.25, -0.07], [0.24, -0.1], [0, -0.03]], back, 1.85, [-0.06, -0.03, 0.12]), fin([[0, 0.1], [0.25, -0.07], [0.24, -0.1], [0, -0.03]], back, -1.85, [0.06, -0.03, 0.12]),
      fin([[0.02, -0.24], [0.06, -0.3], [0.02, -0.31]], back), fin([[0, -0.12], [0.08, -0.2], [0, -0.19]], back, 2.5, [-0.03, -0.03, 0]), fin([[0, -0.12], [0.08, -0.2], [0, -0.19]], back, -2.5, [0.03, -0.03, 0]),
      ball(0.0085, [0.01, 0.01, 0.01], [0.064, 0.018, 0.415]), ball(0.0085, [0.01, 0.01, 0.01], [-0.064, 0.018, 0.415])]);
    this.u = { uPh: { value: 0 } }; const m = submerge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide }), 'float tl=clamp(.25-position.z,0.,1.); transformed.x+=sin(uPh-position.z*6.)*.13*tl*tl+sin(uPh)*.008;', this.u);
    this.mesh = new THREE.Mesh(g, m); this.mesh.scale.setScalar(3.9); this.mesh.castShadow = true; this.mesh.visible = false; this.mesh.rotation.order = 'YXZ'; scene.add(this.mesh); this.y = -2;
  }
  update(sim, dt, bed) {
    const s = sim.shark, m = this.mesh; m.visible = s.state !== 'none'; if (!m.visible) { this.y = -2.2; return; }
    this.u.uPh.value += dt * (2 + s.v * 1.15); const close = s.state === 'charge' && s.dist < 4 ? 1 : 0;
    let y = s.fin > 0.05 ? -1.35 + s.fin * 0.83 : s.state === 'charge' ? -1.15 + close * 0.7 : -1.35; y = Math.max(y, bed(s.x, s.d) + 0.42); this.y += (y - this.y) * Math.min(1, dt * 3);
    m.position.set(s.x, this.y, -s.d); m.rotation.set(close * -0.12, Math.PI - s.dir, 0);
  }
}

// ------------------------------------------------------------------ the castaway
const SK = (c) => submerge(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }));
function limb(r0, r1, r2, l) { const p = [[0, r0 * 0.95], [r0 * 0.6, r0 * 0.78], [r0 * 0.93, r0 * 0.38], [r0, -0.03], [r1, -l * 0.38], [(r1 + r2) / 2, -l * 0.72], [r2, -l * 0.96], [r2 * 0.7, -l - 0.01], [0, -l - 0.018]]; return new THREE.LatheGeometry(p.reverse().map(([r, y]) => new THREE.Vector2(r, y)), 14); }
export class Castaway {
  constructor(scene) { this.root = new THREE.Group(); this.root.rotation.order = 'YXZ'; scene.add(this.root); this.ph = 0; this.swim = 0; this.build('m', 0); }
  /** who: 'm' man | 'f' woman. power: 0..1, grows with the strength upgrades. */
  build(who, power = 0) {
    const key = who + power.toFixed(2); if (this.key === key) return; this.key = key; this.root.clear();
    const f = who === 'f', skin = SK(f ? 0xd39b74 : 0xc98d66), hair = SK(f ? 0x2c1a10 : 0x3a2415), cloth = SK(f ? 0xd8643c : 0x3f6c8c), rope = SK(0xcdb98a), P = power, mesh = (g, m, par, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; par.add(o); return o; }, grp = (par, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); par.add(o); return o; };
    const ring = (list, sq) => { const g = new THREE.LatheGeometry(list.map(([r, y]) => new THREE.Vector2(r, y)), 22); g.scale(1, 1, sq); return g; };
    this.hips = grp(this.root, 0, 0, 0); const sh = (f ? 0.168 : 0.2) + P * 0.045, wa = f ? 0.118 : 0.142, hp = f ? 0.172 : 0.155;
    this.torso = grp(this.hips, 0, 0.02, 0);
    mesh(ring([[0, -0.1], [hp * 0.9, -0.08], [hp, 0.0], [wa, 0.17], [wa * 1.04, 0.23], [sh * 0.84, 0.36], [sh * 0.93, 0.44], [sh * 0.8, 0.5], [sh * 0.45, 0.535], [0.062, 0.555], [0.056, 0.63], [0, 0.63]], 0.64 + P * 0.06), skin, this.torso);
    if (f) mesh(ring([[wa * 1.06, 0.235], [sh * 0.89, 0.37], [sh * 0.9, 0.45], [sh * 0.7, 0.505]], 0.68), cloth, this.torso);
    mesh(ring([[hp * 0.7, -0.15], [hp * 1.06, -0.1], [hp * 1.07, 0.0], [hp * 0.93, 0.09]], 0.7), cloth, this.torso); mesh(new THREE.TorusGeometry(hp * 0.94, 0.011, 6, 24).rotateX(Math.PI / 2).scale(1, 1, 0.7), rope, this.torso, 0, 0.08, 0);
    this.head = grp(this.torso, 0, 0.62, 0); const hg = new THREE.SphereGeometry(0.108, 22, 18); hg.scale(0.88, 1.13, 1); mesh(hg, skin, this.head, 0, 0.1, 0.012); mesh(new THREE.ConeGeometry(0.018, 0.045, 8).rotateX(-0.3), skin, this.head, 0, 0.09, 0.12);
    const dark = SK(0x15100c); for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.0125, 8, 6), dark, this.head, s * 0.037, 0.115, 0.103); mesh(new THREE.SphereGeometry(0.022, 8, 6).scale(0.5, 1, 0.8), skin, this.head, s * 0.096, 0.095, 0); mesh(new THREE.BoxGeometry(0.036, 0.008, 0.012), hair, this.head, s * 0.037, 0.142, 0.103); } mesh(new THREE.SphereGeometry(0.02, 8, 6).scale(1, 0.28, 0.4), SK(0x8d4636), this.head, 0, 0.043, 0.108);
    const cap = new THREE.SphereGeometry(0.119, 22, 14, 0, 6.2832, 0, 1.75); cap.scale(0.92, 1.1, 1.02); cap.rotateX(-0.52); mesh(cap, hair, this.head, 0, 0.113, -0.006);
    if (f) { this.tail = grp(this.head, 0, 0.13, -0.1); mesh(new THREE.LatheGeometry([[0, 0], [0.036, -0.03], [0.046, -0.14], [0.03, -0.27], [0, -0.34]].reverse().map(([r, y]) => new THREE.Vector2(r, y)), 10), hair, this.tail); } else { this.tail = null; const beard = new THREE.SphereGeometry(0.1, 18, 10, 0, 6.2832, 1.75, 1.4); beard.scale(0.88, 1.12, 1.02); mesh(beard, hair, this.head, 0, 0.098, 0.016); }
    const ar = (f ? 0.041 : 0.048) + P * 0.022, lr = (f ? 0.076 : 0.074) + P * 0.014; this.arm = []; this.leg = [];
    for (const s of [-1, 1]) {
      const a = grp(this.torso, s * (sh * 0.93), 0.452, 0); mesh(limb(ar * 1.15, ar, ar * 0.76, 0.28), skin, a); const fo = grp(a, 0, -0.27, 0); mesh(limb(ar * 0.82, ar * 0.8, ar * 0.52, 0.25), skin, fo); mesh(new THREE.SphereGeometry(0.042, 10, 8).scale(0.6, 1.4, 1), skin, fo, 0, -0.29, 0); this.arm.push([a, fo]);
      const l = grp(this.hips, s * hp * 0.54, -0.06, 0); mesh(limb(lr * 1.08, lr, lr * 0.62, 0.43), skin, l); const shorts = f ? 0.1 : 0.27; mesh(new THREE.CylinderGeometry(lr * 1.16, lr * 1.13, shorts, 16, 1, true), cloth, l, 0, -shorts / 2 + 0.01, 0); const k = grp(l, 0, -0.42, 0); mesh(limb(lr * 0.66, lr * 0.7, lr * 0.4, 0.41), skin, k); mesh(new THREE.SphereGeometry(0.05, 10, 8).scale(0.8, 0.55, 1.9), skin, k, 0, -0.43, 0.045); this.leg.push([l, k]);
    }
    cloth.side = THREE.DoubleSide;
  }
  /** pose: 'stand' | 'swim'. v: speed in m/s */
  update(dt, pose, { v = 0, x, y, d, dir, sprint = false, fight = false, tired = false, t = 0 }) {
    const R = this.root, k = Math.min(1, dt * 7); this.swim += ((pose === 'swim' ? 1 : 0) - this.swim) * k; const s = this.swim;
    this.ph += dt * (fight ? 11 : 2.2 + v * 1.75) * (tired ? 0.7 : 1); const p = this.ph, mv = Math.min(1, v / 1.2) * (fight ? 0.4 : 1);
    R.position.set(x, s > 0.5 ? -0.13 + Math.sin(p) * 0.03 : y + 0.93, -d); R.scale.setScalar(s > 0.5 ? 1.28 : 1); R.rotation.set(s * (Math.PI / 2 - 0.1 - (1 - mv) * 0.45), Math.PI - dir, 0);
    this.torso.rotation.set(0, s * Math.sin(p) * 0.34 * mv, s * Math.sin(p) * 0.05 + (1 - s) * Math.sin(t * 1.4) * 0.008); this.head.rotation.set(-s * 0.75 + (1 - s) * (0.02 + Math.sin(t * 0.7) * 0.04), s * Math.max(0, Math.sin(p * 0.5)) * 0.5 * mv + (1 - s) * Math.sin(t * 0.4) * 0.35, 0);
    for (let i = 0; i < 2; i++) {
      const sg = i ? 1 : -1, a = p + i * Math.PI, [ua, fo] = this.arm[i], [th, kn] = this.leg[i];
      // crawl: one arm pulls under the body while the other flies over the water
      const crawl = a % 6.2832, tread = Math.sin(p * 1.2 + i * 2) * 0.5; ua.rotation.set(s * (mv > 0.15 ? crawl : -1.2 + tread), 0, sg * (s * (0.16 + (1 - mv) * 0.75) + (1 - s) * 0.13)); fo.rotation.set(s * -(0.35 + Math.max(0, Math.sin(a)) * 0.95) * mv - (1 - s) * 0.18, 0, 0);
      const kick = Math.sin(p * 2.4 + i * Math.PI) * (sprint ? 0.34 : 0.22); th.rotation.set(s * kick, 0, sg * (0.02 + s * 0.05 + (1 - mv) * s * 0.2)); kn.rotation.set(s * Math.max(0, -kick) * 1.1 + 0.03, 0, 0);
    }
    if (this.tail) this.tail.rotation.set(s * 1.1 + (1 - s) * 0.2 + Math.sin(p) * 0.1, 0, Math.sin(p * 0.9) * 0.14);
  }
}
/** Small pictures of each fish for the menus, taken from the real models. */
export function fishPictures(renderer, view) {
  const rt = new THREE.WebGLRenderTarget(256, 160, { samples: 4 }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1.6, 0.1, 20), out = {}, px = new Uint8Array(256 * 160 * 4); sc.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 2.6)); const l = new THREE.DirectionalLight(0xfff0d8, 3); l.position.set(1, 2, 2); sc.add(l); cam.position.set(3.3, 0.55, 0.3); cam.lookAt(0, 0, -0.06);
  const clear = renderer.getClearAlpha(); renderer.setClearAlpha(0);
  FISH.forEach((F, k) => {
    const m = new THREE.Mesh(view.sets[k].geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: THREE.DoubleSide })); m.rotation.y = 0.18; sc.add(m); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, 256, 160, px); sc.remove(m);
    const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d'), im = g.createImageData(256, 160); for (let y = 0; y < 160; y++) for (let x = 0; x < 256; x++) { const a = ((159 - y) * 256 + x) * 4, b = (y * 256 + x) * 4, al = px[a + 3] / 255 || 1; for (let j = 0; j < 3; j++) im.data[b + j] = 255 * Math.pow(Math.min(1, px[a + j] / 255 / al), 1 / 2.2); im.data[b + 3] = px[a + 3]; } g.putImageData(im, 0, 0); out[F.id] = c.toDataURL();
  }); renderer.setRenderTarget(null); renderer.setClearAlpha(clear); rt.dispose(); return out;
}
