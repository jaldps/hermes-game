// A rider: body + face + hair + clothes in one skinned mesh, and the poses (on the bike, standing in the menu, tumbling).
import * as THREE from 'three';
import { RigBuilder, BONES } from './base/rig.js';
import { createRiderMaterial, skinTone } from './look.js';
import { makeRealCtx, realProps, buildSkin, buildFootwear, mouthOf, bodyOf, scalp } from './base/realbody.js';
import { PEOPLE } from './base/people.js';
import { makeBody, cutBody, FACES } from './body.js';
import { unfold } from './cards.js';
import { transfer } from './transfer.js';
import { gesture } from './victory.js';
import { buildStyle, HAIR_COLORS, LIPS, SKINS } from './hair.js';
import { pieceOf, dyeOf, LONG, CLOSE, BARE } from './wardrobe.js';

const BI = Object.fromEntries(BONES.map((b, i) => [b, i])), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion();
/** the shared material darkens colours; the new clothes should look like their swatch */
const up = (c) => { let r = 0; for (const s of [16, 8, 0]) r |= Math.round(255 * Math.pow(((c >> s) & 255) / 255, 0.5)) << s; return r; }, exact = (c) => (typeof c === 'function' ? (...a) => up(c(...a)) : up(c));
/** The back of a woman's body from the legs to the waist as one plain curve: depth(y) and width(y), falling straight from the fullest point down. */
function seatOf(R) {
  const T = R.J.thighL[1], y0 = T - 0.16, n = 24, h = 0.42 / n, B = [], W = []; let fork = 9;
  for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && Math.abs(R.P[i * 3]) < 0.006 && R.P[i * 3 + 1] > y0 - 0.06) fork = Math.min(fork, R.P[i * 3 + 1]);
  for (let k = 0; k <= n; k++) { let b = 0.02, w = 0.05; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.05 && Math.abs(R.P[i * 3 + 1] - y0 - k * h) < 0.016) { b = Math.max(b, -R.P[i * 3 + 2]); w = Math.max(w, Math.abs(R.P[i * 3])); } B.push(b); W.push(w); }
  const F = B.slice(); for (let k = n - 1; k >= 0; k--) F[k] = Math.max(F[k], F[k + 1] - 0.004); const at = (l, y) => { const t = Math.min(n - 0.001, Math.max(0, (y - y0) / h)), k = Math.floor(t); return l[k] + (l[k + 1] - l[k]) * (t - k); };
  return { fork, top: y0 + 0.42, shape: (y, fall) => at(fall ? F : B, y), width: (y) => at(W, y) };
}
const ARM = new Set(BONES.map((b, i) => (/[aA]rm|hand/.test(b) ? i : -1)));
const c01 = (v) => Math.min(1, Math.max(0, v)), ease = (v) => { v = c01(v); return v * v * (3 - 2 * v); };
/** Cloth spans the seat from side to side instead of following it, and stays with the hips when the legs move. lay = [distance from the body, falls straight down]. */
function hang(d, seat, [gap, fall], J) {
  const T = J.thighL[1], moved = [], inner = new Map(d.rim ? [...d.rim].map(([a, b]) => [b, a]) : []), dz = new Map(), to0 = (x, y, w) => -(seat.shape(y, fall) + gap) * (1 - Math.min(0.995, x / w) ** 2.2) ** (1 / 2.2); d.pos = Array.from(d.pos); d.sw = Array.from(d.sw); d.si = Array.from(d.si);
  for (let i = 0; i < d.pos.length / 3; i++) {
    const x = Math.abs(d.pos[i * 3]), y = d.pos[i * 3 + 1], z = d.pos[i * 3 + 2]; if (inner.has(i) || y > seat.top || y < seat.fork - 0.02) continue; if (z > 0.02) continue; const w = seat.width(y) + gap; if (x > w || [0, 1, 2, 3].some((j) => d.sw[i * 4 + j] > 0.05 && ARM.has(d.si[i * 4 + j]))) continue;
    const to = to0(x, y, w), e = ease((y - seat.fork) / 0.05) * ease((seat.top - y) / 0.1); if (to < z) { d.pos[i * 3 + 2] += (to - z) * e; dz.set(i, (to - z) * e); if (e > 0.02) moved.push([i, e, (to0(x + 0.004, y, w) - to) / 0.004 * Math.sign(d.pos[i * 3]), (to0(x, y + 0.006, w) - to0(x, y - 0.006, w)) / 0.012]); }
    const k = 0.94 * ease((0.21 - x) / 0.12) * ease((y - T + 0.15) / 0.1) * ease((0.01 - z) / 0.06) * ease((seat.top - y) / 0.07); if (!k) continue; let m = 0, h = -1, free = -1;
    for (let j = i * 4; j < i * 4 + 4; j++) { if (!d.sw[j]) free = j; else if (d.si[j] === BI.hips) h = j; else if (d.si[j] === BI.thighL || d.si[j] === BI.thighR) m += d.sw[j] * k; }
    if (h < 0) h = free; if (h < 0 || !m) continue; for (let j = i * 4; j < i * 4 + 4; j++) if (d.sw[j] && (d.si[j] === BI.thighL || d.si[j] === BI.thighR)) d.sw[j] *= 1 - k; d.si[h] = BI.hips; d.sw[h] += m;
  }
  for (const [i, o] of inner) {   // the turned-in edge goes along with the edge
    if (dz.has(o)) d.pos[i * 3 + 2] += dz.get(o); for (let j = 0; j < 4; j++) { d.si[i * 4 + j] = d.si[o * 4 + j]; d.sw[i * 4 + j] = d.sw[o * 4 + j]; }
  }
  return moved;
}
/** The hairline: towards its edge the hair lies down on the skin and thins out into single hairs. Returns how loose it is at each point. */
function thin(d) {
  const p = d.pos, n = p.length / 3, H = [...new Set(d.hem.flat())], w = new Float32Array(n);
  for (let i = 0; i < n; i++) { let m = 9; for (const j of H) m = Math.min(m, (p[i * 3] - p[j * 3]) ** 2 + (p[i * 3 + 1] - p[j * 3 + 1]) ** 2 + (p[i * 3 + 2] - p[j * 3 + 2]) ** 2); w[i] = Math.max(0, 1 - Math.sqrt(m) / 0.013); }
  for (const [a, b] of d.rim) { for (let c = 0; c < 3; c++) p[a * 3 + c] += (p[b * 3 + c] - p[a * 3 + c]) * 0.8; w[b] = 1; }
  return w;
}
/** Skin right next to the edge of a garment lies in its shadow. */
function shade(g, hems, wide = 0.02, deep = 0.42, from = -1) {
  const p = g.attributes.position.array, c = g.attributes.color.array, R = 0.05, cells = new Map(), key = (x, y, z) => ((Math.floor(x / R) + 64) * 256 + Math.floor(y / R) + 64) * 256 + Math.floor(z / R) + 64;
  for (const h of hems) { const k = key(...h), l = cells.get(k); if (l) l.push(h); else cells.set(k, [h]); }
  for (let i = 0; i < p.length; i += 3) { if (p[i + 1] < from) continue; let m = R; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) for (const h of cells.get(key(p[i] + u * R, p[i + 1] + v * R, p[i + 2] + w * R)) ?? []) m = Math.min(m, Math.hypot(p[i] - h[0], p[i + 1] - h[1], p[i + 2] - h[2])); if (m < R) { const k = Math.exp(-((m / wide) ** 2)); c[i] *= 1 - deep * k; c[i + 1] *= 1 - (deep + 0.1) * k; c[i + 2] *= 1 - (deep + 0.13) * k; } }
}
class RideRig extends RigBuilder {
  /** the colour a piece is dyed in, and what cloth it is: 0.1 denim, 0.2 leather, 0.3 knit, 0.4 pressed (no baked creases), kept in the fraction of aFx.x */
  tone(c) { return this.dye && typeof c === 'number' ? this.dye(c) : c; }
  weave(g, o) { const f = o?.fab ?? this.fab; if (f && this.exact) { const a = g.attributes.aFx.array; for (let i = 0; i < a.length; i += 2) if (a[i] < 0.5) a[i] = f; } return g; }
  addSkinned(d, color, o) {
    color = this.tone(color);
    let map = d.uv; if (o?.fx && !map && d.pos.length === scalp.N * 3) { const s = unfold(d, o); d = s.d; o = s.o; map = d.uv; }
    const loose = o?.kind === 4 && d.hem?.length ? thin(d) : null;
    const moved = this.seat && !o?.loose ? hang(d, this.seat, this.lay, this.J) : null;
    const r = super.addSkinned(d, this.exact ? exact(color) : color, o);
    this.weave(r, o); if (moved?.length) { const n = r.attributes.normal.array; for (const [i, e, gx, gy] of moved) { const l = Math.hypot(gx, gy, 1), m = [gx / l, gy / l, -1 / l].map((v, c) => n[i * 3 + c] * (1 - e) + v * e), q = Math.hypot(...m) || 1; for (let c = 0; c < 3; c++) n[i * 3 + c] = m[c] / q; } }
    if (o?.kind === 4 || o?.fx?.[0] === 4) { const e = this.eyeY - 0.02; this.hairAt ??= []; for (let i = 0; i < d.pos.length; i += 3) if (d.pos[i + 1] > e) this.hairAt.push([d.pos[i], d.pos[i + 1], d.pos[i + 2]]); }
    else if (map && this.hems) { shade(r, this.hems); if (this.hairAt) shade(r, this.hairAt, 0.011, 0.5, this.eyeY + 0.005); }   // the hairline: roots darken the skin
    if (map) r.setAttribute('aUv', new THREE.BufferAttribute(map, 2));
    if (loose) loose.forEach((w, i) => { r.attributes.aFx.array[i * 2] = 4 + 0.45 * w; });
    if (d.src) { r.userData.src = d.src; r.userData.hem = d.hem; r.userData.rim = d.rim; } return r; }
  build(m) { for (const g of this.parts) if (!g.attributes.aUv) g.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return super.build(m); }
  add(bone, geo, color, o = {}) {
    if (this.exact && !o.seen) return this.weave(this.add(bone, geo, exact(this.tone(color)), { ...o, seen: 1 }), o);
    if (bone === 'hips' && !o.bind) { geo.computeBoundingBox(); const T = this.J.thighL[1]; if (geo.boundingBox.min.y < T - 0.12) return super.add(bone, geo, color, { ...o, bind: (x, y) => { const w = Math.min(1, Math.max(0, (T + 0.02 - y) / 0.16)), side = Math.min(1, Math.abs(x) / 0.05); return ['hips', x >= 0 ? 'thighL' : 'thighR', w * (0.55 + 0.45 * side)]; } }); }
    return super.add(bone, geo, color, o);
  }
}
/** Coarser index over the same vertices (one vertex stands for each small cell of one body part and colour): cheap detail levels for riders further away. */
function coarse(geo, cell) {
  const p = geo.attributes.position.array, c = geo.attributes.color.array, si = geo.attributes.skinIndex.array, sw = geo.attributes.skinWeight.array, nn = geo.attributes.normal.array, fx = geo.attributes.aFx.array, uv = geo.attributes.aUv.array, ix = geo.index.array, map = new Map(), n = p.length / 3, rep = new Uint32Array(n), out = [];
  for (let i = 0; i < n; i++) {
    let b = 0; for (let k = 1; k < 4; k++) if (sw[i * 4 + k] > sw[i * 4 + b]) b = k; b = si[i * 4 + b];
    const k = 1 / (cell * (b === HEAD && fx[i * 2] < 3.5 ? 0.45 : 1)), q = (v) => (Math.round(v * k) + 512) & 1023, col = uv[i * 2] > 0 ? ((uv[i * 2] * 15) | 0) * 16 + ((uv[i * 2 + 1] * 15) | 0) : ((c[i * 3] * 15) | 0) * 256 + ((c[i * 3 + 1] * 15) | 0) * 16 + ((c[i * 3 + 2] * 15) | 0);
    const lo = q(p[i * 3]) * 1048576 + q(p[i * 3 + 1]) * 1024 + q(p[i * 3 + 2]), hi = ((((col & 4095) * 32 + b) * 8 + (fx[i * 2] & 7)) * 2 + (nn[i * 3 + 2] > 0 ? 1 : 0)) & 1048575, key = lo * 1048576 * 2 + hi;
    const r = map.get(key); if (r === undefined) { map.set(key, i); rep[i] = i; } else rep[i] = r;
  }
  for (let i = 0; i < ix.length; i += 3) { const x = rep[ix[i]], y = rep[ix[i + 1]], z = rep[ix[i + 2]]; if (x !== y && y !== z && x !== z) out.push(x, y, z); }
  return new THREE.BufferAttribute(new Uint32Array(out), 1);
}
const lum = (c) => { const k = new THREE.Color(c); return k.r * 0.3 + k.g * 0.6 + k.b * 0.1; };
const HEAD = BONES.indexOf('head'), CELLS = [0, 0.013, 0.028];
function riderMaterial(look) {
  const m = createRiderMaterial(look), base = m.onBeforeCompile, w = m.userData.w = { uWind: { value: new THREE.Vector3() }, uSeen: { value: 1 } };
  m.onBeforeCompile = (s) => {
    base(s); Object.assign(s.uniforms, w);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uWind;').replace('#include <begin_vertex>', `#include <begin_vertex>
      if (aFx.x > 3.5) { float hd = max(0., uEye.y - .02 - position.y), hs = uWind.y * hd * sin(uWind.z * 7. + position.y * 9. + position.x * 5.); transformed.z -= uWind.x * hd * hd; transformed.x += hs; transformed.z += hs * .5; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSeen;').replace('#include <color_fragment>', 'if (uSeen < 1. && fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) > uSeen) discard;\n#include <color_fragment>');
  };
  m.customProgramCacheKey = () => 'ridge-rider-v6'; return m;
}

/** Two extra joints per hand (fingers, thumb), so that a hand can close around the handlebar. The points of the hand are told apart by where they lie. */
function knuckles({ mesh, bones }, J) {
  const G = mesh.geometry, p = G.attributes.position.array, si = G.attributes.skinIndex.array, sw = G.attributes.skinWeight.array;
  for (const n of ['L', 'R']) {
    const h = BI['hand' + n], sd = n === 'L' ? 1 : -1, [x0, y0, z0] = J['hand' + n], at = []; let low = 0;
    for (let i = 0; i < si.length; i += 4) { let w = 0; for (let j = 0; j < 4; j++) if (si[i + j] === h) w += sw[i + j]; if (w > 0.97) { at.push(i); low = Math.min(low, p[i / 4 * 3 + 1] - y0); } }
    const L = -low, k = bones.length, X = (i) => (p[i / 4 * 3] - x0) * sd / L, up = new Map(at.filter((i) => X(i) < -0.32).map((i) => [i, i])), top = (i) => { while (up.get(i) !== i) i = up.get(i); return i; }, ix = G.index.array;
    for (let t = 0; t < ix.length; t += 3) for (const [a, b] of [[0, 1], [1, 2]]) { const i = ix[t + a] * 4, j = ix[t + b] * 4; if (up.has(i) && up.has(j)) up.set(top(i), top(j)); }   // past the palm every finger is a piece of its own; the thumb is the one that reaches nearest to the wrist
    const seen = new Map(), same = new Map(); for (const i of up.keys()) { const q = i / 4 * 3, key = p[q] + ',' + p[q + 1] + ',' + p[q + 2]; if (same.has(key)) up.set(top(i), top(same.get(key))); else same.set(key, i); }
    for (const i of up.keys()) { const r = top(i), m = seen.get(r) ?? [0, -9]; m[0]++; m[1] = Math.max(m[1], p[i / 4 * 3 + 1]); seen.set(r, m); } let front = -1, fz = -9; for (const [r, [c, z]] of seen) if (c > 12 && z > fz) { fz = z; front = r; }
    for (const [x, y] of [[-0.02, -0.76], [-0.14, -0.42]]) { const b = new THREE.Bone(); b.position.set(x * L * sd, y * L, 0); bones[h].add(b); bones.push(b); mesh.skeleton.bones.push(b); mesh.skeleton.boneInverses.push(new THREE.Matrix4().makeTranslation(-(x0 + x * L * sd), -(y0 + y * L), -z0)); }
    for (const i of at) {
      const x = X(i), y = (p[i / 4 * 3 + 1] - y0) / L, thumb = up.has(i) ? top(i) === front : x < -0.2 && y > -0.56, w = thumb ? ease((-0.2 - x) / 0.2) : ease((0.02 - x) / 0.12) * ease((-0.6 - y) / 0.1); if (w < 0.01) continue;
      si[i] = k + (thumb ? 1 : 0); sw[i] = w; si[i + 1] = h; sw[i + 1] = 1 - w; sw[i + 2] = sw[i + 3] = 0;
    }
  }
  mesh.skeleton.init();
}

/** look: { g, body, face, skin, hair, color, top, bottom, shoes }. An unknown skin number means the face's own skin. */
export function buildRider(look, slot = 'p', o = {}) {
  const g = look.g, part = (s) => pieceOf(g, s, look[s]), top = part('top'), bottom = part('bottom'), shoes = part('shoes'), id = 'rider:' + slot; makeBody(id, g, look.body, look.face, CLOSE.has(top.id));
  const real = bodyOf(id), src = PEOPLE[FACES[g][0]], who = PEOPLE[FACES[g][look.face]] ?? src, face = who.palette, hc = HAIR_COLORS[look.color] ?? HAIR_COLORS[0];
  const colors = { skin: skinTone(SKINS[look.skin] ?? face.skin), eyes: face.eyes, lips: face.lips ?? 0xc04050, shadow: face.shadow ?? face.lips ?? 0x8a3a4a, hair: hc[1], hair2: hc[2], streak: 0, brow: hc[3], gold: 0xf2c14e, stubble: g === 'm' ? face.stubble : 0, platform: shoes.lift ?? 0.024 };
  const def = { ...src, id }, rig = new RideRig(realProps(def)), ctx = makeRealCtx(rig, def, colors);
  // women's clothes are cut straight on the rider; men's on a fixed body and then carried over
  const cut = g === 'f' ? id : cutBody(), cr = new RideRig(realProps({ ...def, id: cut })), cx = makeRealCtx(cr, { ...def, id: cut }, colors); cx.track = true; cr.exact = true;
  cx.shoesId = shoes.id; cx.bare = BARE.has(top.id); cx.longLegs = LONG[bottom.id]; if (g === 'f') { cr.seat = seatOf(real); if (BARE.has(top.id)) cr.seat = { ...cr.seat, full: cr.seat.top, top: real.J.hips[1] + 0.04 }; }   // with a bare midriff the waistband lies on the skin
  const wear = (p, slot) => { cr.dye = dyeOf(p, look.dye?.[slot] | 0); cr.fab = p.fab; p.build(cx); };
  cr.lay = [0.013, 0]; wear(bottom, 'bottom'); if (cr.seat?.full) cr.seat.top = cr.seat.full; cr.lay = [0.03, 1]; wear(top, 'top'); cr.seat = null; wear(shoes, 'shoes');
  rig.hems = []; rig.eyeY = real.J.eyeL[1]; rig.parts.push(...transfer(cr.parts, cx.real, real, g === 'f', rig.hems)); ctx.covered.set(cx.covered);
  buildStyle(ctx, g, look.hair, { len: real.s.hairL, vol: real.s.hairV }); buildSkin(ctx);
  const mat = riderMaterial({ eye: real.J.eyeL, mouth: mouthOf(id), iris: colors.eyes, lip: LIPS[look.lips] ?? colors.lips, paint: LIPS[look.lips] !== undefined, eyeK: real.look.eye, browY: real.look.brow, hair: colors.hair, brow: colors.brow ?? colors.hair, shadow: colors.shadow, fem: g === 'f', J: real.J, stubble: colors.stubble ? 0.4 : 0, photo: who.photo ? who.id : null, brows: who.photo === 2, dark: lum(colors.skin) < 0.32, style: ctx.style });
  const parts = rig.build(mat); knuckles(parts, real.J); return new Rider(parts, real, colors.platform, g, o);
}

const _a = V(), _b = V(), _c = V(), _d = V(), _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4(), _q = Qn(), _e = new THREE.Euler();
const CURL = [0.95, 0.4];   // how far fingers and thumb turn when the hand closes (radians)
const PAR = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck' };
export class Rider {
  constructor(parts, real, lift, g, o) {
    this.g = g; this.mesh = parts.mesh; this.bones = parts.bones; this.outline = parts.outline; this.J = real.J; this.lift = lift; this.mats = [parts.mesh.material];
    const J = real.J, d = (a, b) => Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1], J[a][2] - J[b][2]); this.L = { ua: d('upperArmL', 'foreArmL'), fa: d('foreArmL', 'handL'), th: d('thighL', 'shinL'), sh: d('shinL', 'footL') };
    this.s = 0.89 / (this.L.th + this.L.sh); this.mesh.scale.setScalar(this.s);
    this.rest = this.bones.map((b) => b.position.clone()); this.Q = BONES.map(Qn); this.P = BONES.map(() => V());
    this.ankle = J.footL[1] + lift; this.ball = 0.105; this.w = this.mesh.material.userData.w; this.u = this.mesh.material.userData.u; this.u.uSmile.value = o.smile ?? 0.2;
    this.fine = this.mesh.geometry.index; this.lods = [this.fine]; this.lod = 0; if (this.outline) { this.outline.visible = !!o.outline; }
    this.tris = this.fine.count / 3;
    this.mesh.castShadow = true;
  }
  setLod(k) { if (k !== this.lod) { this.lod = k; this.mesh.geometry.setIndex(this.lods[k] ??= coarse(this.mesh.geometry, CELLS[k])); } }
  setSeen(k) { this.w.uSeen.value = k; }
  wind(back, sway, t) { this.w.uWind.value.set(back, sway, t); }
  // ---- solver: global rotations per bone, limbs by two-bone IK. Everything below is in rig units (bike space / this.s) ----
  _spine(pel, rot) {
    this.P[1].copy(pel); for (const b of ['hips', 'spine', 'chest', 'neck', 'head']) { const i = BI[b], [rx, ry, rz] = rot[b]; this.Q[i].setFromEuler(_e.set(rx, ry, rz, 'YXZ')); if (PAR[b]) { const p = BI[PAR[b]]; this.P[i].copy(this.rest[i]).applyQuaternion(this.Q[p]).add(this.P[p]); } }
  }
  _joint(name, parent) { const i = BI[name], p = BI[parent]; return this.P[i].copy(this.rest[i]).applyQuaternion(this.Q[p]).add(this.P[p]); }
  /** bone whose rest direction is straight down: aim it along dir, local +Z toward front */
  _aim(name, dir, front) { _y.copy(dir).normalize().negate(); _z.copy(front).addScaledVector(_y, -front.dot(_y)); if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1).addScaledVector(_y, -_y.z); _z.normalize(); _x.crossVectors(_y, _z).normalize(); this.Q[BI[name]].setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
  /** two-bone limb from `from` to target; pole = side the joint bends to; fU / fL = front hints of the two bones */
  _limb(up, lo, end, parent, target, pole, l1, l2, fU, fL) {
    const A = this._joint(up, parent), D = _a.copy(target).sub(A), len = Math.min(D.length(), (l1 + l2) * 0.998); D.normalize();
    const x = (l1 * l1 - l2 * l2 + len * len) / (2 * len), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); _b.copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
    const K = this.P[BI[lo]].copy(A).addScaledVector(D, x).addScaledVector(_b, h), E = this.P[BI[end]].copy(A).addScaledVector(D, len);
    this._aim(up, _c.copy(K).sub(A), fU); this._aim(lo, _c.copy(E).sub(K), fL);
  }
  _write() {
    const par = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', upperArmL: 'chest', foreArmL: 'upperArmL', handL: 'foreArmL', upperArmR: 'chest', foreArmR: 'upperArmR', handR: 'foreArmR', thighL: 'hips', shinL: 'thighL', footL: 'shinL', thighR: 'hips', shinR: 'thighR', footR: 'shinR' };
    for (const b in par) { const i = BI[b]; if (par[b]) this.bones[i].quaternion.copy(_q.copy(this.Q[BI[par[b]]]).invert()).multiply(this.Q[i]); else { this.bones[i].quaternion.copy(this.Q[i]); this.bones[i].position.copy(this.P[i]); } }
  }
  /** r: { pel, ta (torso angle), lean, look, grip[2], pedal[2], hand[2] / foot[2] optional overrides 0..1 toward a free target } in bike space, index 0 = rider's right (-x) */
  ride(r) {
    const s = 1 / this.s, ta = r.ta, L = r.lean ?? 0; this._spine(_d.copy(r.pel).multiplyScalar(s), { hips: [ta * 0.62, 0, L * 0.5], spine: [ta * 0.92, 0, L * 0.75], chest: [ta * 1.06, (r.look ?? 0) * 0.25, L * 0.95], neck: [ta * 0.5, (r.look ?? 0) * 0.6, L * 1.2], head: [ta * 0.16 + (r.nod ?? 0), r.look ?? 0, L * 1.5] });
    for (let k = 0; k < 2; k++) {
      const n = k ? 'L' : 'R', sd = k ? 1 : -1;
      const w = _T.copy(r.grip[k]).multiplyScalar(s); w.y += 0.045; w.z -= 0.075; w.x -= sd * 0.01; const hk = r.hk ? r.hk[k] : r.handK || 0; if (r.hand) w.lerp(_U.copy(r.hand[k]).multiplyScalar(s), hk);
      this._limb('upperArm' + n, 'foreArm' + n, 'hand' + n, 'chest', w, _pole.set(sd * 0.95, (r.elbow ?? 0) - 0.35, -0.45), this.L.ua, this.L.fa, _f1.set(-sd * 0.35, 0.2, 1), _f2.set(-sd * 0.8, 0.5, 0.5)); this.close(k, 1 - Math.min(1, (r.hand && !r.fist ? hk : 0) * 3));
      if (r.hand && hk > 0.5) this._aim('hand' + n, _c.set(sd, 0.4, 0), _f1.set(0, 0, 1)); else this._aim('hand' + n, _c.set(-sd * 0.05, -0.42, 1), _f1.set(-sd, 0.1, 0));
      const a = _T.copy(r.pedal[k]).multiplyScalar(s); a.y += this.ankle + 0.005; a.z -= this.ball; if (r.foot) a.lerp(_U.copy(r.foot[k]).multiplyScalar(s), r.footK[k]);
      this._limb('thigh' + n, 'shin' + n, 'foot' + n, 'hips', a, _pole.set(sd * (0.3 + (r.knee?.[k] ?? 0)), 0.12, 1), this.L.th, this.L.sh, _f1.set(sd * 0.12, 0.3, 1), _f2.set(sd * 0.1, 0, 1));
      const fk = r.foot ? r.footK[k] : 0; this.Q[BI['foot' + n]].setFromEuler(_e.set(0.06 + fk * 1.1, sd * 0.1, 0));
    }
    this._write();
  }
  /** something in hand k: along the thumb side, tipped forward */
  hold(m, k) { this.bones[BI[k ? 'handL' : 'handR']].add(m); m.scale.setScalar(1 / this.s); m.position.set((k ? -1 : 1) * 0.045, -0.085, 0.02); m.rotation.set(2.15, 0, 0); }
  /** on foot to the bike. t = seconds, pace, k = how upright yet (0 = still getting up), up = a leg over the bike (0..1) */
  run(t, pace, k, up) {
    const a = t * 11 * pace, w = (1 - up) * k, s = Math.sin(a), c = Math.cos(a), low = 1 - k, leg = (x) => -0.35 + 0.95 * x, shin = (x) => 0.35 + 1.05 * Math.max(0, x);
    this._euler({ hips: [0.18 + 0.7 * low, 0.12 * s * w, 0], spine: [0.1 + 0.3 * low, 0, 0], chest: [0.05, -0.22 * s * w, 0], head: [-0.2 - 0.3 * low, 0, 0], thighL: [leg(-s) * w - 1.3 * low, 0, 0.04], thighR: [leg(s) * w - 1.1 * low - 0.9 * up, 0, -0.04 - 0.5 * up], shinL: [shin(c) * w + 1.7 * low, 0, 0], shinR: [shin(-c) * w + 1.5 * low + 0.9 * up, 0, 0], upperArmL: [0.9 * s * w - 0.7 * up, 0, 0.18], upperArmR: [-0.9 * s * w - 0.7 * up, 0, -0.18], foreArmL: [-1.35 * k, 0, 0], foreArmR: [-1.35 * k, 0, 0] });
    this.bones[1].position.copy(this.rest[1]); this.bones[1].position.y += this.lift - 0.05 - 0.45 * low + 0.045 * Math.abs(c) * w;
  }
  /** hand k (0 = right) closes around the bar: 0 open .. 1 closed */
  close(k, v) { const i = BONES.length + (k ? 0 : 2), sd = k ? 1 : -1; if (!this.bones[i]) return; this.bones[i].rotation.z = -sd * CURL[0] * v; this.bones[i + 1].rotation.z = sd * CURL[1] * v; }
  /** next to the bike after a win. kind: f / m = the winner, f2 / m2 = the others on the podium; grip = the near end of the handlebar as seen by the rider; mirror: the bike is on the left */
  win(kind, t, grip, mirror) {
    const p = gesture(kind, t), s = 1 / this.s, x = mirror ? -1 : 1, n = ['L', 'R'], rot = (i) => [p[i], p[i + 1] * x, p[i + 2] * x], br = Math.sin(t * 2.1) * 0.006, ankle = this.ankle;
    this._spine(_d.set(p[0] * x * s, this.rest[1].y + this.lift + p[1] * s, 0), { hips: rot(2), spine: [p[5] * 0.5 + br, (p[3] + p[6]) / 2 * x, (p[4] + p[7]) / 2 * x], chest: rot(5), neck: [(p[5] + p[8]) / 2, (p[6] + p[9]) / 2 * x, (p[7] + p[10]) / 2 * x], head: rot(8) });
    for (let k = 0; k < 2; k++) {   // k 0 = the hand away from the bike
      const sd = k ? -x : x, b = sd > 0 ? 'L' : 'R', i = 11 + k * 3, hold = k ? p[22] : 0, rest = k ? 0 : p[21];
      const w = _T.set(p[i] * x, p[i + 1], p[i + 2]); if (hold) w.lerp(_U.copy(grip).add(_c.set(-x * 0.02, 0.03, -0.085)), hold); w.multiplyScalar(s);
      this._limb('upperArm' + b, 'foreArm' + b, 'hand' + b, 'chest', w, _pole.set(sd * 0.95, -0.3 - 0.2 * hold, -0.45 - 0.25 * rest), this.L.ua, this.L.fa, _f1.set(-sd * 0.2, 0.2, 1), _f2.set(-sd * 0.5, 0.3, 0.8));
      this.close(sd > 0 ? 1 : 0, hold * 0.8); const e = this.P[BI['hand' + b]], f = this.P[BI['foreArm' + b]], d = _d.copy(e).sub(f).normalize(); if (hold) d.lerp(_c.set(0, -0.35, 1).normalize(), hold); if (rest) d.lerp(_c.set(-sd * 0.12, -0.75, 0.62).normalize(), rest); this._aim('hand' + b, d, hold > 0.5 ? _f1.set(-sd, 0.1, 0) : _f1.set(-sd * 0.4, 0.2, 1));
      const fx = p[17 + k * 2] * x * s, fz = p[18 + k * 2] * s; this._limb('thigh' + b, 'shin' + b, 'foot' + b, 'hips', _T.set(fx, ankle, fz), _pole.set(sd * 0.18, 0, 1), this.L.th, this.L.sh, _f1.set(sd * 0.12, 0.2, 1), _f2.set(sd * 0.12, 0, 1)); this.Q[BI['foot' + b]].setFromEuler(_e.set(0, sd * (this.g === 'f' ? 0.12 : 0.24), 0));
    }
    this._write();
  }
  _euler(e) { this.close(0, 0.12); this.close(1, 0.12); for (const b of BONES) { const v = e[b] ?? ZERO; this.bones[BI[b]].rotation.set(v[0], v[1], v[2], 'YXZ'); } }
  /** menu: standing, weight on one leg, hand on the hip */
  stand(t) {
    const br = Math.sin(t * 2.1), f = this.g === 'f', aw = f ? 0.16 : 0.1, sw = Math.sin(t * 0.8);
    this._euler({ hips: [0, 0, 0.05 + 0.01 * sw], spine: [0.02 * br, 0, -0.04], chest: [0.02 * br, -0.06, -0.02], neck: [0, 0, 0], head: [-0.04 + 0.03 * Math.sin(t * 0.9), 0.1 * Math.sin(t * 0.37), 0.06],
      upperArmR: f ? [0.18, 0, -0.64 - aw] : [0.1, 0, -0.1 - aw], foreArmR: f ? [-0.22, 0, 1.4] : [-0.22, 0, 0.04], upperArmL: [0.08, 0, 0.16 + aw], foreArmL: [-0.3, 0, 0], thighL: [-0.1, 0, 0.09], thighR: [0.02, 0, -0.14], shinL: [0.12, 0, 0], shinR: [0.03, 0, 0], footL: [-0.02, 0, 0] });
    this.bones[1].position.copy(this.rest[1]); this.bones[1].position.y += this.lift - 0.012 + 0.004 * br;
  }
  /** crash: loose limbs; t = seconds since the fall */
  tumble(t) {
    const k = Math.max(0.12, 1 - t * 0.45), s = (a, b) => Math.sin(t * a + b) * k;
    this._euler({ spine: [0.25 + 0.2 * s(9, 0), 0, 0.15 * s(7, 1)], chest: [0.15, 0.2 * s(8, 2), 0], head: [0.2 * s(10, 0), 0.2 * s(7, 3), 0], upperArmL: [-0.7 + 0.5 * s(11, 0), 0, 1.1 + 0.5 * s(9, 1)], upperArmR: [-0.6 + 0.5 * s(10, 2), 0, -1.1 + 0.5 * s(12, 1)], foreArmL: [-0.7, 0, 0], foreArmR: [-0.8, 0, 0], thighL: [-0.7 + 0.4 * s(9, 2), 0, 0.3], thighR: [-0.4 + 0.4 * s(10, 4), 0, -0.3], shinL: [0.9 + 0.3 * s(8, 0), 0, 0], shinR: [0.7 + 0.3 * s(9, 3), 0, 0] });
    this.bones[1].position.set(0, 0.95 / this.s, 0);
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.outline?.geometry.dispose(); this.outline?.material.dispose(); this.mats.forEach((m) => m.dispose()); this.mesh.skeleton.dispose(); }
}
const ZERO = [0, 0, 0], _T = V(), _U = V(), _pole = V(), _f1 = V(), _f2 = V();
