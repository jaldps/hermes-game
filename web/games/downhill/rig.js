// The motorcycle: one rigidly skinned mesh and one material (a single draw call) posed every frame, with turning wheels, a steering
// fork, a swinging rear arm and working suspension. An invented machine, no real make. Three levels of detail share one buffer that
// all bikes use; what each part is made of (lacquer, metal, rubber, glass, lamp) travels with its points.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { R as VIEW } from './render.js';

// ------------------------------------------------------------------ rig builder
/** roughness, metalness, lacquer over it, kind (0 plain, 1 rubber, 2 brushed or cast metal, 3 rear lamp, 4 head lamp) */
const STUFF = { paint: [0.5, 0.0, 0.8, 0], dark: [0.62, 0.0, 0, 0], rubber: [0.9, 0.0, 0, 1], seat: [0.72, 0.0, 0, 1], steel: [0.28, 1, 0, 2], cast: [0.5, 1, 0, 2], chrome: [0.1, 1, 0, 0], gold: [0.3, 1, 0, 2], rim: [0.34, 0.55, 0.5, 0], glass: [0.06, 0.0, 1, 0], mirror: [0.04, 1, 0, 0], tail: [0.3, 0, 1, 3], head: [0.1, 0, 1, 4], plate: [0.5, 0, 0, 0] };
const PAL = ['frame', 'acc', 'fork', 'rim', 'caliper'];   // colours that change from bike to bike are numbers into a small list
class RigBuilder {
  constructor() { this.parts = []; }
  add(geo, bone, stuff, color, crease = 0) {
    let g = geo.index ? geo.toNonIndexed() : geo; if (crease) g = toCreasedNormals(g, crease);
    const n = g.attributes.position.count; if (!g.attributes.normal) g.computeVertexNormals();
    const pal = PAL.indexOf(color), c = new THREE.Color(pal < 0 ? color : '#ffffff'), col = new Float32Array(n * 4), m = new Float32Array(n * 4), b = new Float32Array(n).fill(bone), S = STUFF[stuff];
    for (let i = 0; i < n; i++) { col[i * 4] = c.r; col[i * 4 + 1] = c.g; col[i * 4 + 2] = c.b; col[i * 4 + 3] = pal; m.set(S, i * 4); }
    this.parts.push({ pos: g.attributes.position.array, nor: g.attributes.normal.array, col, m, b, n });
  }
}
const SHARED = {};
/** all levels of detail one after the other in one buffer; never thrown away */
function sharedGeometry(levels) {
  const parts = [], range = []; let N = 0; for (const rb of levels) { const from = N; for (const p of rb.parts) { parts.push(p); N += p.n; } range.push([from, N - from]); }
  const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 4), m = new Float32Array(N * 4), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4); let o = 0;
  for (const p of parts) { pos.set(p.pos, o * 3); nor.set(p.nor, o * 3); col.set(p.col, o * 4); m.set(p.m, o * 4); for (let i = 0; i < p.n; i++) { si[(o + i) * 4] = p.b[i]; sw[(o + i) * 4] = 1; } o += p.n; }
  const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['aCol', col, 4], ['aMat', m, 4], ['skinIndex', si, 4], ['skinWeight', sw, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, n));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.6, 0), 1.6); g.dispose = () => {}; return { g, range };
}
function bikeMaterial(paint, low) {
  const pal = [paint.frame, paint.acc, paint.fork, paint.rim, paint.acc === '#ffffff' ? '#1b1c1f' : paint.acc].map((c) => new THREE.Color(c));
  const m = low ? new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, envMapIntensity: 1.5 }) : new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.9 });
  m.userData.brake = { value: 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uPal = { value: pal }; sh.uniforms.uBrake = m.userData.brake;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCol, aMat; uniform vec3 uPal[5]; varying vec3 vC, vO; varying vec4 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vC = aCol.a < 0.0 ? aCol.rgb : uPal[int(aCol.a + 0.5)]; vM = aMat; int bi = int(skinIndex.x + 0.5); vO = position + vec3(0.0, bi == 1 || bi == 7 ? 0.79 : bi == 2 || bi == 3 ? 0.33 : 0.0, 0.0);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC, vO; varying vec4 vM; uniform float uBrake; float bh(vec3 p) { return fract(sin(dot(floor(p), vec3(12.99, 78.23, 37.7))) * 43758.5); } float bn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(bh(i), bh(i + vec3(1, 0, 0)), f.x), mix(bh(i + vec3(0, 1, 0)), bh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(bh(i + vec3(0, 0, 1)), bh(i + vec3(1, 0, 1)), f.x), mix(bh(i + vec3(0, 1, 1)), bh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }')
      .replace('#include <color_fragment>', `diffuseColor.rgb = vC; float kd = floor(vM.w + 0.5), dirt = bn(vO * 9.0) * 0.6 + bn(vO * 31.0) * 0.4, road = smoothstep(0.75, 0.05, vO.y) * smoothstep(0.42, 0.75, dirt);
        if (kd == 1.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.105, 0.09), 0.12 + 0.3 * dirt * dirt); else if (kd < 3.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.13, 0.1), road * 0.4);   // road dust low down`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vM.x + (kd == 2.0 ? (dirt - 0.5) * 0.35 : kd == 1.0 ? (dirt - 0.5) * 0.2 : 0.0) + (kd < 3.0 ? road * 0.35 : 0.0), 0.04, 1.0);')
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor = vM.y * (1.0 - road * 0.5)${low ? ' * 0.3' : ''};`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat = vM.z * (1.0 - road * 0.8);\n#endif')
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined(USE_ENVMAP) && defined(RE_IndirectDiffuse)\n iblIrradiance *= 0.3;\n#endif   // the open sky already lights it')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (kd == 3.0) totalEmissiveRadiance += vec3(1.0, 0.02, 0.008) * (1.3 + 4.5 * uBrake); else if (kd == 4.0) totalEmissiveRadiance += vec3(1.0, 0.9, 0.7) * 3.4;');
  };
  m.customProgramCacheKey = () => 'bike' + low; return m;
}

// ------------------------------------------------------------------ geometry helpers
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _up = V(0, 1, 0);
function tubeBetween(a, b, r0, r1 = r0, seg = 8) {
  const d = b.clone().sub(a); const L = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, L, seg, 1, false); g.translate(0, L / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(_up, d.normalize())); g.translate(a.x, a.y, a.z);
  return g;
}
// ------------------------------------------------------------------ MOTORCYCLE
export const BIKE = {
  RA: V(0, 0.34, -0.7), FA: V(0, 0.33, 0.76), HT: V(0, 0.99, 0.42), HB: V(0, 0.79, 0.505), wheelR: 0.335,
  seat: V(0, 0.83, -0.24), peg: V(0.19, 0.4, -0.2),
};
BIKE.axis = BIKE.HT.clone().sub(BIKE.HB).normalize();
BIKE.grip = [V(-0.37, 1.09, 0.27), V(0.37, 1.09, 0.27)];

/** a side view cut out and given a width, with soft edges. pts: [z, y], front at +z */
const slab = (pts, w, bevel = 0.03, seg = 3) => { const d = Math.max(0.004, w - bevel * 2); return new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))), { depth: d, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, steps: 1, curveSegments: 8 }).translate(0, 0, -d / 2).rotateY(-Math.PI / 2); };
const ball = (rx, ry, rz, x, y, z, tilt = 0, n = 16) => new THREE.SphereGeometry(1, n, Math.round(n * 0.7)).scale(rx, ry, rz).rotateX(tilt).translate(x, y, z);
const block = (w, h, d, x, y, z, tilt = 0) => new THREE.BoxGeometry(w, h, d).rotateX(tilt).translate(x, y, z);
const drum = (r, w, x, y, z, n = 18) => new THREE.CylinderGeometry(r, r, w, n).rotateZ(Math.PI / 2).translate(x, y, z);
const bent = (pts, r, n = 20, seg = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, seg);

const CREASE = 0.75;
function wheel(rb, bone, rear, lod) {
  const R = BIKE.wheelR, t = rear ? 0.088 : 0.062, n = [40, 24, 14][lod], r1 = R - t * 1.95;
  rb.add(new THREE.TorusGeometry(R - t, t, [10, 7, 5][lod], n).rotateY(Math.PI / 2).scale(rear ? 1.12 : 1.05, 1, 1), bone, 'rubber', '#1a1a1b');
  if (lod < 2) { const k = lod ? 12 : 24; for (let i = 0; i < k; i++) for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(t * 0.62, 0.006, 0.014).rotateZ(-s * 0.32).rotateY(s * 0.6).translate(s * t * 0.52, R - 0.001 - t * 0.13, 0).rotateX((i + (s > 0 ? 0.5 : 0)) / k * Math.PI * 2); rb.add(g, bone, 'rubber', '#060606'); } }   // tread
  rb.add(new THREE.TorusGeometry(r1, 0.02, lod ? 4 : 6, n).rotateY(Math.PI / 2).scale(rear ? 2.6 : 1.9, 1, 1), bone, 'rim', 'rim');
  for (let i = 0; i < 5; i++) for (const k of lod === 2 ? [0] : [-0.13, 0.13]) rb.add(new THREE.BoxGeometry(0.028, r1 - 0.04, lod === 2 ? 0.05 : 0.022).translate(0, (r1 + 0.04) / 2, 0).rotateX(i / 5 * Math.PI * 2 + k), bone, 'rim', 'rim');
  rb.add(drum(0.05, rear ? 0.16 : 0.13, 0, 0, 0, [18, 12, 6][lod]), bone, 'cast', '#8d929a'); if (lod === 2) return;
  for (const x of rear ? [-0.085] : [-0.07, 0.07]) { const q = lod ? 16 : 30; rb.add(new THREE.RingGeometry(0.083, 0.138, q, 1).rotateY(Math.PI / 2).translate(x + 0.003, 0, 0), bone, 'steel', '#c9ccd1'); rb.add(new THREE.RingGeometry(0.083, 0.138, q, 1).rotateY(-Math.PI / 2).translate(x - 0.003, 0, 0), bone, 'steel', '#c9ccd1');
    if (!lod) for (let i = 0; i < 20; i++) rb.add(new THREE.CylinderGeometry(0.0045, 0.0045, 0.0075, 5).rotateZ(Math.PI / 2).translate(x, 0.098 + (i % 2) * 0.022, 0).rotateX(i / 20 * 6.2832), bone, 'dark', '#101113'); rb.add(drum(0.084, 0.01, x, 0, 0, lod ? 10 : 18), bone, 'gold', '#8a6a2c'); }
  if (rear) rb.add(drum(0.105, 0.012, 0.09, 0, 0, lod ? 14 : 24), bone, 'gold', '#b08a3a');   // sprocket
}
/** the same machine drawn with fewer and fewer pieces: 0 close, 1 beside you, 2 further off and for the shadow */
function shape(lod) {
  const rb = new RigBuilder(), B = BIKE, DARK = '#1b1c1f', STEEL = '#c4c8ce', IRON = '#6a6e75', full = lod === 0, mid = lod < 2, q = (a, b, c) => [a, b, c][lod], bev = q(5, 2, 1), tube = (pts, r, n, seg) => bent(pts, r, q(n, Math.ceil(n / 2), Math.ceil(n / 4)), q(seg, 5, 3));
  // engine: a leaning twin with fins, side covers and a sump
  rb.add(slab([[-0.2, 0.3], [0.26, 0.27], [0.33, 0.42], [0.2, 0.52], [-0.2, 0.52]], 0.3, 0.035, q(3, 1, 1)), 0, 'cast', '#3a3d42', CREASE);
  for (let i = 0; i < q(7, 4, 1); i++) { const w = full ? i : i * 1.9; rb.add(new THREE.BoxGeometry(0.29 - (w % 2 < 1 ? 0 : 0.05), q(0.016, 0.03, 0.18), 0.23).translate(0, 0.52 + w * 0.026 + (lod === 2 ? 0.08 : 0), 0).rotateX(0.16).translate(0, 0, 0.03), 0, 'cast', i % 2 ? '#2c2e33' : IRON); }
  if (mid) rb.add(block(0.2, 0.17, 0.17, 0, 0.6, 0.12, 0.16), 0, 'cast', '#26282c'); rb.add(slab([[0.02, 0.7], [0.0, 0.745], [0.25, 0.79], [0.27, 0.74]], 0.27, 0.014, 1), 0, 'cast', STEEL, CREASE);
  for (const s of [-1, 1]) { rb.add(drum(0.1, 0.03, s * 0.165, 0.41, 0.06, q(26, 14, 8)), 0, 'cast', '#9a9ea5'); if (mid) { rb.add(drum(0.066, 0.034, s * 0.168, 0.41, 0.06, q(20, 12, 6)), 0, 'paint', 'acc'); rb.add(drum(0.075, 0.03, s * 0.158, 0.42, -0.13, q(20, 12, 6)), 0, 'cast', '#7d828a'); } if (full) for (let k = 0; k < 7; k++) rb.add(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 6).rotateZ(Math.PI / 2).translate(s * 0.182, 0.41 + Math.sin(k * 0.898) * 0.085, 0.06 + Math.cos(k * 0.898) * 0.085), 0, 'steel', '#d0d3d8'); }
  // frame tubes, radiator and the arm's pivot
  for (const s of [-1, 1]) {
    rb.add(tube([V(s * 0.05, 0.92, 0.4), V(s * 0.15, 0.78, 0.2), V(s * 0.155, 0.7, -0.08), V(s * 0.13, 0.44, -0.23)], 0.024, 18, 8), 0, 'paint', 'frame');
    rb.add(tube([V(s * 0.05, 0.82, 0.45), V(s * 0.13, 0.55, 0.36), V(s * 0.12, 0.29, 0.22)], 0.017, 12, 7), 0, 'paint', 'frame');
    rb.add(tubeBetween(V(s * 0.12, 0.7, -0.16), V(s * 0.07, 0.86, -0.66), 0.014, 0.014, q(8, 5, 3)), 0, 'paint', 'frame');
  }
  rb.add(block(0.27, 0.23, 0.045, 0, 0.62, 0.4, -0.18), 0, 'dark', '#141517'); if (mid) for (let i = 0; i < q(10, 4, 0); i++) { const w = full ? i : i * 2.4; rb.add(block(0.25, 0.005, 0.05, 0, 0.53 + w * 0.02, 0.4 + (0.09 - w * 0.02) * 0.18, -0.18), 0, 'cast', IRON); } if (full) for (const s of [-1, 1]) rb.add(block(0.02, 0.25, 0.055, s * 0.142, 0.62, 0.4, -0.18), 0, 'cast', '#8b8f96');
  if (mid) rb.add(drum(0.03, 0.27, 0, 0.44, -0.22, q(14, 8, 6)), 0, 'steel', IRON);
  // tank, stripe, side panels, seat and tail
  const TANK = [[0.33, 0.84], [0.35, 0.91], [0.33, 0.97], [0.26, 1.01], [0.16, 1.03], [0.06, 1.015], [-0.03, 0.965], [-0.09, 0.9], [-0.12, 0.81], [0.1, 0.78]];
  rb.add(slab(TANK, 0.28, 0.09, q(7, 3, 1)).scale(1, 1, 1), 0, 'paint', 'frame', 1.0); if (mid) rb.add(slab(TANK.map(([z, y]) => [z * 1.01, y + 0.004]), 0.075, 0.03, q(3, 1, 1)), 0, 'paint', 'acc', 1.0);
  if (mid) { rb.add(new THREE.CylinderGeometry(0.036, 0.04, 0.02, q(20, 10, 6)).translate(0, 1.118, 0.17), 0, 'steel', STEEL); if (full) rb.add(new THREE.CylinderGeometry(0.016, 0.016, 0.024, 10).translate(0, 1.119, 0.17), 0, 'dark', DARK); }   // filler cap
  for (const s of [-1, 1]) {
    rb.add(slab([[0.35, 0.7], [0.46, 0.86], [0.24, 0.84], [0.1, 0.74]], 0.03, 0.012, q(3, 1, 1)).translate(s * 0.165, 0, 0), 0, 'paint', 'acc', CREASE); rb.add(slab([[-0.08, 0.6], [-0.1, 0.77], [-0.42, 0.8], [-0.3, 0.68]], 0.025, 0.01, q(3, 1, 1)).translate(s * 0.125, 0, 0), 0, 'paint', 'frame', CREASE);
    if (full) rb.add(ball(0.012, 0.09, 0.13, s * 0.139, 0.9, 0.04, 0.25, 12), 0, 'rubber', '#141414');   // knee pads
  }
  rb.add(slab([[-0.04, 0.83], [-0.1, 0.8], [-0.52, 0.83], [-0.6, 0.9], [-0.42, 0.885], [-0.26, 0.85]], 0.23, 0.035, q(4, 2, 1)), 0, 'seat', '#1a1a1c', 1.0); if (full) for (const z of [-0.16, -0.24, -0.32, -0.4]) rb.add(block(0.235, 0.004, 0.006, 0, 0.893 + (z < -0.36 ? 0.02 : z < -0.28 ? 0.006 : 0), z), 0, 'seat', '#3a3a3d');
  rb.add(slab([[-0.5, 0.82], [-0.52, 0.94], [-0.66, 0.985], [-0.9, 0.985], [-0.72, 0.87]], 0.17, 0.045, q(4, 2, 1)), 0, 'paint', 'frame', 1.0); if (mid) rb.add(slab([[-0.56, 0.95], [-0.68, 0.992], [-0.88, 0.992], [-0.72, 0.945]], 0.05, 0.02, q(2, 1, 1)), 0, 'paint', 'acc', 1.0);
  rb.add(block(0.15, 0.04, 0.03, 0, 0.955, -0.948), 0, 'dark', '#0d0d0e'); rb.add(block(0.13, 0.026, 0.03, 0, 0.955, -0.954), 0, 'tail', '#c01810');
  rb.add(slab([[-0.8, 0.9], [-0.87, 0.91], [-1.045, 0.76], [-1.02, 0.745]], 0.08, 0.008, 1), 0, 'dark', DARK); rb.add(block(0.15, 0.1, 0.006, 0, 0.79, -1.055, 0.3), 0, 'plate', '#cfccbe'); if (full) for (let k = 0; k < 5; k++) rb.add(block(k % 2 ? 0.012 : 0.016, 0.045, 0.007, -0.048 + k * 0.024, 0.79, -1.057, 0.3), 0, 'dark', '#22242a');
  if (mid) for (const s of [-1, 1]) { rb.add(tubeBetween(V(s * 0.06, 0.9, -0.84), V(s * 0.14, 0.895, -0.86), 0.006, 0.006, 5), 0, 'dark', DARK); rb.add(ball(0.022, 0.016, 0.018, s * 0.15, 0.895, -0.862, 0, q(10, 6, 5)), 0, 'glass', '#d86a10'); }   // indicators
  // exhaust: two pipes down the front, one fat can on the right
  for (const s of mid ? [-1, 1] : [-1]) rb.add(tube([V(s * 0.07, 0.66, 0.2), V(s * 0.08, 0.6, 0.36), V(s * 0.08, 0.36, 0.36), V(s * 0.05, 0.25, 0.18), V(-0.08, 0.25, -0.06), V(-0.15, 0.33, -0.26)], 0.021, 24, 8), 0, 'steel', '#b59270');
  rb.add(tubeBetween(V(-0.15, 0.33, -0.25), V(-0.195, 0.5, -0.52), 0.026, 0.05, q(14, 8, 5)), 0, 'steel', '#b8a48c'); rb.add(tubeBetween(V(-0.195, 0.5, -0.52), V(-0.225, 0.66, -0.84), 0.056, 0.056, q(20, 10, 6)), 0, 'steel', '#a9adb4'); rb.add(tubeBetween(V(-0.225, 0.66, -0.84), V(-0.23, 0.68, -0.88), 0.057, 0.036, q(20, 10, 6)), 0, 'dark', '#121213'); if (mid) rb.add(tubeBetween(V(-0.2035, 0.53, -0.58), V(-0.2055, 0.542, -0.605), 0.0585, 0.0585, q(20, 10, 6)), 0, 'chrome', '#e0e2e6');
  // pegs with their hangers, chain
  if (mid) { for (const s of [-1, 1]) { rb.add(tubeBetween(V(s * 0.13, 0.5, -0.26), V(s * 0.145, 0.4, -0.2), 0.016, 0.016, q(8, 5, 3)), 0, 'cast', IRON); rb.add(drum(0.017, 0.1, s * 0.19, 0.39, -0.2, q(10, 6, 4)), 0, 'rubber', DARK); }
    for (const y of [0.05, -0.06]) rb.add(tubeBetween(V(0.1, 0.42 + y, -0.14), V(0.1, B.RA.y + y * 1.6, B.RA.z), 0.009, 0.009, 4), 8, 'steel', '#6a6252'); }
  // swinging arm (bone 8) with a rear mudguard, and the shock
  for (const s of [-1, 1]) { rb.add(tubeBetween(V(s * 0.12, 0.44, -0.22), V(s * 0.115, B.RA.y, B.RA.z - 0.02), 0.034, 0.026, q(8, 6, 4)), 8, 'rim', 'fork'); if (mid) rb.add(drum(0.032, 0.03, s * 0.125, B.RA.y, B.RA.z, q(12, 8, 5)), 8, 'steel', STEEL); }
  rb.add(new THREE.TorusGeometry(0.36, 0.05, q(6, 4, 3), q(16, 8, 5), 1.15).scale(1, 1, 1.5).rotateY(Math.PI / 2).rotateX(0.35).translate(0, B.RA.y, B.RA.z), 8, 'dark', DARK);
  if (mid) { rb.add(tubeBetween(V(0, 0.74, -0.2), V(0, 0.47, -0.34), 0.022, 0.022, q(10, 6, 4)), 0, 'steel', '#8a8e95'); const k = new THREE.Quaternion().setFromUnitVectors(_up, V(0, -0.27, -0.14).normalize()), coil = [], cn = q(40, 20, 0), turns = q(6, 5, 0); for (let i = 0; i <= cn; i++) { const t = i / cn, a = t * Math.PI * 2 * turns; coil.push(V(Math.cos(a) * 0.045, t * 0.27, Math.sin(a) * 0.045).applyQuaternion(k).add(V(0, 0.73, -0.205))); } rb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), q(64, 26, 0), 0.009, q(5, 3, 3)), 0, 'paint', 'acc'); }
  // steering (bone 1, drawn from HB): fork, clamps, bars, headlight in a small cowl; the lower legs (bone 7) slide
  const P = B.HB, ax = B.axis, rel = (v) => v.clone().sub(P), on = (g) => g.translate(-P.x, -P.y, -P.z), FAr = rel(B.FA), tilt = new THREE.Quaternion().setFromUnitVectors(_up, ax);
  for (const k of [B.HT.clone().addScaledVector(ax, 0.02), B.HB]) { const g = new THREE.BoxGeometry(0.25, 0.035, 0.07).applyQuaternion(tilt), r = rel(k); rb.add(g.translate(r.x, r.y, r.z), 1, 'cast', '#3a3c40'); }
  for (const x of [-0.105, 0.105]) { const top = rel(B.HT.clone().addScaledVector(ax, 0.05)).add(V(x, 0, 0)), end = FAr.clone().add(V(x, 0, 0)), m = end.clone().addScaledVector(ax, 0.34); rb.add(tubeBetween(top, m.clone().addScaledVector(ax, -0.04), 0.026, 0.026, q(16, 8, 4)), 1, 'gold', '#c79a3c'); rb.add(tubeBetween(m, end.clone().addScaledVector(ax, -0.03), 0.034, 0.03, q(16, 8, 4)), 7, 'rim', 'fork'); if (mid) rb.add(block(0.034, 0.09, 0.05, end.x + Math.sign(x) * -0.02, end.y + 0.1, end.z - 0.09), 7, 'paint', 'caliper'); }
  rb.add(new THREE.TorusGeometry(0.36, 0.046, q(7, 4, 3), q(20, 9, 5), 1.55).scale(1, 1, 1.5).rotateY(Math.PI / 2).rotateX(0.5).translate(FAr.x, FAr.y, FAr.z), 7, 'paint', 'frame');   // front mudguard
  const bar = [V(-0.41, 1.1, 0.24), V(-0.24, 1.085, 0.31), V(-0.09, 1.045, 0.37), V(0.09, 1.045, 0.37), V(0.24, 1.085, 0.31), V(0.41, 1.1, 0.24)].map(rel); rb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bar), q(24, 12, 6), 0.013, q(8, 5, 3)), 1, 'cast', '#55585e');
  for (const s of [-1, 1]) {
    rb.add(tubeBetween(rel(V(s * 0.3, 1.092, 0.29)), rel(V(s * 0.425, 1.1, 0.235)), 0.02, 0.02, q(12, 7, 4)), 1, 'rubber', '#101012'); if (mid) rb.add(tubeBetween(rel(V(s * 0.27, 1.09, 0.33)), rel(V(s * 0.4, 1.09, 0.31)), 0.007, 0.006, 5), 1, 'steel', STEEL);
    if (mid) rb.add(tubeBetween(rel(V(s * 0.25, 1.09, 0.31)), rel(V(s * 0.33, 1.25, 0.33)), 0.007, 0.007, 5), 1, 'dark', DARK); rb.add(on(ball(0.06, 0.036, 0.014, s * 0.35, 1.265, 0.33, 0, q(16, 9, 6))), 1, 'dark', DARK); if (mid) rb.add(on(ball(0.053, 0.03, 0.008, s * 0.35, 1.265, 0.32, 0, q(16, 9, 5))), 1, 'mirror', '#dfe8ee');
    if (full) rb.add(tube([V(s * 0.27, 1.085, 0.33), V(s * 0.17, 1.0, 0.46), V(s * 0.12, 0.8, 0.52), V(s * 0.11, 0.5, 0.64)].map(rel), 0.005, 12, 4), 1, 'rubber', '#0c0c0d');   // brake hoses
  }
  rb.add(on(slab([[0.44, 0.88], [0.5, 0.83], [0.58, 0.83], [0.625, 0.87], [0.63, 0.96], [0.58, 1.05], [0.5, 1.13], [0.43, 1.06]], 0.2, 0.06, bev)), 1, 'paint', 'frame', 1.0); rb.add(on(new THREE.TorusGeometry(0.078, 0.014, q(8, 5, 3), q(24, 12, 7)).translate(0, 0.92, 0.694)), 1, 'chrome', '#d5d8dc'); rb.add(on(ball(0.074, 0.074, 0.022, 0, 0.92, 0.69, 0, q(18, 10, 6))), 1, 'head', '#fff2d4');
  rb.add(on(slab([[0.53, 1.12], [0.55, 1.13], [0.44, 1.27], [0.425, 1.265]], 0.17, 0.006, 1)), 1, 'glass', '#1a242b', 0.5);   // little screen
  if (full) { rb.add(on(drum(0.045, 0.002, 0, 0, 0, 18).rotateZ(Math.PI / 2).rotateX(-0.9).translate(0, 1.085, 0.4)), 1, 'glass', '#0b0e12'); rb.add(on(new THREE.TorusGeometry(0.046, 0.006, 6, 20).rotateX(Math.PI / 2 - 0.9).translate(0, 1.086, 0.4)), 1, 'chrome', '#c8ccd2'); }   // dial
  wheel(rb, 2, false, lod); wheel(rb, 3, true, lod); return rb;
}
const _w = new THREE.Vector3();
export function buildBike(paint, quality = 'high') {
  const low = quality === 'low', S = (SHARED.bike ??= sharedGeometry([shape(0), shape(1), shape(2)])), mat = bikeMaterial(paint, low), mesh = new THREE.SkinnedMesh(S.g, mat), bones = [];
  for (let i = 0; i < 9; i++) { const b = new THREE.Bone(); bones.push(b); mesh.add(b); } mesh.bind(new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), new THREE.Matrix4());
  mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'bike';
  const draw = (k) => S.g.setDrawRange(S.range[k][0], S.range[k][1]);   // the buffer is shared, so each bike chooses its part just before it is drawn
  mesh.onBeforeRender = (r, s, cam) => { const d = _w.setFromMatrixPosition(mesh.matrixWorld).distanceToSquared(cam.position), z = cam.projectionMatrix.elements[5] / 1.88; draw(d < (low ? 9 : 34) * z * z ? (low ? 1 : 0) : d < (low ? 64 : 200) * z * z ? 1 : 2); };
  mesh.onBeforeShadow = () => draw(VIEW.closeUp ? 1 : 2);
  return { mesh, bones, mats: [mat], tris: S.range.map((r) => r[1] / 3) };
}

const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _v = new THREE.Vector3(), _xAxis = V(1, 0, 0);
/** where the rear wheel swings around */
const PIVOT = V(0, 0.44, -0.22), ARM_L = BIKE.RA.clone().sub(PIVOT);
/** front / rear: how far each wheel sits above (+) or below (-) its place in the drawing, in metres. The frame stays put here; the caller moves the whole bike. */
export function poseBike(bike, steer, spinF, spinR, front = 0, rear = 0) {
  const b = bike.bones, B = BIKE;
  _qa.setFromAxisAngle(B.axis, steer);
  b[1].position.copy(B.HB); b[1].quaternion.copy(_qa);
  b[7].position.copy(B.HB).addScaledVector(B.axis, front); b[7].quaternion.copy(_qa);
  _v.copy(B.FA).sub(B.HB).applyQuaternion(_qa).add(b[7].position); b[2].position.copy(_v);
  _qb.setFromAxisAngle(_xAxis, spinF); b[2].quaternion.copy(_qa).multiply(_qb);
  b[8].quaternion.setFromAxisAngle(_xAxis, Math.asin(Math.max(-0.6, Math.min(0.6, rear / 0.49)))); b[8].position.copy(PIVOT).applyQuaternion(b[8].quaternion).negate().add(PIVOT);
  b[3].position.copy(ARM_L).applyQuaternion(b[8].quaternion).add(PIVOT); b[3].quaternion.setFromAxisAngle(_xAxis, spinR);
}
/** where a foot rests; the ball of the foot sits on the peg */
export function pegPos(side, out) { return out.set(side * (BIKE.peg.x + 0.02), BIKE.peg.y + 0.02, BIKE.peg.z); }
export function gripPos(steer, side, out) { _qa.setFromAxisAngle(BIKE.axis, steer); return out.copy(BIKE.grip[side > 0 ? 1 : 0]).sub(BIKE.HB).applyQuaternion(_qa).add(BIKE.HB); }
