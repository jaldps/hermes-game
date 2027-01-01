// Procedural low-poly geometry. Every geometry carries: position, normal, color, paint (0 vertex colour / 1 instance tint / 2 tint2), limb.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const _c = new THREE.Color();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();

class GB {
  constructor() { this.parts = []; }
  add(geo, o = {}) {
    let g = geo;
    if (g.index && o.flat !== false) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const s = o.s ?? [1, 1, 1];
    _e.set(...(o.r ?? [0, 0, 0])); _q.setFromEuler(_e);
    _m.compose(_v.set(...(o.p ?? [0, 0, 0])), _q, _s.set(...s));
    g.applyMatrix4(_m);
    if (o.jitter) {
      const p = g.attributes.position; const map = new Map();
      for (let i = 0; i < p.count; i++) {
        const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
        let d = map.get(key); if (!d) { d = [(Math.random() - .5) * o.jitter, (Math.random() - .5) * o.jitter, (Math.random() - .5) * o.jitter]; map.set(key, d); }
        p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
      }
    }
    if (o.flat !== false) g.computeVertexNormals();
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3), paint = new Float32Array(n), limb = new Float32Array(n);
    _c.set(o.c ?? '#ffffff');
    const pos = g.attributes.position;
    let y0 = Infinity, y1 = -Infinity;
    if (o.grad) for (let i = 0; i < n; i++) { y0 = Math.min(y0, pos.getY(i)); y1 = Math.max(y1, pos.getY(i)); }
    for (let i = 0; i < n; i++) {
      let k = 1;
      if (o.grad) { const t = (pos.getY(i) - y0) / Math.max(1e-4, y1 - y0); k = o.grad[0] + (o.grad[1] - o.grad[0]) * t; }
      col[i * 3] = _c.r * k; col[i * 3 + 1] = _c.g * k; col[i * 3 + 2] = _c.b * k;
      paint[i] = o.paint ?? 0; limb[i] = o.limb ?? 0;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('paint', new THREE.BufferAttribute(paint, 1));
    g.setAttribute('limb', new THREE.BufferAttribute(limb, 1));
    if (g.index) g = g.toNonIndexed();
    this.parts.push(g);
    return this;
  }
  box(w, h, d, o = {}) { const p = o.p ?? [0, 0, 0]; return this.add(new THREE.BoxGeometry(w, h, d), { ...o, p: o.base === false ? p : [p[0], p[1] + h / 2, p[2]] }); }
  rbox(w, h, d, rad, o = {}) { const p = o.p ?? [0, 0, 0]; return this.add(new RoundedBoxGeometry(w, h, d, 1, rad), { flat: false, ...o, p: [p[0], p[1] + h / 2, p[2]] }); }
  cyl(rt, rb, h, seg, o = {}) { const p = o.p ?? [0, 0, 0]; return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), { ...o, p: o.base === false ? p : [p[0], p[1] + h / 2, p[2]] }); }
  sphere(r, ws, hs, o = {}) { return this.add(new THREE.SphereGeometry(r, ws, hs), { flat: false, ...o }); }
  hemi(r, ws, hs, o = {}) { return this.add(new THREE.SphereGeometry(r, ws, hs, 0, Math.PI * 2, 0, Math.PI / 2), { flat: false, ...o }); }
  ico(r, det, o = {}) { return this.add(new THREE.IcosahedronGeometry(r, det), o); }
  cone(r, h, seg, o = {}) { const p = o.p ?? [0, 0, 0]; return this.add(new THREE.ConeGeometry(r, h, seg), { ...o, p: o.base === false ? p : [p[0], p[1] + h / 2, p[2]] }); }
  build() { const g = mergeGeometries(this.parts, false); g.computeBoundingSphere(); return g; }
}

const SKIN = '#f1c4a0', HAIR = '#4a3020', DARK = '#2a2d34', METAL = '#3c424d', GLASS = '#26364c', WOOD = '#9a6a43';

export function person(variant = 0) {
  const b = new GB();
  const hair = ['#3b2616', '#1d1a19', '#8a5a2b', '#d9b26a', '#a33b20'][variant % 5];
  const skin = ['#f1c4a0', '#d9a07a', '#a8714f', '#7a4d32', '#f4d2b5'][variant % 5];
  // legs (limb 1/2) — pivot at hip y=0.82
  b.box(0.17, 0.74, 0.2, { p: [-0.1, 0.08, 0], paint: 2, limb: 1 });
  b.box(0.17, 0.74, 0.2, { p: [0.1, 0.08, 0], paint: 2, limb: 2 });
  b.box(0.18, 0.1, 0.28, { p: [-0.1, 0, 0.04], c: '#33302e', limb: 1 });
  b.box(0.18, 0.1, 0.28, { p: [0.1, 0, 0.04], c: '#33302e', limb: 2 });
  // hips + torso
  b.box(0.4, 0.14, 0.22, { p: [0, 0.76, 0], paint: 2 });
  b.add(new THREE.CylinderGeometry(0.25, 0.21, 0.56, 7), { p: [0, 1.15, 0], s: [1, 1, 0.62], paint: 1 });
  // arms (limb 3/4) — pivot at shoulder y=1.36
  b.box(0.12, 0.28, 0.14, { p: [-0.31, 1.1, 0], paint: 1, limb: 3 });
  b.box(0.12, 0.28, 0.14, { p: [0.31, 1.1, 0], paint: 1, limb: 4 });
  b.box(0.1, 0.32, 0.12, { p: [-0.31, 0.8, 0], c: skin, limb: 3 });
  b.box(0.1, 0.32, 0.12, { p: [0.31, 0.8, 0], c: skin, limb: 4 });
  // neck + head + hair
  b.cyl(0.06, 0.06, 0.1, 6, { p: [0, 1.42, 0], c: skin });
  b.sphere(0.165, 7, 5, { p: [0, 1.62, 0], c: skin });
  b.add(new THREE.SphereGeometry(0.178, 7, 3, 0, Math.PI * 2, 0, Math.PI * 0.55), { flat: false, p: [0, 1.64, -0.012], r: [-0.25, 0, 0], c: hair });
  return b.build();
}

export function car(kind = 'car') {
  const b = new GB();
  if (kind === 'bus') {
    b.rbox(2.5, 2.5, 10.2, 0.25, { p: [0, 0.45, 0], paint: 1, grad: [0.86, 1.04] });
    b.box(2.56, 0.95, 8.2, { p: [0, 1.65, -0.5], c: GLASS });
    b.box(2.2, 1.1, 0.08, { p: [0, 1.55, 5.1], c: GLASS });
    b.box(2.3, 0.12, 9.6, { p: [0, 2.95, 0], c: '#f3f3f3' });
    b.box(2.0, 0.3, 0.06, { p: [0, 2.6, 5.12], c: '#ffb52e' });
    b.box(2.58, 0.18, 10.0, { p: [0, 0.45, 0], c: '#2d2f36' });
    for (const z of [-3.4, 3.2]) for (const x of [-1.1, 1.1]) b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.36, 8), { p: [x, 0.5, z], r: [0, 0, Math.PI / 2], c: '#1e1f24' });
    b.box(0.5, 0.18, 0.06, { p: [-0.85, 0.75, 5.12], c: '#fff6cf' }); b.box(0.5, 0.18, 0.06, { p: [0.85, 0.75, 5.12], c: '#fff6cf' });
    b.box(0.4, 0.22, 0.06, { p: [-0.95, 0.85, -5.12], c: '#e0282a' }); b.box(0.4, 0.22, 0.06, { p: [0.95, 0.85, -5.12], c: '#e0282a' });
    return b.build();
  }
  if (kind === 'truck') {
    b.rbox(2.2, 1.9, 2.2, 0.18, { p: [0, 0.5, 2.7], paint: 1, grad: [0.85, 1.05] });
    b.box(2.0, 0.7, 0.08, { p: [0, 1.6, 3.82], c: GLASS });
    b.box(2.24, 0.6, 1.2, { p: [0, 1.5, 2.5], c: GLASS });
    b.rbox(2.4, 2.6, 5.2, 0.1, { p: [0, 0.6, -1.1], c: '#f4f1ea', grad: [0.85, 1.0] });
    b.box(2.42, 0.4, 3.0, { p: [0, 1.7, -1.1], paint: 1 });
    b.box(2.0, 0.3, 7.6, { p: [0, 0.35, 0.3], c: '#2b2c31' });
    for (const z of [-2.6, -1.3, 2.7]) for (const x of [-1.0, 1.0]) b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 8), { p: [x, 0.46, z], r: [0, 0, Math.PI / 2], c: '#1e1f24' });
    return b.build();
  }
  // sedan / taxi / police / van
  const L = kind === 'van' ? 4.6 : 4.2;
  b.rbox(1.9, 0.62, L, 0.22, { p: [0, 0.26, 0], paint: 1, grad: [0.8, 1.05] });
  if (kind === 'van') {
    b.rbox(1.84, 1.05, 3.4, 0.2, { p: [0, 0.8, -0.5], paint: 1 });
    b.box(1.86, 0.45, 2.9, { p: [0, 1.25, -0.4], c: GLASS });
    b.box(1.6, 0.5, 0.06, { p: [0, 1.22, 1.22], r: [-0.35, 0, 0], c: GLASS });
  } else {
    // cabin: glass block + roof
    b.add(new THREE.CylinderGeometry(0.78, 1.0, 0.56, 4, 1), { p: [0, 1.15, -0.25], r: [0, Math.PI / 4, 0], s: [1.13, 1, 1.62], c: GLASS });
    b.rbox(1.42, 0.1, 1.55, 0.04, { p: [0, 1.4, -0.25], paint: 1 });
  }
  b.box(1.95, 0.2, 0.14, { p: [0, 0.3, L / 2], c: '#2e3036' });
  b.box(1.95, 0.2, 0.14, { p: [0, 0.3, -L / 2], c: '#2e3036' });
  b.box(0.42, 0.14, 0.06, { p: [-0.62, 0.66, L / 2 + 0.01], c: '#fff8d6' }); b.box(0.42, 0.14, 0.06, { p: [0.62, 0.66, L / 2 + 0.01], c: '#fff8d6' });
  b.box(0.4, 0.13, 0.06, { p: [-0.65, 0.68, -L / 2 - 0.01], c: '#e3262b' }); b.box(0.4, 0.13, 0.06, { p: [0.65, 0.68, -L / 2 - 0.01], c: '#e3262b' });
  for (const z of [-1.3, 1.3]) for (const x of [-0.86, 0.86]) {
    b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 8), { p: [x, 0.34, z], r: [0, 0, Math.PI / 2], c: '#1c1d22' });
    b.add(new THREE.CylinderGeometry(0.18, 0.18, 0.28, 6), { p: [x, 0.34, z], r: [0, 0, Math.PI / 2], c: '#b9bec6' });
  }
  if (kind === 'taxi') { b.box(0.7, 0.22, 0.3, { p: [0, 1.45, -0.25], c: '#fff4c2' }); }
  if (kind === 'police') { b.box(0.9, 0.16, 0.3, { p: [0, 1.45, -0.25], c: '#2b6bff' }); b.box(0.45, 0.16, 0.3, { p: [0.22, 1.451, -0.25], c: '#ff2b2b' }); }
  return b.build();
}

export function tree(kind = 'round') {
  const b = new GB();
  if (kind === 'conifer') {
    b.cyl(0.12, 0.2, 1.2, 6, { c: '#6b4630' });
    b.cone(1.4, 2.0, 7, { p: [0, 1.0, 0], paint: 1, grad: [0.7, 0.95], jitter: 0.12 });
    b.cone(1.1, 1.8, 7, { p: [0, 2.0, 0], paint: 1, grad: [0.78, 1.0], jitter: 0.1 });
    b.cone(0.75, 1.5, 7, { p: [0, 3.0, 0], paint: 1, grad: [0.85, 1.08], jitter: 0.08 });
    return b.build();
  }
  if (kind === 'palm') {
    let x = 0, y = 0;
    for (let i = 0; i < 5; i++) { const nx = x + 0.08 * i; b.cyl(0.13 - i * 0.012, 0.16 - i * 0.012, 0.9, 6, { p: [nx, y, 0], r: [0, 0, -0.06 * i], c: i % 2 ? '#8a6a48' : '#9c7a54' }); x = nx; y += 0.88; }
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 + (i % 2) * 0.2;
      const droop = 0.35 + (i % 3) * 0.12;
      // each frond: 3 flattened segments drooping outward
      for (let k = 0; k < 2; k++) {
        const d0 = 0.45 + k * 0.85, y0 = y + 0.15 - k * k * droop * 0.35;
        b.add(new THREE.SphereGeometry(0.5, 5, 2), { p: [x + Math.cos(a) * d0, y0, Math.sin(a) * d0], r: [0, -a, -0.25 - k * 0.5], s: [1.0, 0.06, 0.28 - k * 0.06], paint: 1, c: k === 1 ? '#c8e6a8' : '#e2f2cc' });
      }
    }
    b.sphere(0.25, 6, 5, { p: [x, y, 0], c: '#6b4a2c' });
    return b.build();
  }
  if (kind === 'bush') {
    b.ico(0.6, 1, { p: [0, 0.45, 0], s: [1, 0.8, 1], paint: 1, grad: [0.7, 1.05], jitter: 0.12 });
    b.ico(0.45, 1, { p: [0.4, 0.38, 0.15], s: [1, 0.85, 1], paint: 1, grad: [0.72, 1.05], jitter: 0.1 });
    b.ico(0.4, 0, { p: [-0.35, 0.35, -0.1], paint: 1, grad: [0.72, 1.0], jitter: 0.08 });
    return b.build();
  }
  b.cyl(0.13, 0.2, 2.0, 6, { c: '#7a5236' });
  b.cyl(0.05, 0.07, 0.8, 5, { p: [0.25, 1.4, 0], r: [0, 0, -0.6], c: '#7a5236' });
  b.ico(1.25, 1, { p: [0, 2.85, 0], s: [1, 0.86, 1], paint: 1, grad: [0.72, 1.08], jitter: 0.22 });
  b.ico(0.85, 0, { p: [0.75, 2.35, 0.35], s: [1, 0.85, 1], paint: 1, grad: [0.7, 1.0], jitter: 0.15 });
  b.ico(0.8, 0, { p: [-0.7, 2.45, -0.3], s: [1, 0.85, 1], paint: 1, grad: [0.72, 1.02], jitter: 0.15 });
  b.ico(0.7, 0, { p: [0.1, 3.55, -0.2], paint: 1, grad: [0.85, 1.12], jitter: 0.12 });
  return b.build();
}

export function prop(kind) {
  const b = new GB();
  switch (kind) {
    case 'hydrant':
      b.cyl(0.2, 0.22, 0.08, 8, { c: '#b51f1f' });
      b.cyl(0.14, 0.15, 0.55, 8, { p: [0, 0.08, 0], c: '#e0332b', flat: false });
      b.hemi(0.15, 8, 4, { p: [0, 0.62, 0], c: '#e0332b' });
      b.cyl(0.05, 0.05, 0.1, 6, { p: [0, 0.74, 0], c: '#c9c9c9' });
      b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 6), { p: [0, 0.45, 0], r: [0, 0, Math.PI / 2], c: '#c9c9c9' });
      break;
    case 'bin':
      b.cyl(0.28, 0.24, 0.85, 10, { paint: 1, grad: [0.75, 1.0], flat: false });
      b.cyl(0.31, 0.31, 0.1, 10, { p: [0, 0.85, 0], c: '#3a3d44' });
      b.cyl(0.29, 0.29, 0.06, 10, { p: [0, 0.38, 0], c: '#d8d8d8' });
      break;
    case 'bench':
      for (const z of [-0.15, 0, 0.15]) b.box(1.8, 0.06, 0.12, { p: [0, 0.45, z], c: WOOD });
      for (const y of [0.62, 0.78]) b.box(1.8, 0.12, 0.05, { p: [0, y, -0.26], r: [-0.12, 0, 0], c: WOOD });
      for (const x of [-0.75, 0.75]) { b.box(0.08, 0.45, 0.45, { p: [x, 0, 0], c: METAL }); b.box(0.06, 0.5, 0.06, { p: [x, 0.45, -0.24], c: METAL }); }
      break;
    case 'lamp': {
      const LP = '#5b6573';
      b.cyl(0.15, 0.19, 0.35, 6, { c: LP });
      b.cyl(0.055, 0.075, 4.0, 6, { c: LP });
      b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.7, 5), { p: [0, 4.15, 0.25], r: [1.0, 0, 0], c: LP });
      b.box(0.08, 0.08, 0.5, { p: [0, 4.33, 0.75], c: LP });
      b.box(0.36, 0.14, 0.62, { p: [0, 4.2, 1.1], c: '#3c4450' });
      b.box(0.3, 0.03, 0.52, { p: [0, 4.185, 1.1], c: '#fff1bf' });
      break; }
    case 'mailbox':
      b.box(0.5, 0.75, 0.42, { p: [0, 0.25, 0], c: '#2a63d4' });
      b.add(new THREE.CylinderGeometry(0.21, 0.21, 0.5, 10, 1, false, 0, Math.PI), { p: [0, 1.0, 0], r: [0, 0, Math.PI / 2], c: '#2a63d4' });
      for (const x of [-0.2, 0.2]) for (const z of [-0.16, 0.16]) b.box(0.06, 0.25, 0.06, { p: [x, 0, z], c: '#1c2d55' });
      break;
    case 'cone':
      b.box(0.5, 0.05, 0.5, { c: '#e85d1a' });
      b.cone(0.2, 0.7, 10, { p: [0, 0.05, 0], c: '#ff6a1f', flat: false });
      b.cyl(0.13, 0.155, 0.12, 10, { p: [0, 0.3, 0], c: '#ffffff' });
      break;
    case 'booth':
      b.box(1.0, 2.3, 1.0, { c: '#d8262c' });
      b.box(1.02, 1.5, 0.8, { p: [0, 0.6, 0], c: '#a8d4ef' });
      b.box(0.8, 1.5, 1.02, { p: [0, 0.6, 0], c: '#a8d4ef' });
      b.box(1.1, 0.12, 1.1, { p: [0, 2.3, 0], c: '#b81e24' });
      break;
    case 'busstop':
      b.box(3.2, 0.08, 1.4, { p: [0, 2.3, 0], c: '#e9edf2' });
      for (const x of [-1.5, 1.5]) b.box(0.08, 2.3, 0.08, { p: [x, 0, -0.6], c: METAL });
      b.box(3.0, 1.7, 0.05, { p: [0, 0.4, -0.62], c: '#bfe2f5' });
      b.box(0.06, 1.8, 1.1, { p: [1.5, 0.35, 0], c: '#ff7a3d' });
      b.box(2.2, 0.08, 0.4, { p: [0, 0.48, -0.35], c: WOOD });
      break;
    case 'table': // cafe table with umbrella
      b.cyl(0.4, 0.4, 0.05, 10, { p: [0, 0.75, 0], c: '#f4f4f4' });
      b.cyl(0.04, 0.04, 2.3, 5, { c: METAL });
      b.add(new THREE.ConeGeometry(1.35, 0.55, 8, 1, true), { p: [0, 2.3, 0], paint: 1, c: '#ffffff' });
      b.add(new THREE.ConeGeometry(1.35, 0.55, 8, 1, true), { p: [0, 2.3, 0], r: [Math.PI, 0, 0], c: '#d8d8d8' });
      for (const a of [0, 2.1, 4.2]) { b.box(0.38, 0.06, 0.38, { p: [Math.cos(a) * 0.75, 0.45, Math.sin(a) * 0.75], c: '#c74f3a' }); b.box(0.06, 0.45, 0.06, { p: [Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75], c: METAL }); }
      break;
    case 'kiosk': {
      b.rbox(3.0, 2.5, 2.6, 0.08, { paint: 1, grad: [0.8, 1.0] });
      b.box(2.6, 1.0, 0.06, { p: [0, 1.2, 1.31], c: '#2c3442' });
      b.box(2.8, 0.18, 0.5, { p: [0, 1.0, 1.5], c: '#f2eee6' });
      // striped awning
      for (let i = 0; i < 8; i++) b.box(3.2 / 8, 0.08, 1.2, { p: [-1.6 + 3.2 / 16 + i * 3.2 / 8, 2.35, 1.6], r: [0.35, 0, 0], c: i % 2 ? '#ffffff' : '#e8473a' });
      b.box(3.2, 0.25, 2.8, { p: [0, 2.5, 0], c: '#f7f2e6' });
      b.box(1.6, 0.6, 0.12, { p: [0, 2.75, 1.0], c: '#ffd24a' });
      break; }
    case 'cart':
      b.box(1.6, 0.9, 0.9, { p: [0, 0.35, 0], paint: 1 });
      b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 10), { p: [-0.6, 0.3, 0.48], r: [Math.PI / 2, 0, 0], c: DARK });
      b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 10), { p: [0.6, 0.3, 0.48], r: [Math.PI / 2, 0, 0], c: DARK });
      b.cyl(0.03, 0.03, 1.4, 4, { p: [0, 1.25, 0], c: METAL });
      for (let i = 0; i < 8; i++) b.add(new THREE.ConeGeometry(1.1, 0.45, 3, 1, true, i * Math.PI / 4, Math.PI / 4), { p: [0, 2.7, 0], c: i % 2 ? '#ffffff' : '#ffb000' });
      break;
    case 'fountain': {
      const prof = [[2.6, 0], [2.9, 0], [2.95, 0.6], [2.7, 0.65], [2.6, 0.4], [0, 0.4]].map(p => new THREE.Vector2(p[0], p[1]));
      b.add(new THREE.LatheGeometry(prof, 24), { c: '#e8ddd0', grad: [0.8, 1.0] });
      b.cyl(2.62, 2.62, 0.06, 24, { p: [0, 0.48, 0], c: '#58b8e8' });
      b.cyl(0.35, 0.5, 1.4, 10, { p: [0, 0.4, 0], c: '#e8ddd0' });
      b.add(new THREE.LatheGeometry([[0, 0], [1.0, 0.25], [1.1, 0.4], [0, 0.3]].map(p => new THREE.Vector2(p[0], p[1])), 16), { p: [0, 1.75, 0], c: '#efe6da' });
      b.cyl(0.95, 0.95, 0.04, 16, { p: [0, 2.1, 0], c: '#7fd0f5' });
      b.cone(0.18, 1.1, 8, { p: [0, 2.1, 0], c: '#cdeeff' });
      break; }
    case 'planter':
      b.box(1.4, 0.55, 1.4, { c: '#c9b9a3', grad: [0.75, 1.0] });
      b.ico(0.6, 1, { p: [0, 0.8, 0], s: [1.1, 0.7, 1.1], paint: 1, grad: [0.75, 1.05], jitter: 0.12 });
      for (let i = 0; i < 5; i++) b.ico(0.12, 0, { p: [Math.cos(i * 1.3) * 0.45, 1.05, Math.sin(i * 1.3) * 0.45], c: ['#ff5d8f', '#ffd23f', '#ff8c42', '#ffffff', '#c86bff'][i] });
      break;
    case 'signal':
      b.cyl(0.08, 0.1, 3.6, 8, { c: '#6b7480' });
      b.box(0.08, 0.08, 2.2, { p: [0, 3.5, 1.1], c: '#6b7480' });
      b.box(0.42, 1.05, 0.12, { p: [0, 2.8, 2.05], c: '#f2c230' });
      b.box(0.34, 0.95, 0.3, { p: [0, 2.85, 2.15], c: '#2a2e35' });
      b.sphere(0.1, 8, 6, { p: [0, 3.6, 2.31], c: '#ff3b30' });
      b.sphere(0.1, 8, 6, { p: [0, 3.32, 2.31], c: '#5a4a1a' });
      b.sphere(0.1, 8, 6, { p: [0, 3.04, 2.31], c: '#1f5d32' });
      break;
    case 'ac':
      b.box(1.4, 0.8, 1.0, { c: '#cfd3d8', grad: [0.8, 1.0] });
      b.cyl(0.36, 0.36, 0.04, 12, { p: [-0.3, 0.8, 0], c: '#555b63' });
      b.cyl(0.36, 0.36, 0.04, 12, { p: [0.35, 0.8, 0], c: '#555b63' });
      break;
    case 'tank':
      for (const x of [-0.7, 0.7]) for (const z of [-0.7, 0.7]) b.cyl(0.06, 0.06, 1.2, 4, { p: [x, 0, z], c: '#5b3e2a' });
      b.cyl(1.1, 1.1, 1.8, 12, { p: [0, 1.2, 0], c: '#9b6b45', grad: [0.85, 1.05] });
      b.cone(1.2, 0.7, 12, { p: [0, 3.0, 0], c: '#6f4a30' });
      break;
    case 'solar':
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
        b.box(1.0, 0.06, 1.5, { p: [-1.1 + i * 1.1, 0.45, -0.85 + j * 1.7], r: [0.45, 0, 0], c: '#2a4f8f' });
        b.box(1.04, 0.05, 0.04, { p: [-1.1 + i * 1.1, 0.79, -1.5 + j * 1.7], r: [0.45, 0, 0], c: '#dfe6ee' });
        b.box(0.05, 0.5, 0.05, { p: [-1.1 + i * 1.1, 0, -0.4 + j * 1.7], c: '#9aa3ad' });
      }
      break;
    case 'hut':
      b.box(2.2, 2.3, 2.0, { c: '#d9d4cc', grad: [0.8, 1.0] });
      b.box(2.4, 0.15, 2.2, { p: [0, 2.3, 0], c: '#8d949c' });
      b.box(0.9, 1.8, 0.05, { p: [0, 0, 1.01], c: '#5f6b78' });
      break;
    case 'garden':
      b.box(3.6, 0.35, 3.6, { c: '#8a6f55' });
      b.box(3.4, 0.08, 3.4, { p: [0, 0.35, 0], c: '#5aa83a' });
      for (let i = 0; i < 6; i++) b.ico(0.45, 0, { p: [-1.2 + (i % 3) * 1.2, 0.65, i < 3 ? -0.9 : 0.9], s: [1, 0.8, 1], c: ['#4f9a35', '#6cbf45', '#3f8a3a'][i % 3] });
      break;
    case 'heli':
      b.cyl(1, 1, 0.08, 24, { c: '#3b4049' });
      b.add(new THREE.TorusGeometry(0.82, 0.05, 4, 32), { p: [0, 0.09, 0], r: [Math.PI / 2, 0, 0], c: '#ffd23a' });
      b.box(0.12, 0.02, 0.8, { p: [-0.25, 0.08, 0], c: '#ffffff' }); b.box(0.12, 0.02, 0.8, { p: [0.25, 0.08, 0], c: '#ffffff' }); b.box(0.5, 0.02, 0.12, { p: [0, 0.08, 0], c: '#ffffff' });
      break;
    case 'antenna':
      b.cyl(0.05, 0.08, 4.5, 5, { c: '#d0d4da' });
      b.box(0.8, 0.05, 0.05, { p: [0, 3.2, 0], c: '#d0d4da' });
      b.sphere(0.12, 6, 4, { p: [0, 4.55, 0], c: '#ff3b30' });
      break;
    case 'chimney':
      b.box(0.6, 1.4, 0.6, { c: '#9a4a3a', grad: [0.8, 1.0] });
      b.box(0.72, 0.12, 0.72, { p: [0, 1.4, 0], c: '#5a3a30' });
      break;
    case 'billboard':
      for (const x of [-1.6, 1.6]) b.box(0.12, 2.0, 0.12, { p: [x, 0, 0], c: METAL });
      b.box(4.6, 2.2, 0.15, { p: [0, 2.0, 0], paint: 1 });
      b.box(4.0, 0.5, 0.17, { p: [0, 3.2, 0], c: '#ffffff' });
      b.box(2.4, 0.4, 0.17, { p: [-0.6, 2.4, 0], c: '#1c1f26' });
      break;
    case 'fence':
      for (let i = 0; i < 5; i++) b.box(0.08, 0.9, 0.08, { p: [-2 + i, 0, 0], c: '#f4f1ea' });
      b.box(4.1, 0.08, 0.05, { p: [0, 0.7, 0], c: '#f4f1ea' }); b.box(4.1, 0.08, 0.05, { p: [0, 0.35, 0], c: '#f4f1ea' });
      break;
    case 'flowerbed':
      b.box(2.4, 0.3, 1.0, { c: '#a0826a' });
      for (let i = 0; i < 9; i++) b.ico(0.2, 0, { p: [-1 + (i % 5) * 0.5, 0.42, i < 5 ? -0.2 : 0.2], c: ['#ff4d6d', '#ffd23f', '#ff8fab', '#ffffff', '#b06bff', '#ff7b25'][i % 6] });
      b.box(2.2, 0.08, 0.8, { p: [0, 0.3, 0], c: '#4b8a2e' });
      break;
    case 'crate':
      b.box(0.56, 0.34, 0.44, { c: '#b98250', grad: [0.75, 1.05] });
      for (const z of [-0.23, 0.23]) b.box(0.6, 0.07, 0.03, { p: [0, 0.2, z], c: '#8f5f36' });
      for (let i = 0; i < 6; i++) b.ico(0.11, 0, { p: [-0.18 + (i % 3) * 0.18, 0.38, i < 3 ? -0.1 : 0.1], paint: 1, grad: [0.8, 1.1] });
      break;
    case 'roadblock':
      for (const x of [-0.75, 0.75]) { b.box(0.08, 1.0, 0.08, { p: [x, 0, 0], c: METAL }); b.box(0.1, 0.07, 0.7, { p: [x, 0, 0], c: METAL }); b.cyl(0.09, 0.09, 0.14, 6, { p: [x, 1.0, 0], c: '#ffb01f' }); }
      for (const y of [0.34, 0.68]) for (let i = 0; i < 6; i++) b.box(0.32, 0.24, 0.06, { p: [-0.8 + i * 0.32, y, 0], c: (i + (y > 0.5 ? 1 : 0)) % 2 ? '#ffffff' : '#f0542d' });
      break;
    case 'rubble':
      b.add(new THREE.ConeGeometry(1.25, 0.6, 9), { p: [0, 0.28, 0], c: '#8d6a4c', grad: [0.7, 1.0], jitter: 0.16 });
      for (const [x, y, z, s, c] of [[-0.5, 0.42, 0.3, 0.34, '#c9c2b6'], [0.4, 0.5, -0.2, 0.3, '#b3aca1'], [0.1, 0.62, 0.35, 0.24, '#d8d2c6'], [0.75, 0.24, 0.45, 0.26, '#c06a4c'], [-0.75, 0.2, -0.5, 0.28, '#b55a40'], [0.1, 0.3, -0.8, 0.26, '#c9c2b6']]) b.ico(s, 0, { p: [x, y, z], s: [1.2, 0.8, 1], c, grad: [0.75, 1.05], jitter: 0.1 });
      b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 4), { p: [0.3, 0.8, 0.1], r: [0.5, 0, 0.5], c: '#7a4a35' });
      break;
    case 'pipes':
      for (const z of [-0.95, 0.95]) b.box(1.9, 0.14, 0.16, { p: [0, 0, z], c: WOOD });
      for (const [x, y] of [[-0.62, 0.42], [0, 0.42], [0.62, 0.42], [-0.31, 0.93], [0.31, 0.93]]) {
        b.add(new THREE.CylinderGeometry(0.29, 0.29, 2.7, 10, 1, true), { p: [x, y, 0], r: [Math.PI / 2, 0, 0], c: '#4f9fd0', flat: false });
        for (const z of [-1.3, 1.3]) b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 10), { p: [x, y, z], r: [Math.PI / 2, 0, 0], c: '#3a7fae' });
        for (const z of [-1.39, 1.39]) b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.01, 8), { p: [x, y, z], r: [Math.PI / 2, 0, 0], c: '#15232e' });
      }
      break;
    case 'digger': {
      const Y = '#ffb81f', Y2 = '#e79a06';
      for (const x of [-0.85, 0.85]) { b.rbox(0.5, 0.62, 2.9, 0.2, { p: [x, 0, 0], c: '#2b2d33' }); for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.54, 7), { p: [x, 0.31, -0.96 + i * 0.64], r: [0, 0, Math.PI / 2], c: '#6b7078' }); }
      b.cyl(0.7, 0.8, 0.22, 10, { p: [0, 0.58, 0], c: '#3b3e45' });
      b.rbox(2.0, 0.85, 2.3, 0.14, { p: [0, 0.78, -0.35], c: Y, grad: [0.85, 1.05] });
      b.rbox(2.05, 0.5, 0.6, 0.12, { p: [0, 0.8, -1.5], c: Y2 });
      b.rbox(0.95, 1.15, 1.15, 0.08, { p: [-0.48, 1.55, 0.15], c: Y }); b.box(1.0, 0.68, 0.9, { p: [-0.48, 1.82, 0.16], c: GLASS }); b.box(0.78, 0.68, 1.2, { p: [-0.48, 1.82, 0.16], c: GLASS });
      b.box(0.26, 0.4, 2.1, { p: [0.5, 1.95, 1.0], r: [-0.62, 0, 0], c: Y }); b.box(0.22, 0.34, 1.6, { p: [0.5, 1.75, 2.35], r: [0.95, 0, 0], c: Y2 });
      b.add(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6), { p: [0.5, 2.45, 1.45], r: [1.2, 0, 0], c: '#d5d9df' });
      b.box(0.8, 0.55, 0.6, { p: [0.5, 0.55, 2.75], c: '#4a4e57', grad: [0.8, 1.1] }); for (const x of [0.2, 0.4, 0.6, 0.8]) b.box(0.08, 0.1, 0.22, { p: [x, 0.5, 3.1], c: '#cfd3d9' });
      break; }
    case 'mixer':
      b.rbox(2.1, 1.7, 1.7, 0.18, { p: [0, 0.5, 2.1], c: '#f4f1ea', grad: [0.85, 1.05] }); b.box(1.9, 0.65, 0.06, { p: [0, 1.35, 2.96], c: GLASS }); b.box(2.14, 0.5, 0.9, { p: [0, 1.4, 2.1], c: GLASS });
      b.box(1.9, 0.3, 5.6, { p: [0, 0.45, 0.1], c: '#2b2c31' }); b.box(2.14, 0.22, 1.74, { p: [0, 0.75, 2.1], c: '#ff7a2a' });
      b.add(new THREE.CylinderGeometry(0.62, 1.15, 1.5, 12), { p: [0, 2.15, -1.55], r: [-1.25, 0, 0], c: '#ffffff', flat: false }); b.add(new THREE.CylinderGeometry(1.16, 1.16, 0.7, 12), { p: [0, 1.82, -0.5], r: [-1.25, 0, 0], c: '#ff7a2a', flat: false }); b.add(new THREE.CylinderGeometry(1.15, 0.7, 0.9, 12), { p: [0, 1.56, 0.26], r: [-1.25, 0, 0], c: '#ffffff', flat: false });
      b.box(0.7, 0.9, 0.12, { p: [0, 1.5, -2.6], r: [0.5, 0, 0], c: '#8a919b' });
      for (const z of [-1.9, -0.8, 2.1]) for (const x of [-0.95, 0.95]) b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.36, 9), { p: [x, 0.46, z], r: [0, 0, Math.PI / 2], c: '#1e1f24' });
      break;
    case 'crane': {
      const Y = '#ffc22b';
      b.box(3.0, 0.5, 3.0, { c: '#b9b2a6', grad: [0.8, 1] });
      for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) b.box(0.14, 13.5, 0.14, { p: [x, 0.5, z], c: Y });
      for (let i = 0; i < 9; i++) { const y = 1.25 + i * 1.5, r = i % 2 ? 0.96 : -0.96; for (const z of [-0.5, 0.5]) b.box(0.08, 1.75, 0.08, { base: false, p: [0, y, z], r: [0, 0, r * 0.62], c: Y }); for (const x of [-0.5, 0.5]) b.box(0.08, 1.75, 0.08, { base: false, p: [x, y, 0], r: [r * 0.62, 0, 0], c: Y }); }
      b.rbox(1.3, 1.3, 1.3, 0.1, { p: [0.2, 14, 0.9], c: '#ffffff' }); b.box(1.32, 0.6, 0.9, { p: [0.2, 14.45, 1.15], c: GLASS });
      b.box(0.16, 2.4, 0.16, { p: [0, 14, 0], c: Y });
      for (const y of [14.3, 15.1]) b.box(9.5, 0.14, 0.14, { p: [2.4, y, 0], c: Y }); for (let i = 0; i < 9; i++) b.box(0.07, 1.0, 0.07, { p: [-1.9 + i * 1.05, 14.25, 0], r: [0, 0, i % 2 ? 0.6 : -0.6], c: Y });
      b.box(1.3, 1.3, 1.1, { p: [-2.1, 13.5, 0], c: '#8d949c', grad: [0.8, 1] });
      b.box(0.05, 4.2, 0.05, { p: [5.6, 10.1, 0], c: '#33363d' }); b.box(1.3, 0.5, 0.5, { p: [5.6, 9.6, 0], c: '#f0542d' });
      b.sphere(0.16, 6, 4, { p: [0, 16.5, 0], c: '#ff3b30' });
      break; }
    case 'statue':
      b.box(1.6, 1.0, 1.6, { c: '#d8cfc2', grad: [0.75, 1] });
      b.cyl(0.25, 0.32, 1.2, 8, { p: [0, 1.0, 0], c: '#5e9c8a' });
      b.sphere(0.25, 8, 6, { p: [0, 2.45, 0], c: '#5e9c8a' });
      b.box(0.15, 0.8, 0.15, { p: [0.3, 1.9, 0], r: [0, 0, -0.6], c: '#5e9c8a' });
      break;
  }
  return b.build();
}

/** The three great pieces of the last minute. */
export function great(kind) {
  const b = new GB(), V = (pts) => pts.map(p => new THREE.Vector2(p[0], p[1]));
  if (kind === 'stadium') {
    const Z = [1, 1, 0.86], N = 40;
    // outer wall, colonnade and the white roof ring
    b.add(new THREE.LatheGeometry(V([[9.5, 0], [9.5, 0.7], [9.2, 0.7], [9.2, 5.6], [9.75, 5.9], [9.75, 6.5], [9.2, 6.6]]), N), { s: Z, c: '#efe4d2', grad: [0.72, 1.05], flat: false });
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; b.box(0.55, 5.2, 0.5, { p: [Math.cos(a) * 9.35, 0.7, Math.sin(a) * 9.35 * 0.86], r: [0, -a, 0], c: '#fffaf0', grad: [0.8, 1] }); b.box(0.12, 2.6, 1.15, { p: [Math.cos(a + 0.13) * 9.2, 1.1, Math.sin(a + 0.13) * 9.2 * 0.86], r: [0, -a - 0.13, 0], c: i % 2 ? '#2b62b8' : '#274a86' }); }
    b.add(new THREE.LatheGeometry(V([[9.75, 7.6], [9.9, 8.1], [6.7, 9.3], [6.6, 9.05], [9.75, 7.6]]), N), { s: Z, c: '#f7f9fc', grad: [0.82, 1.05], flat: false });
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * Math.PI * 2; b.box(0.22, 1.9, 0.22, { p: [Math.cos(a) * 9.5, 6.4, Math.sin(a) * 9.5 * 0.86], c: '#aeb8c6' }); }
    // stands: two tiers in club colours
    const S = ['#e8433f', '#ffffff', '#2f7de1', '#ffffff', '#ffc531', '#ffffff'];
    for (let i = 0; i < 18; i++) {
      const g = k => new THREE.LatheGeometry(V(k), 3, i / 18 * Math.PI * 2, Math.PI * 2 / 18 - 0.03);
      b.add(g([[9.2, 6.6], [8.9, 6.5], [7.3, 4.6], [7.3, 3.9]]), { s: Z, c: S[i % 6], grad: [0.72, 1.05], flat: false });
      b.add(g([[7.3, 3.9], [7.1, 3.8], [5.3, 1.4], [5.3, 0.6]]), { s: Z, c: S[(i + 3) % 6], grad: [0.72, 1.05], flat: false });
    }
    // the pitch
    for (let i = 0; i < 8; i++) b.box(1.05, 0.5, 5.6, { p: [-3.68 + i * 1.05, 0, 0], c: i % 2 ? '#4fa83a' : '#63bf49' });
    b.cyl(5.35, 5.35, 0.42, 28, { s: Z, c: '#c96f4a' });
    for (const z of [-2.6, 2.6]) b.box(8, 0.03, 0.1, { p: [0, 0.5, z], c: '#ffffff' }); for (const x of [-4, 0, 4]) b.box(0.1, 0.03, 5.2, { p: [x, 0.5, 0], c: '#ffffff' });
    b.add(new THREE.TorusGeometry(0.95, 0.05, 3, 20), { p: [0, 0.52, 0], r: [Math.PI / 2, 0, 0], c: '#ffffff' });
    // floodlights and pennants
    for (const [x, z] of [[-7, -6], [7, -6], [-7, 6], [7, 6]]) {
      b.cyl(0.13, 0.2, 10.5, 6, { p: [x, 0, z], c: '#8d98a8' }); const yaw = Math.atan2(-x, -z);
      b.box(2.1, 1.3, 0.2, { p: [x, 10.2, z], r: [0.35, yaw, 0], c: '#3c4450' }); b.box(1.85, 1.05, 0.24, { p: [x * 0.995, 10.3, z * 0.995], r: [0.35, yaw, 0], c: '#fff6cf' });
    }
    for (let i = 0; i < 8; i++) { const a = (i + 0.25) / 8 * Math.PI * 2, x = Math.cos(a) * 9.6, z = Math.sin(a) * 9.6 * 0.86; b.cyl(0.05, 0.05, 2.4, 4, { p: [x, 8, z], c: '#f0f0f0' }); b.box(1.1, 0.6, 0.05, { p: [x + 0.55, 9.7, z], c: S[(i % 3) * 2] }); }
    return b.build();
  }
  if (kind === 'ferrisBase') {
    b.box(18, 0.5, 7.2, { c: '#d8cdbd', grad: [0.8, 1] }); b.box(17.4, 0.16, 6.6, { p: [0, 0.5, 0], c: '#b06a45' });
    for (const z of [-1.9, 1.9]) {
      for (const x of [-1, 1]) b.add(new THREE.CylinderGeometry(0.2, 0.34, 11.4, 7), { p: [x * 2.55, 5.5, z], r: [0, 0, x * 0.47], c: '#f6f8fb', grad: [0.85, 1.05], flat: false });
      b.box(4.4, 0.26, 0.26, { p: [0, 4.4, z], c: '#ff5a5f' }); b.add(new THREE.CylinderGeometry(0.85, 0.85, 0.5, 14), { p: [0, 10.6, z], r: [Math.PI / 2, 0, 0], c: '#ffc531' });
    }
    b.add(new THREE.CylinderGeometry(0.3, 0.3, 4.4, 8), { p: [0, 10.6, 0], r: [Math.PI / 2, 0, 0], c: '#8d98a8' });
    // ticket booth, railings, bulbs along the deck
    b.rbox(2.2, 2.1, 1.8, 0.08, { p: [-6.6, 0.66, 1.9], c: '#ff5a5f' }); b.box(1.5, 0.8, 0.06, { p: [-6.6, 1.5, 2.82], c: GLASS }); b.cone(1.7, 1.2, 8, { p: [-6.6, 2.76, 1.9], c: '#ffffff' });
    for (let i = 0; i < 13; i++) { if (i > 4 && i < 8) continue; b.box(0.08, 0.8, 0.08, { p: [-8.4 + i * 1.4, 0.66, 3.3], c: '#ffffff' }); }
    for (const x of [-5.6, 5.6]) b.box(5.7, 0.07, 0.07, { p: [x, 1.4, 3.3], c: '#ffffff' });
    for (let i = 0; i < 15; i++) b.sphere(0.14, 5, 4, { p: [-8.4 + i * 1.2, 0.42, 3.64], c: i % 2 ? '#ffe14a' : '#ffffff' });
    return b.build();
  }
  if (kind === 'ferrisWheel') {
    for (const z of [-1.25, 1.25]) {
      b.add(new THREE.TorusGeometry(7.6, 0.17, 5, 40), { p: [0, 0, z], c: '#ffffff', flat: false }); b.add(new THREE.TorusGeometry(5.2, 0.1, 4, 32), { p: [0, 0, z], c: '#ffc531', flat: false });
      for (let i = 0; i < 6; i++) b.box(15.2, 0.13, 0.13, { base: false, p: [0, 0, z], r: [0, 0, i * Math.PI / 6], c: i % 2 ? '#ffffff' : '#ff5a5f' });
    }
    b.add(new THREE.CylinderGeometry(1.1, 1.1, 2.9, 14), { r: [Math.PI / 2, 0, 0], c: '#ff5a5f' }); b.add(new THREE.CylinderGeometry(0.6, 0.6, 3.1, 10), { r: [Math.PI / 2, 0, 0], c: '#ffe14a' });
    // round gondolas look right at any angle, so the wheel can turn as one piece
    const C = ['#ff5a5f', '#3fa7ff', '#ffd23f', '#43d17a', '#b06bff', '#ff8c42'];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.cos(a) * 7.6, y = Math.sin(a) * 7.6; b.sphere(0.98, 10, 7, { p: [x, y, 0], c: C[i % 6] }); b.add(new THREE.CylinderGeometry(1.02, 1.02, 0.5, 12), { p: [x, y, 0], r: [Math.PI / 2, 0, 0], c: GLASS }); b.add(new THREE.CylinderGeometry(0.09, 0.09, 2.7, 5), { p: [x, y, 0], r: [Math.PI / 2, 0, 0], c: '#e7ecf3' }); }
    return b.build();
  }
  // spire: a stepped plinth, fins that run up the glass shaft, gold rings and a crown
  b.cyl(9.6, 10.2, 1.0, 8, { c: '#d9cdb9', grad: [0.8, 1] }); b.cyl(8.6, 9.0, 1.2, 8, { p: [0, 1, 0], c: '#eadfcb' }); b.cyl(7.3, 7.9, 3.2, 8, { p: [0, 2.2, 0], c: '#f6eddd', grad: [0.85, 1.05] });
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) / 8 * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a);
    b.box(0.1, 2.4, 2.2, { p: [cx * 7.15, 2.3, cz * 7.15], r: [0, -a, 0], c: '#2c4a78' });
    b.box(1.5, 41, 0.6, { p: [cx * 6.9, 2, cz * 6.9], r: [0, -a, 0], c: '#f4f7fb', grad: [0.8, 1.05] });
    b.box(1.2, 30, 0.5, { p: [cx * 5.35, 41, cz * 5.35], r: [0, -a, 0], c: '#f4f7fb', grad: [0.9, 1.05] });
    b.box(0.9, 20, 0.4, { p: [cx * 3.7, 70, cz * 3.7], r: [0, -a, 0], c: '#f4f7fb' });
    b.cone(0.5, 3.4, 4, { p: [cx * 3.7, 90, cz * 3.7], c: '#ffc531' });
  }
  for (const [y, r] of [[41.6, 7.5], [69.6, 5.9], [88.6, 4.1]]) { b.add(new THREE.CylinderGeometry(r, r, 1.1, 24), { p: [0, y, 0], c: '#ffc531', flat: false }); b.add(new THREE.CylinderGeometry(r * 0.86, r, 0.7, 24), { p: [0, y + 0.9, 0], c: '#fff1b8', flat: false }); }
  b.add(new THREE.LatheGeometry(V([[3.4, 89], [3.2, 92], [1.9, 95], [0.9, 98], [0.35, 104], [0.05, 112]]), 16), { c: '#ffd34d', grad: [0.85, 1.1], flat: false });
  b.sphere(0.9, 10, 8, { p: [0, 99.6, 0], c: '#ff5a5f' });
  return b.build();
}

// Gable roof: unit footprint 1x1, height 1, ridge along z, with overhang built-in
export function gableRoof() {
  const b = new GB();
  const sh = new THREE.Shape(); sh.moveTo(-0.56, 0); sh.lineTo(0.56, 0); sh.lineTo(0, 1); sh.lineTo(-0.56, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false });
  g.translate(0, 0, -0.55);
  b.add(g, { paint: 1 });
  return b.build();
}

// Facade boxes / cylinders (unit footprint, y 0..1) with a `facade` attribute (u, v, axis, kind)
export function facadeBox() {
  const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(); g.translate(0, 0.5, 0);
  const p = g.attributes.position, n = g.attributes.normal; const fa = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
    let a;
    if (Math.abs(ny) > 0.5) a = [x + 0.5, z + 0.5, 0, 1];
    else if (Math.abs(nx) > 0.5) a = [nx > 0 ? 0.5 - z : z + 0.5, y, 2, 0];
    else a = [nz > 0 ? x + 0.5 : 0.5 - x, y, 0, 0];
    fa.set(a, i * 4);
  }
  g.setAttribute('facade', new THREE.BufferAttribute(fa, 4)); g.deleteAttribute('uv');
  g.computeBoundingSphere();
  return g;
}
export function facadeCyl() {
  const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 28, 1).toNonIndexed(); g.translate(0, 0.5, 0);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; const fa = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const ny = n.getY(i);
    const a = Math.abs(ny) > 0.5 ? [p.getX(i) + 0.5, p.getZ(i) + 0.5, 0, 2] : [uv.getX(i), p.getY(i), 1, 0];
    fa.set(a, i * 4);
  }
  g.setAttribute('facade', new THREE.BufferAttribute(fa, 4)); g.deleteAttribute('uv');
  g.computeBoundingSphere();
  return g;
}
