// The motorcycle: one rigidly skinned mesh (a draw call per material) posed every frame, with turning wheels, a steering fork,
// a swinging rear arm and working suspension. An invented machine, no real make.
import * as THREE from 'three';

// ------------------------------------------------------------------ rig builder
class RigBuilder {
  constructor() { this.parts = []; }
  add(geo, bone, slot, color, uvFn = null) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    const n = g.attributes.position.count;
    if (!g.attributes.normal) g.computeVertexNormals();
    const uv = new Float32Array(n * 2);
    if (uvFn && g.attributes.uv) { for (let i = 0; i < n; i++) { const r = uvFn(g.attributes.uv.getX(i), g.attributes.uv.getY(i)); uv[i * 2] = r[0]; uv[i * 2 + 1] = r[1]; } }
    else for (let i = 0; i < n; i++) { uv[i * 2] = 0.03; uv[i * 2 + 1] = 0.03; }
    const c = new THREE.Color(color); const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { si[i * 4] = bone; sw[i * 4] = 1; }
    this.parts.push({ slot, pos: g.attributes.position.array, nor: g.attributes.normal.array, uv, col, si, sw, n });
  }
  build(materials, nBones) {
    this.parts.sort((a, b) => a.slot - b.slot);
    const N = this.parts.reduce((a, p) => a + p.n, 0);
    const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), col = new Float32Array(N * 3), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4);
    const g = new THREE.BufferGeometry(); let o = 0, gs = 0, cur = -1;
    for (const p of this.parts) {
      if (p.slot !== cur) { if (cur >= 0) g.addGroup(gs, o - gs, cur); cur = p.slot; gs = o; }
      pos.set(p.pos, o * 3); nor.set(p.nor, o * 3); uv.set(p.uv, o * 2); col.set(p.col, o * 3); si.set(p.si, o * 4); sw.set(p.sw, o * 4); o += p.n;
    }
    g.addGroup(gs, o - gs, cur);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const mesh = new THREE.SkinnedMesh(g, materials);
    const bones = []; for (let i = 0; i < nBones; i++) { const b = new THREE.Bone(); bones.push(b); mesh.add(b); }
    const sk = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4()));
    mesh.bind(sk, new THREE.Matrix4());
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
    return { mesh, bones };
  }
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

function wheel(rb, bone, paint, rear, low) {
  const R = BIKE.wheelR, t = rear ? 0.088 : 0.062, n = low ? 26 : 44;
  rb.add(new THREE.TorusGeometry(R - t, t, low ? 8 : 12, n).rotateY(Math.PI / 2).scale(rear ? 1.12 : 1.05, 1, 1), bone, 1, '#161618');
  for (let i = 0; i < (low ? 14 : 26); i++) for (const s of [-1, 1]) rb.add(new THREE.BoxGeometry(t * 0.5, 0.006, 0.02).rotateY(s * 0.6).translate(s * t * 0.5, R - 0.004 - t * 0.12, 0).rotateX((i + (s > 0 ? 0.5 : 0)) / (low ? 14 : 26) * Math.PI * 2), bone, 1, '#0c0c0d');   // tread
  rb.add(new THREE.TorusGeometry(R - t * 1.95, 0.02, 6, n).rotateY(Math.PI / 2).scale(rear ? 2.6 : 1.9, 1, 1), bone, 0, paint.rim);
  for (let i = 0; i < 5; i++) for (const k of [-0.13, 0.13]) rb.add(new THREE.BoxGeometry(0.03, R - t * 1.95 - 0.04, 0.026).translate(0, (R - t * 1.95 + 0.04) / 2, 0).rotateX(i / 5 * Math.PI * 2 + k), bone, 0, paint.rim);
  rb.add(drum(0.05, rear ? 0.16 : 0.13, 0, 0, 0), bone, 2, '#8d929a');
  for (const x of rear ? [-0.085] : [-0.07, 0.07]) { rb.add(new THREE.CylinderGeometry(0.135, 0.135, 0.006, low ? 18 : 28, 1).rotateZ(Math.PI / 2).translate(x, 0, 0), bone, 2, '#a9aeb6'); rb.add(drum(0.075, 0.014, x, 0, 0), bone, 1, '#2a2c30'); }
  if (rear) rb.add(drum(0.105, 0.012, 0.09, 0, 0, 24), bone, 2, '#c9a24a');   // sprocket
}

export function buildBike(paint, quality = 'high') {
  const low = quality === 'low', rb = new RigBuilder(), B = BIKE, F = paint.frame, A = paint.acc, DARK = '#1b1c1f', STEEL = '#b4b9c1', IRON = '#4a4e55';
  // engine: a leaning twin with fins, side covers and a sump
  rb.add(slab([[-0.2, 0.3], [0.26, 0.27], [0.33, 0.42], [0.2, 0.52], [-0.2, 0.52]], 0.3, 0.035), 0, 1, '#2b2e33');
  for (let i = 0; i < 6; i++) rb.add(new THREE.BoxGeometry(0.29 - (i % 2) * 0.05, 0.024, 0.23 - (i % 2) * 0.04).translate(0, 0.52 + i * 0.03, 0).rotateX(0.16).translate(0, 0, 0.03), 0, i % 2 ? 1 : 2, i % 2 ? '#26282c' : IRON);
  rb.add(block(0.27, 0.06, 0.24, 0, 0.71, 0.14, 0.16), 0, 2, STEEL);
  for (const s of [-1, 1]) { rb.add(drum(0.1, 0.03, s * 0.165, 0.41, 0.06, 22), 0, 2, STEEL); rb.add(drum(0.066, 0.034, s * 0.168, 0.41, 0.06, 18), 0, 0, A); rb.add(drum(0.075, 0.03, s * 0.158, 0.42, -0.13, 20), 0, 2, '#7d828a'); }
  // frame tubes, radiator and the arm's pivot
  for (const s of [-1, 1]) {
    rb.add(bent([V(s * 0.05, 0.92, 0.4), V(s * 0.15, 0.78, 0.2), V(s * 0.155, 0.7, -0.08), V(s * 0.13, 0.44, -0.23)], 0.024), 0, 0, F);
    rb.add(bent([V(s * 0.05, 0.82, 0.45), V(s * 0.13, 0.55, 0.36), V(s * 0.12, 0.29, 0.22)], 0.017, 14), 0, 0, F);
    rb.add(tubeBetween(V(s * 0.12, 0.7, -0.16), V(s * 0.07, 0.86, -0.66), 0.014), 0, 0, F);
  }
  rb.add(block(0.27, 0.23, 0.045, 0, 0.62, 0.4, -0.18), 0, 1, '#1f2124'); for (let i = 0; i < 5; i++) rb.add(block(0.25, 0.008, 0.05, 0, 0.54 + i * 0.04, 0.4 + (0.08 - i * 0.04) * 0.18, -0.18), 0, 2, IRON);
  rb.add(drum(0.03, 0.27, 0, 0.44, -0.22), 0, 2, IRON);
  // tank, stripe, side panels, seat and tail
  const TANK = [[0.33, 0.83], [0.36, 0.95], [0.27, 1.02], [0.08, 1.02], [-0.07, 0.93], [-0.12, 0.81], [0.1, 0.78]];
  rb.add(slab(TANK, 0.27, 0.075, low ? 3 : 5), 0, 0, F); rb.add(slab(TANK.map(([z, y]) => [z * 1.01, y + 0.004]), 0.075, 0.03, 2), 0, 0, A);
  rb.add(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 14).translate(0, 1.098, 0.19), 0, 2, STEEL);   // filler cap
  for (const s of [-1, 1]) { rb.add(slab([[0.35, 0.7], [0.46, 0.86], [0.24, 0.84], [0.1, 0.74]], 0.03, 0.012, 2).translate(s * 0.165, 0, 0), 0, 0, A); rb.add(slab([[-0.08, 0.6], [-0.1, 0.77], [-0.42, 0.8], [-0.3, 0.68]], 0.025, 0.01, 2).translate(s * 0.125, 0, 0), 0, 0, F); }
  rb.add(slab([[-0.04, 0.83], [-0.1, 0.8], [-0.52, 0.83], [-0.6, 0.9], [-0.42, 0.885], [-0.26, 0.85]], 0.23, 0.035, 3), 0, 1, '#141416');
  rb.add(slab([[-0.5, 0.82], [-0.52, 0.94], [-0.66, 0.985], [-0.9, 0.985], [-0.72, 0.87]], 0.17, 0.04, 3), 0, 0, F); rb.add(slab([[-0.56, 0.95], [-0.68, 0.992], [-0.88, 0.992], [-0.72, 0.945]], 0.05, 0.02, 2), 0, 0, A);
  rb.add(block(0.11, 0.035, 0.03, 0, 0.965, -0.93), 0, 0, '#ff2418');
  rb.add(slab([[-0.78, 0.86], [-0.84, 0.86], [-0.98, 0.62], [-0.94, 0.61]], 0.1, 0.008, 1), 0, 1, DARK); rb.add(block(0.15, 0.1, 0.008, 0, 0.67, -0.985, 0.35), 0, 1, '#e9e4d0');
  // exhaust: two pipes down the front, one fat can on the right
  for (const s of [-1, 1]) rb.add(bent([V(s * 0.07, 0.66, 0.2), V(s * 0.08, 0.6, 0.36), V(s * 0.08, 0.36, 0.36), V(s * 0.05, 0.25, 0.18), V(-0.08, 0.25, -0.06), V(-0.15, 0.33, -0.26)], 0.021, low ? 14 : 26), 0, 2, '#c39a6a');
  rb.add(tubeBetween(V(-0.15, 0.33, -0.25), V(-0.195, 0.5, -0.52), 0.026, 0.05, 12), 0, 2, STEEL); rb.add(tubeBetween(V(-0.195, 0.5, -0.52), V(-0.225, 0.66, -0.84), 0.056, 0.056, 14), 0, 2, '#8f949c'); rb.add(tubeBetween(V(-0.225, 0.66, -0.84), V(-0.23, 0.68, -0.88), 0.057, 0.036, 14), 0, 1, DARK);
  // pegs with their hangers, chain
  for (const s of [-1, 1]) { rb.add(tubeBetween(V(s * 0.13, 0.5, -0.26), V(s * 0.145, 0.4, -0.2), 0.016), 0, 2, IRON); rb.add(drum(0.017, 0.1, s * 0.19, 0.39, -0.2, 10), 0, 1, DARK); }
  for (const y of [0.05, -0.06]) rb.add(tubeBetween(V(0.1, 0.42 + y, -0.14), V(0.1, B.RA.y + y * 1.6, B.RA.z), 0.009, 0.009, 5), 8, 2, '#5a5648');
  // swinging arm (bone 8) with a rear mudguard, and the shock
  for (const s of [-1, 1]) { const g = tubeBetween(V(s * 0.12, 0.44, -0.22), V(s * 0.115, B.RA.y, B.RA.z - 0.02), 0.034, 0.026, 6); rb.add(g, 8, 0, paint.fork); rb.add(drum(0.032, 0.03, s * 0.125, B.RA.y, B.RA.z, 10), 8, 2, STEEL); }
  rb.add(new THREE.TorusGeometry(0.36, 0.05, 5, 14, 1.15).scale(1, 1, 1.5).rotateY(Math.PI / 2).rotateX(0.35).translate(0, B.RA.y, B.RA.z), 8, 1, DARK);
  rb.add(tubeBetween(V(0, 0.74, -0.2), V(0, 0.47, -0.34), 0.022), 0, 2, '#2a2c30'); const q = new THREE.Quaternion().setFromUnitVectors(_up, V(0, -0.27, -0.14).normalize()), coil = []; for (let i = 0; i <= (low ? 24 : 48); i++) { const t = i / (low ? 24 : 48), a = t * Math.PI * 12; coil.push(V(Math.cos(a) * 0.045, t * 0.27, Math.sin(a) * 0.045).applyQuaternion(q).add(V(0, 0.73, -0.205))); } rb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), low ? 40 : 90, 0.009, 4), 0, 0, A);
  // steering (bone 1, drawn from HB): fork, clamps, bars, headlight in a small cowl; the lower legs (bone 7) slide
  const P = B.HB, ax = B.axis, rel = (v) => v.clone().sub(P), on = (g) => g.translate(-P.x, -P.y, -P.z), FAr = rel(B.FA), tilt = new THREE.Quaternion().setFromUnitVectors(_up, ax);
  for (const k of [B.HT.clone().addScaledVector(ax, 0.02), B.HB]) { const g = new THREE.BoxGeometry(0.25, 0.035, 0.07).applyQuaternion(tilt), r = rel(k); rb.add(g.translate(r.x, r.y, r.z), 1, 1, DARK); }
  for (const x of [-0.105, 0.105]) { const top = rel(B.HT.clone().addScaledVector(ax, 0.05)).add(V(x, 0, 0)), end = FAr.clone().add(V(x, 0, 0)), mid = end.clone().addScaledVector(ax, 0.34); rb.add(tubeBetween(top, mid.clone().addScaledVector(ax, -0.04), 0.026, 0.026, 12), 1, 2, '#e0b84a'); rb.add(tubeBetween(mid, end.clone().addScaledVector(ax, -0.03), 0.034, 0.03, 12), 7, 0, paint.fork); rb.add(block(0.03, 0.09, 0.05, end.x * 1.0 + Math.sign(x) * -0.02, end.y + 0.1, end.z - 0.09), 7, 1, A === '#ffffff' ? DARK : A); }
  rb.add(new THREE.TorusGeometry(0.36, 0.046, 6, 18, 1.55).scale(1, 1, 1.5).rotateY(Math.PI / 2).rotateX(0.5).translate(FAr.x, FAr.y, FAr.z), 7, 0, F);   // front mudguard
  const bar = [V(-0.41, 1.1, 0.24), V(-0.24, 1.085, 0.31), V(-0.09, 1.045, 0.37), V(0.09, 1.045, 0.37), V(0.24, 1.085, 0.31), V(0.41, 1.1, 0.24)].map(rel); rb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bar), 24, 0.013, 7), 1, 1, '#26272a');
  for (const s of [-1, 1]) {
    rb.add(tubeBetween(rel(V(s * 0.3, 1.092, 0.29)), rel(V(s * 0.425, 1.1, 0.235)), 0.02, 0.02, 10), 1, 1, '#101012'); rb.add(tubeBetween(rel(V(s * 0.27, 1.09, 0.33)), rel(V(s * 0.4, 1.09, 0.31)), 0.007, 0.006, 5), 1, 2, STEEL);
    rb.add(tubeBetween(rel(V(s * 0.25, 1.09, 0.31)), rel(V(s * 0.33, 1.25, 0.33)), 0.007, 0.007, 5), 1, 1, DARK); rb.add(on(ball(0.06, 0.036, 0.014, s * 0.35, 1.265, 0.33)), 1, 1, DARK); rb.add(on(ball(0.05, 0.028, 0.008, s * 0.35, 1.265, 0.32)), 1, 2, '#cfe4f2');
  }
  rb.add(on(slab([[0.44, 0.88], [0.5, 0.83], [0.62, 0.86], [0.62, 0.97], [0.5, 1.13], [0.43, 1.06]], 0.2, 0.05, 3)), 1, 0, F); rb.add(on(ball(0.085, 0.075, 0.03, 0, 0.92, 0.655)), 1, 2, '#e6e9ee'); rb.add(on(ball(0.07, 0.06, 0.03, 0, 0.92, 0.668)), 1, 0, '#fff6d8');
  rb.add(on(slab([[0.5, 1.12], [0.52, 1.13], [0.43, 1.25], [0.415, 1.245]], 0.16, 0.006, 1)), 1, 2, '#6d8794');   // little screen
  wheel(rb, 2, paint, false, low); wheel(rb, 3, paint, true, low);
  const mats = [
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0.25, envMapIntensity: 1.25 }),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0.0 }),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.9, envMapIntensity: 1.3 }),
  ];
  const { mesh, bones } = rb.build(mats, 9);
  return { mesh, bones, mats };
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
