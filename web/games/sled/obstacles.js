// How obstacles, coins and power-ups look: instanced models drawn for the contents of Field (field.js).
import * as THREE from 'three';
import { Builder, G, Prefab, paint } from './geom.js';
import { M } from './materials.js';
import { curved } from './render.js';
import { Field, KINDS, CART_L, CART_TOP } from './field.js';
import { pine, porch, parcel } from './prefabs.js';
import { TRACK_HALF } from './config.js';
const DOOR_X = TRACK_HALF + 2.45, TURN = 0.85;      // turned so the open door faces whoever comes

const SNOW = '#ffffff', IRON = '#2b2f3a';
// ---------- obstacle art ----------
function artLow() {
  const B = new Builder();
  for (const s of [-1, 1]) { B.add('paint', G.box(0.16, 1.08, 0.16), '#7a2a22', [s * 0.86, 0.54, 0]); B.add('snowV', G.rbox(0.26, 0.14, 0.26, 0.06), SNOW, [s * 0.86, 1.12, 0]); B.add('paint', G.box(0.34, 0.08, 0.5), '#5a1f18', [s * 0.86, 0.04, 0]); }
  B.add('stripes', G.box(1.86, 0.3, 0.1), '#fff', [0, 0.84, 0], [0, 0, 0], [1, 1, 1], [3, 1]);
  B.add('stripes', G.box(1.86, 0.22, 0.1), '#fff', [0, 0.42, 0], [0, 0, 0], [1, 1, 1], [3, 1]);
  B.add('snowV', G.rbox(1.7, 0.1, 0.16, 0.04), SNOW, [0, 1.02, 0]);
  B.add('lamp', G.cyl(0.08, 0.07, 0.18, 6), '#fff', [-0.86, 1.3, 0]); B.add('metal', G.cone(0.12, 0.12, 6), IRON, [-0.86, 1.45, 0]);
  B.add('gloss', G.cyl(0.18, 0.18, 0.04, 16), '#ffd23f', [0, 0.84, 0.07], [Math.PI / 2, 0, 0]);
  B.add('gloss', G.box(0.06, 0.2, 0.02), '#d42a2a', [0, 0.84, 0.095]);
  return B.build();
}
function artLog() {
  const B = new Builder();
  B.add('bark', G.cyl(0.43, 0.46, 1.95, 12), '#9a6a44', [0, 0.43, 0], [0, 0, Math.PI / 2], [1, 1, 1], [3, 1]);
  for (const s of [-1, 1]) { B.add('paint', G.cyl(0.38, 0.38, 0.02, 14), '#e7c99a', [s * 0.99, 0.43, 0], [0, 0, Math.PI / 2]); B.add('paint', G.cyl(0.22, 0.22, 0.025, 12), '#c9a06a', [s * 0.99, 0.43, 0], [0, 0, Math.PI / 2]); }
  B.add('snowV', G.rbox(1.8, 0.2, 0.55, 0.09), SNOW, [0, 0.86, 0]);
  B.add('bark', G.cyl(0.08, 0.08, 1.1, 6), '#6b4329', [0.6, 0.3, 0.35], [0.4, 0, 0.2]);
  B.add('pine', G.cone(0.18, 0.4, 6), '#2f7a52', [-0.45, 0.95, 0.1], [0, 0, 1.2]);
  return B.build();
}
function artHigh() {
  const B = new Builder();
  for (const s of [-1, 1]) { B.add('stripes', G.cyl(0.11, 0.11, 3.0, 12), '#fff', [s * 0.96, 1.5, 0], [0, 0, 0], [1, 1, 1], [1, 6]); B.add('gloss', G.sph(0.16, 10, 8), '#ffd23f', [s * 0.96, 3.08, 0]); }
  B.add('banner', G.box(1.86, 0.95, 0.06), '#fff', [0, 1.82, 0]);
  B.add('pine', G.cyl(0.13, 0.13, 2.0, 8), '#2c6a3e', [0, 2.38, 0], [0, 0, Math.PI / 2]);
  B.add('snowV', G.rbox(1.95, 0.1, 0.22, 0.04), SNOW, [0, 2.5, 0]);
  for (let i = -2; i <= 2; i++) { B.add('metal', G.sph(0.09, 8, 6), '#ffc93a', [i * 0.38, 1.27, 0.04]); B.add('metal', G.cyl(0.01, 0.01, 0.1, 4), '#333', [i * 0.38, 1.33, 0.04]); }
  for (let i = -3; i <= 3; i++) B.add('gloss', G.sph(0.06, 6, 5), ['#d42a2a', '#ffd23f', '#2e8bd6'][(i + 3) % 3], [i * 0.27, 2.32, 0.13]);
  B.add('lamp', G.sph(0.14, 10, 8), '#fff', [0, 2.75, 0]);
  return B.build();
}
function artSnowman() {
  const B = new Builder();
  B.add('snowO', G.sph(0.78, 18, 14), SNOW, [0, 0.66, 0]); B.add('snowO', G.sph(0.56, 18, 14), SNOW, [0, 1.68, 0]); B.add('snowO', G.sph(0.4, 16, 12), SNOW, [0, 2.42, 0]);
  B.add('gloss', G.cone(0.08, 0.45, 8), '#ff7a1a', [0, 2.42, 0.45], [Math.PI / 2, 0, 0]);
  B.add('gloss', G.cyl(0.29, 0.29, 0.42, 14), '#1d1f2b', [0, 2.88, 0]); B.add('gloss', G.cyl(0.45, 0.45, 0.05, 16), '#1d1f2b', [0, 2.69, 0]); B.add('gloss', G.cyl(0.31, 0.31, 0.12, 14), '#ffc93a', [0, 2.74, 0]);
  for (const x of [-0.13, 0.13]) B.add('gloss', G.sph(0.05, 6, 5), '#111', [x, 2.52, 0.35]);
  for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3; B.add('gloss', G.sph(0.03, 5, 4), '#111', [Math.sin(a) * 0.22, 2.3 - Math.cos(a) * 0.08 + 0.05, 0.37]); }
  for (let i = 0; i < 3; i++) B.add('gloss', G.sph(0.055, 6, 5), '#222', [0, 1.95 - i * 0.25, 0.52 - Math.abs(i - 1) * 0.02]);
  B.add('paint', G.tor(0.44, 0.15, 8, 18), '#e2352f', [0, 2.1, 0], [Math.PI / 2, 0, 0]);
  B.add('paint', G.box(0.26, 0.7, 0.08), '#e2352f', [0.25, 1.75, 0.44], [0.2, 0, 0.15]);
  for (const s of [-1, 1]) B.add('bark', G.cyl(0.05, 0.04, 1.1, 5), '#4a2c1a', [s * 0.85, 1.95, 0], [0, 0, s * -1.0]);
  return B.build();
}
function artIce() {
  const B = new Builder();
  // blocks cut from the river: clear ice inside dark blue edges, strapped with a red band so they read on white snow
  const edge = (x, y, s, r) => { const h = s / 2; for (const a of [-h, h]) for (const b of [-h, h]) { const c = Math.cos(r), n = Math.sin(r), at = (X, Z) => [x + X * c + Z * n, -X * n + Z * c]; let q = at(a, b); B.add('paint', G.box(0.07, s, 0.07), '#1f5f9e', [q[0], y, q[1]], [0, r, 0]); q = at(0, b); B.add('paint', G.box(s, 0.07, 0.07), '#1f5f9e', [q[0], y + a, q[1]], [0, r, 0]); } };
  for (const [x, y, s, r] of [[-0.45, 0.45, 0.9, 0.1], [0.45, 0.45, 0.9, -0.08], [0, 1.32, 0.85, 0.3]]) { B.add('ice', G.rbox(s, s, s, 0.08), '#fff', [x, y, 0], [0, r, 0]); edge(x, y, s, r); }
  B.add('paint', G.box(1.9, 0.16, 0.96), '#d8312e', [0, 0.46, 0]);
  B.add('snowO', G.rbox(0.8, 0.14, 0.8, 0.06), SNOW, [0, 1.8, 0], [0, 0.3, 0]);
  return B.build();
}
/** a felled trunk that rolls: modelled around its own axis, with stubs and snow so the turning shows */
function artRoll() {
  const B = new Builder();
  B.add('bark', G.cyl(0.45, 0.47, 1.9, 12), '#a06a40', [0, 0, 0], [0, 0, Math.PI / 2], [1, 1, 1], [3, 1]);
  for (const s of [-1, 1]) { B.add('paint', G.cyl(0.4, 0.4, 0.03, 14), '#f0d3a2', [s * 0.96, 0, 0], [0, 0, Math.PI / 2]); B.add('paint', G.cyl(0.26, 0.26, 0.035, 12), '#c48f56', [s * 0.965, 0, 0], [0, 0, Math.PI / 2]); B.add('paint', G.cyl(0.1, 0.1, 0.04, 8), '#8a5a34', [s * 0.97, 0, 0], [0, 0, Math.PI / 2]); B.add('paint', G.cyl(0.485, 0.485, 0.13, 14), '#d8312e', [s * 0.55, 0, 0], [0, 0, Math.PI / 2]); }
  for (const [x, a] of [[-0.2, 0.3], [0.25, 2.5], [0, 4.4]]) B.add('bark', G.cyl(0.07, 0.09, 0.3, 6), '#6b4329', [x, Math.cos(a) * 0.5, Math.sin(a) * 0.5], [a, 0, 0]);
  for (const [x, a, w] of [[0.12, 1.3, 0.3], [-0.22, 1.7, 0.2], [-0.1, 3.5, 0.28], [0.3, 5.2, 0.2], [-0.78, 0.4, 0.13], [0.78, 2.9, 0.14]]) B.add('snowV', G.sph(w, 9, 6), SNOW, [x, Math.cos(a) * 0.43, Math.sin(a) * 0.43], [a, 0, 0], [1, 0.3, 0.75]);
  return B.build();
}
/** a fallen fir resting on two stumps: duck under its branches */
function artTree() {
  const B = new Builder();
  for (const s of [-1, 1]) { B.add('bark', G.cyl(0.19, 0.24, 1.75, 9), '#7a5032', [s * 0.94, 0.87, 0], [0, 0, 0], [1, 1, 1], [1, 2]); B.add('snowV', G.sph(0.24, 8, 5), SNOW, [s * 0.94, 1.76, 0.05], [0, 0, 0], [1, 0.5, 1]); }
  B.add('bark', G.cyl(0.2, 0.27, 2.2, 10), '#8d5f3c', [0, 1.95, 0], [0, 0, Math.PI / 2 + 0.04], [1, 1, 1], [2, 1]);
  for (let i = 0; i < 9; i++) { const x = -0.85 + i * 0.21, l = 0.62 + 0.14 * Math.sin(i * 2.4); B.add('pine', G.cone(0.24, l, 6), i % 2 ? '#2f7a52' : '#225f41', [x, 1.72 - l * 0.22, 0.1 + 0.12 * Math.sin(i * 1.7)], [Math.PI + 0.35 * Math.sin(i), 0, 0.3 * Math.cos(i * 2)]); }
  for (let i = 0; i < 7; i++) { const x = -0.75 + i * 0.25; B.add('pine', G.cone(0.26, 0.6, 6), i % 2 ? '#225f41' : '#2f7a52', [x, 2.3 + 0.05 * (i % 3), -0.04], [0.5 * Math.sin(i * 2), 0, 0.5 * Math.cos(i * 1.3)]); }
  B.add('snowV', G.rbox(1.8, 0.16, 0.4, 0.07), SNOW, [0, 2.2, 0], [0, 0, 0.04]);
  for (const x of [-0.5, 0.05, 0.6]) B.add('gloss', G.sph(0.09, 8, 6), '#e2352f', [x, 1.45, 0.25]);
  return B.build();
}
/** a young fir across the lane, with a red ribbon so it is not mistaken for scenery */
function artPine() {
  const B = new Builder(), t = pine(4, 2.1).parts; for (const k in t) { const g = t[k].clone(); g.scale(0.5, 0.5, 0.5); B.addRaw(k, g); }
  for (const [y, r] of [[0.72, 0.62], [1.2, 0.46], [1.62, 0.33]]) B.add('gloss', G.tor(r, 0.055, 6, 18), '#e2352f', [0, y, 0], [Math.PI / 2 + 0.16, 0, 0]);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, k = i / 9, r = 0.78 * (1 - k * 0.72); B.add('gloss', G.sph(0.08, 7, 5), ['#ffc93a', '#4b9dff', '#ffffff'][i % 3], [Math.cos(a) * r, 0.5 + k * 1.5, Math.sin(a) * r]); }
  B.add('wood', G.cyl(0.42, 0.34, 0.42, 10), '#8a4a2a', [0, 0.21, 0]); B.add('gloss', G.sph(0.16, 8, 6), '#ffd23f', [0, 2.72, 0]);
  return B.build();
}
/** thin ice: a dark pool with a broken rim; it stands small and cracked, then opens as the sled comes near */
function artCrack() {
  const B = new Builder(), W = 0.92, L = 1.3, rim = (k, j) => { const a = k / 18 * Math.PI * 2, n = 1 + 0.13 * Math.sin(k * 2.9 + j) + 0.07 * Math.sin(k * 5.3); return [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6 * W * n, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6 * L * n]; };
  const pool = (s, y, c) => { const v = []; for (let k = 0; k < 18; k++) { const p = rim(k, 0), q = rim(k + 1, 0); v.push(0, y, 0, q[0] * s, y, q[1] * s, p[0] * s, y, p[1] * s); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); B.add('pine', g, c); };
  pool(1.16, 0.035, '#a5d8f7'); pool(1, 0.045, '#0c3566'); pool(0.74, 0.055, '#051a38');
  for (let k = 0; k < 18; k += 1.5) { const p = rim(k, 0), a = Math.atan2(p[0], p[1]), h = 0.13 + 0.1 * Math.abs(Math.sin(k * 3.1)); B.add('ice', G.box(0.4, 0.07, h * 2), '#fff', [p[0] * 1.1, 0.09, p[1] * 1.08], [-0.42, a, 0.2 * Math.sin(k * 7)]); }
  for (const [x, z, r] of [[-0.35, 0.2, 0.5], [0.4, -0.55, 1.3]]) B.add('ice', G.box(0.3, 0.08, 0.22), '#fff', [x, 0.09, z], [0.1, r, 0.08]);
  for (const s of [-1, 1]) { B.add('paint', G.cyl(0.03, 0.03, 0.95, 5), '#5b3a22', [s * 0.94, 0.47, 1.28]); const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.42, -0.13, 0, 0, -0.3, 0, 0, 0, 0, 0, -0.3, 0, 0.42, -0.13, 0], 3)); f.computeVertexNormals(); B.add('gloss', f, '#e2352f', [s * 0.94, 0.95, 1.28], [0, s > 0 ? Math.PI * 0.9 : 0.1, 0]); }
  return B.build();
}
/** market stall standing in the lane, its counter to the rider */
function artBooth() {
  const B = new Builder();
  for (const s of [-1, 1]) for (const z of [-0.55, 0.5]) B.add('wood', G.box(0.13, z > 0 ? 2.25 : 2.6, 0.13), '#6b4126', [s * 0.82, z > 0 ? 1.12 : 1.3, z]);
  B.add('wood', G.box(1.75, 0.95, 0.8), '#a8683a', [0, 0.47, 0.2], [0, 0, 0], [1, 1, 1], [2, 1]); B.add('wood', G.box(1.86, 0.09, 1.0), '#5a3420', [0, 0.98, 0.22]); B.add('wood', G.box(1.7, 1.5, 0.08), '#7a4a2a', [0, 1.6, -0.56], [0, 0, 0], [1, 1, 1], [2, 2]);
  B.add('stripes', G.box(1.92, 0.09, 1.55), '#fff', [0, 2.52, 0.1], [0.26, 0, 0], [1, 1, 1], [3, 1]); B.add('stripes', G.box(1.92, 0.26, 0.05), '#fff', [0, 2.2, 0.86], [0, 0, 0], [1, 1, 1], [3, 1]);
  B.add('snowV', G.rbox(1.86, 0.16, 1.3, 0.07), SNOW, [0, 2.63, 0.02], [0.26, 0, 0]);
  for (let i = 0; i < 5; i++) B.add('wrap', G.box(0.27, 0.24 + (i % 2) * 0.12, 0.27), ['#d93636', '#2e9e5b', '#3a6fd8', '#f2b32e', '#9c4fd6'][i], [-0.68 + i * 0.34, 1.16 + (i % 2) * 0.06, 0.3], [0, i * 0.5, 0]);
  for (const x of [-0.6, 0, 0.6]) B.add('lamp', G.sph(0.09, 8, 6), '#fff', [x, 2.0, 0.78]);
  B.add('paint', G.box(0.9, 0.34, 0.04), '#f3e2b8', [0, 0.5, 0.62]); for (const x of [-0.24, 0, 0.24]) B.add('paint', G.box(0.12, 0.12, 0.03), '#c0392b', [x, 0.5, 0.65], [0, 0, 0.78]);
  return B.build();
}
function artGifts() {
  const B = new Builder();
  for (const s of [-1, 1]) B.add('wood', G.box(0.1, 0.1, 0.9), '#6b4126', [s * 0.6, 0.05, 0]); B.add('wood', G.box(1.66, 0.07, 0.8), '#a8683a', [0, 0.13, 0], [0, 0, 0], [1, 1, 1], [1, 2]);
  for (const [x, z, w, h, c] of [[-0.55, 0.05, 0.52, 0.5, '#d93636'], [0.02, 0, 0.56, 0.66, '#2e9e5b'], [0.56, 0.04, 0.48, 0.44, '#3a6fd8']]) { B.add('wrap', G.box(w, h, 0.56), c, [x, 0.17 + h / 2, z]); B.add('paint', G.box(0.1, h + 0.02, 0.58), '#ffe27a', [x, 0.17 + h / 2, z]); B.add('paint', G.box(w + 0.02, 0.1, 0.58), '#ffe27a', [x, 0.17 + h * 0.55, z]); for (const s of [-1, 1]) B.add('paint', G.tor(0.08, 0.03, 5, 10), '#ffe27a', [x + s * 0.08, 0.17 + h + 0.06, z], [0, 0, s * 0.5]); }
  B.add('snowV', G.rbox(0.5, 0.05, 0.5, 0.02), SNOW, [-0.55, 0.7, 0]);
  return B.build();
}
function artBarrels() {
  const B = new Builder();
  for (const [x, y] of [[-0.45, 0], [0.45, 0], [0, 0.98]]) { B.add('wood', G.cyl(0.41, 0.41, 0.96, 14), '#9a5f34', [x, y + 0.48, 0], [0, 0, 0], [1, 1, 1], [2, 1]); B.add('wood', G.cyl(0.45, 0.45, 0.4, 14), '#8a5230', [x, y + 0.48, 0], [0, 0, 0], [1, 1, 1], [2, 1]); for (const h of [0.14, 0.82]) B.add('metal', G.cyl(0.43, 0.43, 0.08, 14), '#ffc24a', [x, y + h, 0]); B.add('paint', G.box(0.3, 0.3, 0.03), '#e2352f', [x, y + 0.48, 0.45], [0, 0, 0.785]); }
  B.add('lamp', G.cyl(0.1, 0.09, 0.22, 6), '#fff', [0, 2.07, 0]); B.add('metal', G.cone(0.14, 0.12, 6), IRON, [0, 2.24, 0]);
  return B.build();
}
/** sagging tunnel beam: duck */
function artBeam() {
  const B = new Builder();
  for (const s of [-1, 1]) { B.add('wood', G.box(0.2, 3.0, 0.22), '#6b4226', [s * 0.94, 1.5, 0], [0, 0, 0], [1, 1, 1], [1, 3]); B.add('wood', G.box(0.14, 0.9, 0.14), '#5a3420', [s * 0.72, 2.55, 0], [0, 0, s * 0.8]); }
  B.add('wood', G.box(2.05, 0.4, 0.34), '#7a4d2c', [0, 2.3, 0], [0, 0, 0.05], [1, 1, 1], [2, 1]); B.add('stripes', G.box(1.8, 0.42, 0.1), '#fff', [0, 1.76, 0.1], [0, 0, -0.03], [1, 1, 1], [3, 1]);
  for (const x of [-0.7, 0.7]) B.add('metal', G.cyl(0.025, 0.025, 0.4, 5), IRON, [x, 2.05, 0.1]);
  for (const x of [-0.55, 0.55]) { B.add('lamp', G.cyl(0.1, 0.09, 0.22, 6), '#fff', [x, 1.42, 0.12]); B.add('metal', G.cone(0.13, 0.1, 6), IRON, [x, 1.57, 0.12]); }
  return B.build();
}
function artCart(loco = false) {
  const B = new Builder(), L = CART_L, h = CART_TOP;
  // runners
  for (const s of [-1, 1]) {
    B.add('metal', G.tube([[s * 0.7, 0.12, -L / 2 + 0.2], [s * 0.7, 0.1, 0], [s * 0.7, 0.12, L / 2 - 0.5], [s * 0.7, 0.45, L / 2 + 0.1], [s * 0.7, 0.75, L / 2 - 0.1]], 0.07, 24, 6), loco ? '#ffcf3d' : '#d9a33a');
    for (let z = -L / 2 + 0.8; z < L / 2 - 0.4; z += 1.6) B.add('metal', G.box(0.1, 0.5, 0.12), IRON, [s * 0.7, 0.35, z]);
  }
  B.add('paint', G.box(1.7, 0.18, L - 0.2), '#3a2a22', [0, 0.6, 0]);
  // body: painted with plank sides
  B.add('plaster', G.rbox(1.82, h - 0.75, L - 0.3, 0.1), '#ffffff', [0, 0.7 + (h - 0.75) / 2, 0]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B.add('wood', G.box(0.04, 0.3, L - 0.6), '#c08a5a', [s * 0.92, 0.95 + i * 0.36, 0], [0, 0, 0], [1, 1, 1], [5, 1]);
  for (const s of [-1, 1]) B.add('metal', G.box(0.06, 0.1, L - 0.25), '#ffcf3d', [s * 0.93, h - 0.12, 0]);
  // top: snowy tarp (rideable)
  B.add('paint', G.rbox(1.86, 0.14, L - 0.2, 0.06), loco ? '#2b2f52' : '#2f5a3e', [0, h - 0.02, 0]);
  B.add('snowV', G.rbox(1.6, 0.12, L - 0.6, 0.06), SNOW, [0, h + 0.08, 0]);
  // front face (+Z, toward the player)
  const fz = L / 2 - 0.15;
  if (loco) {
    B.add('paint', G.rbox(1.9, 1.5, 0.3, 0.12), '#2b2f52', [0, 1.45, fz + 0.1]);
    B.add('lamp', G.cyl(0.32, 0.32, 0.12, 18), '#fff', [0, 1.65, fz + 0.3], [Math.PI / 2, 0, 0]);
    B.add('metal', G.tor(0.34, 0.06, 6, 18), '#ffcf3d', [0, 1.65, fz + 0.33]);
    for (const s of [-1, 1]) B.add('lamp', G.sph(0.1, 8, 6), '#fff', [s * 0.65, 1.05, fz + 0.27]);
    // plow (cowcatcher)
    const plow = new THREE.ConeGeometry(0.95, 0.9, 4, 1); plow.rotateX(Math.PI / 2); plow.rotateZ(Math.PI / 4); plow.scale(1.1, 0.6, 1);
    B.add('metal', plow, '#c43a2e', [0, 0.45, fz + 0.55]);
    B.add('stone', G.cyl(0.2, 0.26, 0.7, 10), '#333744', [0, h + 0.4, fz - 0.8]);
    B.add('metal', G.cyl(0.3, 0.2, 0.18, 10), '#ffcf3d', [0, h + 0.8, fz - 0.8]);
  } else {
    B.add('wood', G.box(1.86, 1.4, 0.12), '#8a5532', [0, 1.4, fz + 0.06], [0, 0, 0], [1, 1, 1], [2, 2]);
    for (const s of [-1, 1]) { B.add('lamp', G.cyl(0.11, 0.1, 0.24, 6), '#fff', [s * 0.72, 2.0, fz + 0.22]); B.add('metal', G.cone(0.15, 0.14, 6), IRON, [s * 0.72, 2.2, fz + 0.22]); }
    B.add('pine', G.tor(0.3, 0.1, 6, 14), '#2c6a3e', [0, 1.45, fz + 0.16]); B.add('gloss', G.sph(0.09, 6, 5), '#d42a2a', [0, 1.18, fz + 0.2]);
    B.add('metal', G.box(1.9, 0.1, 0.14), '#ffcf3d', [0, 0.72, fz + 0.1]);
  }
  // rear face
  B.add('wood', G.box(1.86, 1.4, 0.1), '#7a4a2c', [0, 1.4, -L / 2 + 0.12]);
  return B.build();
}
function artRamp() {
  const B = new Builder(), L = 4.6, h = CART_TOP;
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(L, 0); s.lineTo(L, h); s.lineTo(0, 0.02);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-0.9, 0, L);
  // after rotation the wedge runs from z=L (low) to z=0 (high); shift so z=0 is the high end and +L the low end
  B.add('wood', g, '#a8744a', [0, 0, 0], [0, 0, 0], [1, 1, 1], [0.6, 0.6]);
  const ang = Math.atan2(h, L), len = Math.hypot(L, h);
  for (const sx of [-1, 1]) B.add('snowV', G.rbox(0.25, 0.14, len, 0.06), SNOW, [sx * 0.82, h / 2 + 0.08, L / 2], [ang, 0, 0]);
  for (let i = 1; i < 6; i++) B.add('wood', G.box(1.82, 0.05, 0.12), '#6b4226', [0, h * (1 - i / 6) + 0.03, L * i / 6], [ang, 0, 0]);
  return B.build();
}
function artCoin() {
  const B = new Builder();
  const cap = new THREE.CircleGeometry(0.38, 24);
  B.add('coin', cap, '#fff', [0, 0, 0.045]); B.add('coin', cap, '#fff', [0, 0, -0.045], [0, Math.PI, 0]);
  B.add('coinEdge', G.cyl(0.38, 0.38, 0.09, 24, true), '#fff', [0, 0, 0], [Math.PI / 2, 0, 0]);
  return B.build();
}

// ---------- power-up pickups (few, individual meshes) ----------
function iconTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.translate(64, 64);
  if (kind === 'x2') { g.fillStyle = '#ffcf3d'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? 50 : 60; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.font = '900 54px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#8a3a0a'; g.strokeText('2X', 0, 4); g.fillStyle = '#fff'; g.fillText('2X', 0, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildPowerMesh(kind) {
  const B = new Builder();
  if (kind === 'magnet') {
    B.add('gloss', G.tor(0.32, 0.12, 10, 20, Math.PI), '#e8322e', [0, 0.05, 0], [0, 0, Math.PI]);
    for (const s of [-1, 1]) { B.add('gloss', G.cyl(0.12, 0.12, 0.3, 12), '#e8322e', [s * 0.32, 0.18, 0]); B.add('metal', G.cyl(0.125, 0.125, 0.16, 12), '#e9eef5', [s * 0.32, 0.4, 0]); }
  } else if (kind === 'kite') {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.55, 0, -0.38, 0.05, 0, 0, -0.55, 0, 0.38, 0.05, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]); const ng = g.toNonIndexed(); ng.computeVertexNormals();
    const cA = new THREE.Color('#ff4f7b'), cB = new THREE.Color('#ffd23f'); const pg = paint(ng, (x, y) => (x * y > 0) ? [cA.r, cA.g, cA.b] : [cB.r, cB.g, cB.b]); pg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pg.attributes.position.count * 2), 2));
    B.addRaw('gloss', pg);
    B.add('wood', G.box(0.03, 1.1, 0.03), '#6b4226', [0, 0, 0.02]); B.add('wood', G.box(0.76, 0.03, 0.03), '#6b4226', [0, 0.05, 0.02]);
    for (let i = 0; i < 4; i++) B.add('gloss', G.box(0.12, 0.08, 0.02), ['#3a8bff', '#36d07a', '#ff4f7b', '#ffd23f'][i], [Math.sin(i * 1.3) * 0.08, -0.65 - i * 0.16, 0], [0, 0, i * 0.5]);
  } else if (kind === 'x2') {
    B.add('metal', G.cyl(0.42, 0.42, 0.1, 24), '#ffb81a', [0, 0, 0], [Math.PI / 2, 0, 0]);
  } else if (kind === 'shield') {
    B.add('ice', G.cyl(0.45, 0.45, 0.1, 6), '#fff', [0, 0, 0], [Math.PI / 2, 0, Math.PI / 6]);
    B.add('lamp', G.cyl(0.22, 0.22, 0.12, 6), '#9fe6ff', [0, 0, 0], [Math.PI / 2, 0, Math.PI / 6]);
    B.add('metal', G.tor(0.45, 0.04, 6, 6), '#e9f6ff', [0, 0, 0], [0, 0, Math.PI / 6]);
  } else if (kind === 'boots') {
    B.add('gloss', G.rbox(0.28, 0.42, 0.3, 0.1), '#3ab0ff', [0, 0.06, 0]); B.add('gloss', G.rbox(0.3, 0.16, 0.5, 0.07), '#3ab0ff', [0, -0.12, 0.1]);
    B.add('gloss', G.rbox(0.32, 0.06, 0.54, 0.03), '#ffcf3d', [0, -0.22, 0.1]);
    for (const s of [-1, 1]) { const w = new THREE.Shape(); w.moveTo(0, 0); w.quadraticCurveTo(0.25, 0.35, 0.45, 0.3); w.quadraticCurveTo(0.3, 0.15, 0.4, 0.05); w.quadraticCurveTo(0.2, 0.0, 0, 0); const wg = new THREE.ExtrudeGeometry(w, { depth: 0.02, bevelEnabled: false }); B.add('gloss', wg, '#ffffff', [s * 0.14, 0.1, 0], [0, s > 0 ? 0 : Math.PI, 0]); }
  }
  const parts = B.build(); const grp = new THREE.Group();
  for (const k in parts) { const m = new THREE.Mesh(parts[k], M[k]); m.castShadow = true; grp.add(m); }
  if (kind === 'x2') { const face = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), curved(new THREE.MeshStandardMaterial({ map: iconTex('x2'), transparent: true, roughness: 0.4, emissive: '#ffffff', emissiveMap: iconTex('x2'), emissiveIntensity: 0.25 }))); face.position.z = 0.056; grp.add(face); const back = face.clone(); back.rotation.y = Math.PI; back.position.z = -0.056; grp.add(back); }
  // glowing bubble
  const bub = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 16), BUBBLE()); grp.add(bub);
  return grp;
}
let _bub;
function BUBBLE() {
  if (_bub) return _bub;
  _bub = curved(new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, envMapIntensity: 2, depthWrite: false, emissive: '#5fb8ff', emissiveIntensity: 0.25 }));
  _bub.userData.key = 'bubble'; return _bub;
}

// ---------- the field, drawn ----------
const ART = { low: [artLow, 40], log: [artLog, 30], roll: [artRoll, 30], gifts: [artGifts, 30], crack: [artCrack, 30], high: [artHigh, 40], tree: [artTree, 24], beam: [artBeam, 24], snowman: [artSnowman, 30], ice: [artIce, 30], pine: [artPine, 40], booth: [artBooth, 30], barrels: [artBarrels, 40], cart: [artCart, 60, ['plaster']], loco: [() => artCart(true), 10, ['plaster']], ramp: [artRamp, 20] };
export class Obstacles extends Field {
  constructor(scene) {
    super(); this.scene = scene; this.pf = {};
    for (const k in ART) this.pf[k] = new Prefab(scene, ART[k][0](), ART[k][1], { shadow: true, tint: ART[k][2] || [] });
    this.pf.coin = new Prefab(scene, artCoin(), 460, { shadow: false }); this.powerPool = {}; for (const k of KINDS) this.powerPool[k] = [];
    this.pf.porch = new Prefab(scene, porch(false).parts, 8, { shadow: true }); this.pf.porchLit = new Prefab(scene, porch(true).parts, 8, { shadow: true }); this.pf.parcel = new Prefab(scene, parcel().parts, 8, { shadow: false });
  }
  show(o) {
    // wagons are modelled around their middle, the ramp from its high end
    o.hId = this.pf[o.type].add(o.x, o.type === 'roll' ? 0.46 : o.by, o.z - (o.type === 'ramp' ? o.len : o.len / 2), 0, o.pass === 'pit' ? 0.55 : 1, o.tint || null);
  }
  hide(o) { this.pf[o.type].remove(o.hId); }
  draw(o, t) {
    const p = this.pf[o.type], k = o.knock;
    if (k) p.set(o.hId, o.kx, Math.max(-3, k.y), o.kz, k.t * 5, Math.max(0.01, 1 - k.t * 0.9), k.t * -7, k.t * 4);
    else if (o.type === 'roll') p.set(o.hId, o.x, 0.46, o.z - o.len / 2, 0, 1, o.z * 2.15);
    else if (o.pass === 'pit') { const q = o.open, s = 0.55 + 0.45 * (1 - (1 - q) ** 3) + Math.sin(q * Math.PI) * 0.1; p.set(o.hId, o.x, 0, o.z - o.len / 2, 0, s); }
    else p.set(o.hId, o.x, o.by, o.z - o.len / 2);
  }
  showCoin(c) { c.h = this.pf.coin.add(c.x, c.y, c.z); }
  hideCoin(c) { if (c.h >= 0) { this.pf.coin.remove(c.h); c.h = -1; } }
  drawCoin(c, t, P) {
    if (c.h < 0) return; const p = this.pf.coin;
    if (c.taken) { if (c.t > 0.33) this.hideCoin(c); else p.set(c.h, c.x, c.y + c.t * 3, c.z, t * 12, Math.max(0.01, 1 - c.t * 3)); }
    else if (c.z > P.z - 70) p.set(c.h, c.x, c.y + Math.sin(t * 3 + c.z * 0.3) * 0.05, c.z, t * 3.2 + c.z * 0.15);
  }
  showPower(p) { let m = this.powerPool[p.kind].pop(); if (!m) { m = buildPowerMesh(p.kind); this.scene.add(m); } m.visible = true; m.position.set(p.x, p.y, p.z); p.mesh = m; }
  hidePower(p) { p.mesh.visible = false; this.powerPool[p.kind].push(p.mesh); }
  drawPower(p, t) { p.mesh.rotation.y = t * 2.2; p.mesh.position.y = p.y + Math.sin(t * 3 + p.z) * 0.12; }
  // ---- delivery: the house, and the parcel that floats over it until it flies in ----
  showDoor(d) { d.h = this.pf.porch.add(d.side * DOOR_X, 0.42, d.z, d.side < 0 ? -TURN : Math.PI + TURN); d.hl = -1; d.p = this.pf.parcel.add(d.side * DOOR_X, 5.1, d.z); }
  hideDoor(d) { this.pf.porch.remove(d.h); this.pf.porchLit.remove(d.hl); this.pf.parcel.remove(d.p); d.h = d.hl = d.p = -1; }
  drawDoor(d, t, P) {
    const x = d.side * DOOR_X, ry = d.side < 0 ? -TURN : Math.PI + TURN;
    if (d.fly === 1) {
      if (d.p >= 0) { this.pf.parcel.remove(d.p); d.p = -1; this.pf.porch.remove(d.h); d.h = -1; d.hl = this.pf.porchLit.add(x, 0.42, d.z, ry); }
      if (d.lit < 1) this.pf.porchLit.set(d.hl, x, 0.42, d.z, ry, 1 + Math.sin(d.lit * Math.PI) * 0.12);
    } else if (d.fly >= 0) { const k = d.fly, e = k * (2 - k); this.pf.parcel.set(d.p, d.x0 + (x - d.side * 0.7 - d.x0) * e, d.y0 + (1.5 - d.y0) * k + Math.sin(k * Math.PI) * 1.9, d.z0 + (d.z - d.z0) * e, k * 9, 1 - k * 0.3, k * 6); }
    else if (d.state === 'missed') { if (d.p >= 0) { this.pf.parcel.remove(d.p); d.p = -1; } }
    else if (d.z > P.z - 130) { const ask = d.state === 'ask'; this.pf.parcel.set(d.p, x - d.side * 0.5, 5.15 + Math.sin(t * 4) * 0.16, d.z, t * 2.4, (ask ? 1.7 : 1.3) + (d.open ? Math.sin(t * 16) * 0.14 : 0)); }
  }
  shiftArt(dz) { for (const k in this.pf) this.pf[k].shift(dz); for (const p of this.powers) p.mesh.position.z += dz; }
}
