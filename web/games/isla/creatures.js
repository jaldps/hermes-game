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
  if (id === 'squid') {
    const back = [0.72, 0.3, 0.42], side = [0.95, 0.78, 0.82], arms = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, l = i % 4 ? 0.26 : 0.42; arms.push(fin([[-0.016, 0], [0.016, 0], [0.012, -l * 0.6], [0.03, -l], [-0.012, -l * 0.7]], side, a, [Math.sin(a) * 0.035, Math.cos(a) * 0.035, -0.16], 0.012, back)); }
    return join([body((t) => { const k = t < 0.5 ? Math.pow(Math.sin(t / 0.5 * 1.57), 0.75) : t < 0.58 ? 0.72 : 0.66 * Math.max(0.05, 1 - (t - 0.58) * 9); return [0.1 * k, 0.09 * k]; }, (t, u) => mix(side, back, u * 0.6 + 0.4 + Math.sin(t * 70) * Math.sin(u * 9) * 0.35)), fin([[0, 0.48], [0.2, 0.34], [0.03, 0.18]], back, 1.57, [0, 0, 0], 0.012, side), fin([[0, 0.48], [0.2, 0.34], [0.03, 0.18]], back, -1.57, [0, 0, 0], 0.012, side), ...arms, ...eyes(0.062, 0.02, -0.07, 0.03)]);
  }
  const back = [0.2, 0.15, 0.09], side = [0.5, 0.38, 0.22]; return join([body((t) => { const [w, h] = fishProfile(0.155, 0.2, 0.24)(t); return [w, h]; }, (t, u) => { const spot = Math.sin(t * 41) * Math.sin(u * 7 + t * 23) > 0.35 ? 0.55 : 0; return mix(mix(side, back, (u + 0.3) * 1.3), [0.88, 0.76, 0.5], spot + (u < -0.5 ? 0.45 : 0)); }, 30, 20), fin([[0.06, -0.4], [0.17, -0.58], [0.1, -0.66], [0, -0.68], [-0.1, -0.66], [-0.17, -0.58], [-0.06, -0.4]], [0.35, 0.26, 0.15], 0, [0, 0, 0], 0.02, [0.15, 0.1, 0.06]), fin([[0.16, 0.22], [0.31, 0.14], [0.27, -0.1], [0.3, -0.28], [0.1, -0.34]], [0.35, 0.26, 0.15], 0, [0, 0, 0], 0.02, [0.15, 0.1, 0.06]), fin([[-0.12, -0.15], [-0.25, -0.24], [-0.1, -0.33]], [0.35, 0.26, 0.15]), ...pect([0.55, 0.42, 0.25], -0.05, 0.2, 0.22), ...eyes(0.105, 0.07, 0.35, 0.028)]);
}
const WIGGLE = (amp, freq) => `float tl=clamp(.32-position.z,0.,1.); float ph=uTime*${freq.toFixed(1)}-position.z*5.+float(gl_InstanceID)*1.9; transformed.x+=sin(ph)*${amp.toFixed(3)}*tl*tl;`;
export const FISH_SCALE = 2.2;      // drawn bigger than real so they read on a phone
export class FishView {
  constructor(scene, sim) {
    this.sets = FISH.map((F, k) => { const g = speciesGeometry(F.id), m = submerge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.12, side: THREE.DoubleSide }), WIGGLE(F.night ? 0.12 : 0.34, 9 - k * 1.5)); if (F.night) { m.emissive = new THREE.Color(0x2fb8ff); m.emissiveIntensity = 0.75; } const im = new THREE.InstancedMesh(g, m, F.n + 1); im.castShadow = true; im.frustumCulled = false; scene.add(im); return im; });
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
/** Wood that floats in: worth the detour, easy to see. */
export class Driftwood {
  constructor(scene) { const paint = (t, u) => mix([0.34, 0.22, 0.13], [0.72, 0.55, 0.36], u * 0.5 + 0.5 + Math.sin(t * 60) * 0.12), g = join([body((t) => { const k = 0.8 + Math.sin(t * 17) * 0.12; return [0.075 * k, 0.075 * k, Math.sin(t * 5) * 0.03]; }, paint, 16, 8), fin([[0, 0.02], [0.24, -0.1], [0.25, -0.13], [0, -0.06]], [0.5, 0.36, 0.22], 0.7, [0, 0, 0.1], 0.03)]); const m = submerge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide })); this.im = new THREE.InstancedMesh(g, m, 24); this.im.castShadow = true; this.im.frustumCulled = false; scene.add(this.im); this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3(1.5, 1.5, 1.5); }
  update(sim, t) { let n = 0; for (const w of sim.wood) if (w.gone <= 0) this.im.setMatrixAt(n++, this.M.compose(this.P.set(w.x, 0.03 + Math.sin(t * 1.3 + w.rot * 5) * 0.04, -w.d), this.Q.setFromEuler(this.E.set(Math.sin(t + w.rot) * 0.06, w.rot, Math.sin(t * 0.8 + w.rot) * 0.1)), this.S)); this.im.count = n; this.im.instanceMatrix.needsUpdate = true; }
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
