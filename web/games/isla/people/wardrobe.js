// Clothes for the riders: riding and fitness gear and street clothes; some pieces exist only in a women's or a men's cut. Every piece is cut from the
// rider's own body, so it fits whatever the sliders say, and comes in its own colours or any of its cloth's dyes.
import * as THREE from 'three';
import { buildFootwear, scalp } from './base/realbody.js';
import { reference, tipsOf } from './body.js';
import { ball, box, torus, xf } from './base/parts.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const kit = (ctx) => {
  const f = ctx.def.gender === 'f', R = f ? reference() : ctx.real, P = R.P, J = ctx.real.J, arm = ctx.armShare, X = (i) => Math.abs(P[i * 3]), Y = (i) => P[i * 3 + 1], Z = (i) => P[i * 3 + 2];
  return { J, P, arm, X, Y, Z, x: (i) => P[i * 3], back: (i, d) => Math.max(clamp01((0.01 - Z(i)) / d), clamp01((0.115 - X(i)) / 0.03) * clamp01(-Z(i) / 0.02)),   // 0 in front .. 1 at the back, the same all across the seat
    body: (i) => (0.45 - arm(i)) * 0.12, legs: (i) => 0.05 - arm(i), sh: J.upperArmL[1], hip: J.hips[1] };
};
/** One garment F cut into coloured panels along clean lines: parts = [colour, field or fields, options]. */
function panels(ctx, F, inf, parts, o) {
  for (const [c, f, more] of parts) ctx.garment([...F, ...[].concat(f ?? [])], inf, c, { ...o, ...more });
  const sunk = ctx.sunk ??= new Float32Array(scalp.N);   // skin just inside the edge gives way a little, so it never comes through when the cloth moves differently
  for (let i = 0; i < scalp.N; i++) { if (scalp.KIND[i] !== 1) continue; let m = 9; for (const g of F) { m = Math.min(m, g(i)); if (m <= 0.001) break; } if (m > 0.014) ctx.covered[i] = 1; if (m > 0.001) sunk[i] = Math.max(sunk[i], (ctx.bare ? 0.016 : 0.009) * clamp01((m - 0.001) / 0.013)); }
}
const not = (f) => (i) => -f(i);
const side = (k, w, x = 0.09) => (i) => Math.min(w - Math.abs(k.Z(i) + 0.005), k.X(i) - x);

// ------------------------------------------------------------------ shoes
/** Rubber sole under a flat foot: the footprint, a bit wider, with a rounded edge. */
function sole(ctx, color, h, trim) {
  const { P, J } = ctx.real;
  for (const s of ['L', 'R']) {
    const f = J['foot' + s], sg = Math.sign(f[0]), z = [], cut = new Map(); for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && scalp.footW[i] > 0.5 && P[i * 3] * sg > 0 && P[i * 3 + 1] < 0.06) { const k = Math.round(P[i * 3 + 2] / 0.022), c = cut.get(k) ?? [9, -9]; c[0] = Math.min(c[0], P[i * 3]); c[1] = Math.max(c[1], P[i * 3]); cut.set(k, c); z.push(P[i * 3 + 2]); }
    const ks = [...cut.keys()].sort((a, b) => a - b), pad = 0.0185, z0 = Math.min(...z) - 0.015, z1 = Math.max(...z) + 0.024, R = [], L = [];
    for (const k of ks) { const c = cut.get(k), Z = k * 0.022; if (Z < z0 + 0.03 || Z > z1 - 0.035) continue; L.push([c[0] - pad, Z]); R.push([c[1] + pad, Z]); }
    const mid = (a) => (a[0][0] + a[1][0]) / 2, pts = [[mid([L[0], R[0]]), z0], ...R, [mid([L[L.length - 1], R[R.length - 1]]), z1], ...L.reverse()].map((p) => new THREE.Vector3(p[0], 0, p[1]));
    const O = new THREE.CatmullRomCurve3(pts, true, 'centripetal').getSpacedPoints(48).slice(0, 48), c = O.reduce((a, p) => a.addScaledVector(p, 1 / O.length), new THREE.Vector3());
    const layer = (Y) => { const pos = [], idx = [], n = O.length; for (const [y, k] of Y) for (const p of O) { const t = Math.max(0, (p.z - c.z) / (z1 - c.z)); pos.push(c.x + (p.x - c.x) * k, y + 0.014 * t * t * t, c.z + (p.z - c.z) * k); } for (let k = 0; k < Y.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = k * n + i, B = k * n + j; idx.push(A, A + n, B, B, A + n, B + n); }
      const e = pos.length / 3; pos.push(c.x, Y[Y.length - 1][0], c.z); for (let i = 0; i < n; i++) idx.push(e, (Y.length - 1) * n + (i + 1) % n, (Y.length - 1) * n + i);
      const ar = O.reduce((a, p, i) => a + p.x * O[(i + 1) % n].z - O[(i + 1) % n].x * p.z, 0) > 0; if (ar) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    ctx.rig.add('foot' + s, layer([[0.03, 0.94], [0.028, 1], [0.012, 1.03], [-h * 0.4, 1.02], [-h, 0.97], [-h, 0.9]]), color, { rough: 0.6 });
    if (trim) ctx.rig.add('foot' + s, layer([[0.018, 1.0], [0.016, 1.045], [0.009, 1.045], [0.006, 1.0]]), trim, { rough: 0.5 });
  }
}
function laces(ctx, color, n = 4) { const { J, P } = ctx.real; for (const s of ['L', 'R']) { const f = J['foot' + s], sg = Math.sign(f[0]); for (let k = 0; k < n; k++) { const z = f[2] + 0.055 + k * 0.022; let y = 0, x = f[0], m = 0; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && scalp.footW[i] > 0.5 && P[i * 3] * sg > 0 && Math.abs(P[i * 3 + 2] - z) < 0.012 && P[i * 3 + 1] > m) { m = y = P[i * 3 + 1]; x = P[i * 3]; } ctx.rig.add('foot' + s, xf(box(0.034, 0.007, 0.008, 0.003), [x, y + 0.0105, z], [0.5, 0, 0]), color, { rough: 0.6, outline: 0 }); } } }
const sneaker = (c, col, o = {}) => { Object.assign(c.C, { boots: col, lowShoe: o.high ? 0 : 1 }); buildFootwear(c); sole(c, ...[].concat(o.sole ?? 0xf4f4f0, o.sole?.[1] ? [] : 0.024), o.trim); laces(c, o.lace ?? 0xffffff); };

const striped = (a, b, w) => (k) => { const s = side(k, w); return [[a, not(s)], [b, s]]; };


// ------------------------------------------------------------------ cuts
const fem = (c) => c.def.gender === 'f';
const manTop = (c, o) => { const k = kit(c); panels(c, [(i) => k.Y(i) - (k.hip + (o.low ?? -0.02)) + (o.drop ?? 0) * k.back(i, 0.09), (i) => k.J.neck[1] + (o.collar ?? -0.01) - k.Y(i), (i) => ((o.arm ?? 0.58) - k.arm(i)) * 0.12, ...(o.cut ? [o.cut(k)] : [])], (i) => (o.inf ?? 0.012) + (o.flare ?? 0.014) * clamp01((k.hip + 0.07 - k.Y(i)) / 0.05), o.parts(k), { rough: 0.6, relax: 6, ...o.mat }); return k; };
/** women's tops: a softer cloth, a hem that is a little longer at the back */
const shirt = (c, o) => (fem(c) ? manTop(c, { low: 0, drop: 0.07, arm: 0.67, flare: 0.017, ...o, mat: { rough: 0.65, relax: 30, ...o.mat } }) : manTop(c, o));
/** trousers end inside tall boots: how far down the leg they go there */
const SHAFT = { shin: 0.57, guard: 0.83, knee: 0.6, riding: 0.62, combat: 0.84 };
const legs = (c, to, o) => { const k = kit(c), th = k.J.thighL[1], tuck = to > (SHAFT[c.shoesId] ?? 1), y0 = th - (th - k.J.footL[1]) * Math.min(to, SHAFT[c.shoesId] ?? 1), y1 = k.hip + (o.rise ?? (fem(c) ? 0.04 : 0.03)), wide = (i) => (o.inf ?? 0.012) * (c.bare ? 1 : 1 - 0.7 * clamp01((k.Y(i) - k.hip + 0.085) / 0.04)) + (o.loose ?? 0) * clamp01((y1 - 0.12 - k.Y(i)) / 0.3) * clamp01((k.X(i) - 0.015) / 0.06); panels(c, [(i) => k.Y(i) - y0, (i) => y1 + (o.back ?? 0) * k.back(i, 0.07) - k.Y(i), k.legs], tuck || o.taper ? (i) => 0.006 + (wide(i) - 0.006) * clamp01((k.Y(i) - y0 - 0.05) / 0.1) : wide, o.parts(k), { rough: 0.7, relax: 8, ...o.mat }); return k; };
/** close-fitting riding tights from the waist to `to` (1 = ankle) */
const tights = (c, to, o) => legs(c, to, { inf: 0.009, ...o, mat: { rough: 0.5, relax: 10, ...o.mat } });
const sleeves = (c, to, col, inf = 0.017) => { c.limbShell('upperArm', -0.05, Math.min(1.03, to), col, inf, { rough: 0.6 }); if (to > 1) c.limbShell('foreArm', -0.03, to - 1, col, inf, { rough: 0.6 }); };
/** a sleeveless cut for fitness tops. lo: hem, neck / back: how deep the neckline goes in front and behind, strap: where the shoulder strap ends (outside) */
const tank = (c, o) => {
  const k = kit(c), f = fem(c), mid = f ? k.P[tipsOf()[0] * 3 + 1] : k.sh - 0.13, lo = o.crop !== undefined ? mid - o.crop : k.hip + (o.low ?? 0), nk = k.J.neck[1] + 0.02, w = (o.wide ?? 0.082) * (f ? 1 : 1.15), sx = (o.strap ?? 0.128) * (f ? 1 : 1.16);
  const hole = (i) => { const front = clamp01((k.Z(i) + 0.03) / 0.05), d = (o.back ?? 0.1) + ((o.neck ?? 0.13) - (o.back ?? 0.1)) * front; return (Math.hypot(k.X(i) / w, Math.min(0, k.Y(i) - nk) / d) - 1) * 0.07; };
  const arm = (i) => { const up = clamp01((k.Y(i) - mid - 0.02) / 0.1); return Math.min((0.3 - k.arm(i)) * 0.12, sx + (1 - up) * 0.09 - k.X(i)); };
  panels(c, [(i) => k.Y(i) - lo + (o.drop ?? 0) * k.back(i, 0.09), (i) => k.J.neck[1] + (o.collar ?? 0.005) - k.Y(i), hole, arm], (i) => (o.inf ?? 0.009) + (o.flare ?? 0) * clamp01((k.hip + 0.07 - k.Y(i)) / 0.05), o.parts({ ...k, lo, mid }), { rough: 0.55, relax: f ? 34 : 6, ...o.mat }); return { ...k, lo, mid };
};
/** a cropped tee or jersey: ends above the waist */
const crop = (c, o) => { const k = kit(c), mid = fem(c) ? k.P[tipsOf()[0] * 3 + 1] : k.sh - 0.13; return manTop(c, { low: mid - o.crop - k.hip, collar: -0.02, arm: 0.67, inf: 0.011, flare: 0, ...o, mat: { rough: 0.6, relax: 34, ...o.mat } }); };
/** a contrasting band along the hem */
const band = (a, b, h) => (k) => [[a, (i) => k.Y(i) - k.lo - h], [b, (i) => k.lo + h - k.Y(i)]];
const cuffs = (c, col) => c.limbShell('foreArm', 0.84, 0.93, col, 0.025, { rough: 0.6, coverAt: 9 });
/** a chest band: body, stripe, yoke */
const yoke = (a, b, d, y) => (k) => { const l = k.sh - y, h = l + 0.042; return [[a, (i) => l - k.Y(i)], [b, [(i) => k.Y(i) - l, (i) => h - k.Y(i)]], [d, (i) => k.Y(i) - h]]; };
/** zip down the front */
const zip = (k) => (i) => Math.min(0.008 - k.X(i), k.Z(i));
const kneePads = (c, k, col, mark, out = 0) => { for (const s of ['L', 'R']) { const p = k.J['shin' + s]; c.rig.add('shin' + s, xf(ball(0.055, 0.085, 0.035, 14), [p[0], p[1] - 0.01, p[2] + out + (mark ? 0.058 : 0.066)]), col, { rough: 0.35 }); if (mark) c.rig.add('shin' + s, xf(box(0.05, 0.012, 0.01, 0.004), [p[0], p[1] + 0.02, p[2] + out + 0.094]), mark, { rough: 0.4 }); } };
/** a hard cap over a joint (elbow, shoulder) */
const cap = (c, bone, r, col, dx = 0, dz = 0) => { const J = c.real.J; for (const s of ['L', 'R']) { const p = J[bone + s], g = s === 'L' ? 1 : -1; c.rig.add(bone + s, xf(ball(...r, 16), [p[0] + g * dx, p[1], p[2] + dz], [0, 0, g * -0.25]), col, { rough: 0.4 }); } };

// ------------------------------------------------------------------ skirts
/** A skirt: rings around the hips, each the tightest loop around the body at its height, never narrower than the one above, so the cloth falls from the fullest point.
    o: to (how far down the thigh), flare, pleats, amp (depth of the folds), rise, band (height of the waistband), colours: main, belt. Shorts are always worn under it. */
function skirt(c, o) {
  const { P, J } = c.real, T = J.thighL[1], y1 = J.hips[1] + (o.rise ?? 0.045), y0 = T - (T - J.shinL[1]) * (o.to ?? 0.34), H = 9, K = o.pleats ? o.pleats * 4 : 60, own = [];
  for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.05 && P[i * 3 + 1] > y0 - 0.06 && P[i * 3 + 1] < y1 + 0.04) own.push(i);
  const ang = (k) => k / K * Math.PI * 2, band = o.band ?? 0.03, ys = [y1, y1 - band]; for (let r = 1; r <= H; r++) ys.push(y1 - band - (y1 - band - y0) * r / H);
  const rings = []; for (const [n, y] of ys.entries()) {
    const lo = n && n < ys.length - 1 ? (y - ys[n + 1]) * 0.8 : 0.016, near = own.filter((i) => P[i * 3 + 1] - y < 0.016 && y - P[i * 3 + 1] < Math.max(0.016, lo)), D = 48, sup = Array.from({ length: D }, (_, d) => { const a = d / D * Math.PI * 2, sx = Math.sin(a), cz = Math.cos(a); let m = 0.05; for (const i of near) m = Math.max(m, P[i * 3] * sx + (P[i * 3 + 2] + 0.01) * cz); return m; });
    const t = Math.max(0, (y1 - band - y) / (y1 - band - y0)), R = new Float32Array(K); for (let k = 0; k < K; k++) { let m = 9; for (let d = 0; d < D; d++) { const q = Math.cos(ang(k) - d / D * Math.PI * 2); if (q > 0.3) m = Math.min(m, sup[d] / q); } R[k] = m + (!c.bare && y > J.hips[1] - 0.075 ? 0.0095 : n < 2 ? 0.014 : 0.019); }
    for (let it = 0; it < 3; it++) { const q = R.slice(); for (let k = 0; k < K; k++) R[k] = Math.max(q[k], (q[(k + K - 1) % K] + q[k] * 2 + q[(k + 1) % K]) / 4); } if (n > 1) for (let k = 0; k < K; k++) R[k] = Math.max(R[k], rings[n - 1].R[k] + (o.flare ?? 0.03) * (ys[n - 1] - y) / (y1 - y0)); rings.push({ y, R, t });
  }
  const pos = [], si = [], sw = [], wob = (a, t) => (o.pleats ? 0 : (o.amp ?? 0.006) * t * (Math.sin(a * 5 + 0.7) + 0.6 * Math.sin(a * 9 + 2)));
  const weigh = (x, y, z) => { let m = 9; const L = []; for (const i of own) { const d = Math.hypot(P[i * 3] - x, P[i * 3 + 1] - y, P[i * 3 + 2] - z); L.push(d); if (d < m) m = d; } const W = new Map(); own.forEach((i, k) => { const e = L[k] - m; if (e < 0.06) { const w = Math.exp(-((e / 0.03) ** 2)); for (let j = 0; j < 4; j++) { const v = c.real.SW[i * 4 + j]; if (v) W.set(c.real.SI[i * 4 + j], (W.get(c.real.SI[i * 4 + j]) ?? 0) + v * w); } } }); return W; };
  const put = (r, k, inn) => { const a = ang(k), { y, R, t } = rings[r], ple = o.pleats ? [0.4, 1, 0.5, -0.6][k % 4] * (o.amp ?? 0.011) * Math.min(1, 0.25 + t) * (r > 1 ? 1 : 0) : 0, q = R[k] + ple + wob(a, t) - inn; pos.push(Math.sin(a) * q + (o.pleats && r > 1 && k % 4 === 2 ? Math.cos(a) * 0.006 * t : 0), y, -0.01 + Math.cos(a) * q); };
  const M = ys.length; for (let r = 0; r < M; r++) for (let k = 0; k < K; k++) put(r, k, 0);
  // skin weights: taken from the body below, evened out round each ring, the seat staying with the hips
  const Wt = []; for (let v = 0; v < M * K; v++) Wt.push(v % K % 2 ? null : weigh(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2])); const blend = (l) => { const m = new Map(); for (const [w, f] of l) for (const [b, x] of w) m.set(b, (m.get(b) ?? 0) + x * f); let t = 0; for (const x of m.values()) t += x; for (const [b, x] of m) m.set(b, x / t); return m; };
  for (let v = 0; v < M * K; v++) Wt[v] = Wt[v] ? blend([[Wt[v], 1]]) : null; for (let r = 0; r < M; r++) for (let k = 1; k < K; k += 2) Wt[r * K + k] = blend([[Wt[r * K + k - 1], 1], [Wt[r * K + (k + 1) % K], 1]]);
  for (let it = 0; it < 4; it++) { const q = Wt.slice(); for (let r = 0; r < M; r++) for (let k = 0; k < K; k++) Wt[r * K + k] = blend([[q[r * K + k], 2], [q[r * K + (k + 1) % K], 1], [q[r * K + (k + K - 1) % K], 1]]); }
  for (let v = 0; v < M * K; v++) { const e = [...Wt[v]].sort((a, b) => b[1] - a[1]).slice(0, 4), t = e.reduce((s, x) => s + x[1], 0); for (let j = 0; j < 4; j++) { si.push(e[j]?.[0] ?? 0); sw.push((e[j]?.[1] ?? 0) / t); } }
  const face = (a, b, d, e, L) => L.push(a, d, b, b, d, e), belt = [], body = []; for (let r = 0; r < M - 1; r++) for (let k = 0; k < K; k++) { const j = (k + 1) % K; face(r * K + k, r * K + j, (r + 1) * K + k, (r + 1) * K + j, r ? body : belt); }
  // the inside, seen from below: every second point, a little further in
  const at = pos.length / 3, K2 = K / 2; for (let r = 2; r < M; r += 1) for (let k = 0; k < K; k += 2) { put(r, k, 0.003); for (let j = 0; j < 4; j++) { si.push(si[(r * K + k) * 4 + j]); sw.push(sw[(r * K + k) * 4 + j]); } } const lining = []; for (let r = 0; r < M - 3; r++) for (let k = 0; k < K2; k++) { const j = (k + 1) % K2; face(at + r * K2 + j, at + r * K2 + k, at + (r + 1) * K2 + j, at + (r + 1) * K2 + k, lining); }
  const sew = (idx, col, more) => {   // one colour of it, with its own points
    const map = new Map(), q = { pos: [], si: [], sw: [], idx: [] }; for (const i of idx) { let n = map.get(i); if (n === undefined) { n = map.size; map.set(i, n); q.pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); for (let j = 0; j < 4; j++) { q.si.push(si[i * 4 + j]); q.sw.push(sw[i * 4 + j]); } } q.idx.push(n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); g.setIndex(q.idx); g.computeVertexNormals(); const hem = []; if (more?.hem) for (let k = 0; k < K; k++) hem.push([map.get((M - 1) * K + k), map.get((M - 1) * K + (k + 1) % K)]);
    const r = c.rig.addSkinned({ ...q, nor: g.attributes.normal.array }, col, { rough: o.rough ?? 0.72, fab: o.fab ?? 0.4, loose: 1 }); if (hem.length) r.userData.line = hem;
  };
  sew(belt, o.belt ?? o.col); sew(body, o.col, { hem: 1 }); sew(lining, o.lining ?? o.col);
}
/** the front of the torso at height y (on the rider's own body) */
const front = (c, y, x = 0) => { const { P } = c.real; let z = 0; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.2 && Math.abs(P[i * 3 + 1] - y) < 0.014 && Math.abs(P[i * 3] - x) < 0.02) z = Math.max(z, P[i * 3 + 2]); return z; };
const button = (c, x, y, col, r = 0.008, out = 0.014, bone = 'hips') => (bone !== 'hips' || c.bare) && c.rig.add(bone, xf(ball(r, r, r * 0.45, 10), [x, y, front(c, y, x) + out]), col, { rough: 0.3, metal: 0.7 });
// ------------------------------------------------------------------ boots
/** A boot: the foot, a low stacked heel, the shaft up to `to` (0 = knee, 1 = ankle). */
function boot(c, col, to, o = {}) {
  Object.assign(c.C, { boots: col, lowShoe: 0 }); buildFootwear(c); sole(c, o.sole ?? 0x1c1a1a, 0.024, o.welt); const R = c.real, dark = o.sole ?? 0x1c1a1a;
  for (const s of ['L', 'R']) { const f = R.J['foot' + s]; c.rig.add('foot' + s, xf(box(0.06, 0.03, 0.05, 0.008), [f[0], -0.009, f[2] - 0.03]), dark, { rough: 0.6 }); }
  c.limbShell('shin', to, 1.0, col, o.inf ?? 0.017, { rough: o.rough ?? 0.4, flare: o.flare }); if (o.top) c.limbShell('shin', to - 0.012, to + (o.topH ?? 0.03), o.top, (o.inf ?? 0.017) + 0.006 + (o.flare ? 0.002 : 0), { rough: 0.45, coverAt: 9 }); for (const y of o.straps ?? []) { c.limbShell('shin', y, y + 0.035, o.strap ?? dark, (o.inf ?? 0.017) + 0.007, { rough: 0.4, coverAt: 9 }); buckle(c, y + 0.0175, o.metal ?? 0xb9a27a); }
}
/** a small buckle on the outside of the shin */
function buckle(c, t, col) { const { P, J } = c.real, y = J.shinL[1] + (J.footL[1] - J.shinL[1]) * t; for (const s of [1, -1]) { let m = 0; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && P[i * 3] * s > 0 && Math.abs(P[i * 3 + 1] - y) < 0.014 && Math.abs(P[i * 3 + 2] - 0.0) < 0.03) m = Math.max(m, P[i * 3] * s); c.rig.add(s > 0 ? 'shinL' : 'shinR', xf(box(0.008, 0.026, 0.022, 0.003), [s * (m + 0.027), y, 0]), col, { rough: 0.3, metal: 0.8 }); } }
/** the folded hood lying on the back of the neck */
function hood(c, col) {
  const J = c.real.J, { P } = c.real, back = (y) => { let z = 0; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.3 && Math.abs(P[i * 3]) < 0.05 && Math.abs(P[i * 3 + 1] - y) < 0.012) z = Math.min(z, P[i * 3 + 2]); return z; }, N = 28, M = 9, pos = [], idx = [], y0 = J.neck[1] + 0.004, zn = J.neck[2] + 0.004;
  // one sheet: up from the collar, over a soft roll, down the back to a rounded point and in again
  for (let a = 0; a <= N; a++) { const u = (a / N) * 2 - 1, th = u * 2.25, k = Math.cos(u * Math.PI / 2) ** 0.45, sx = Math.sin(th), cz = -Math.cos(th);
    for (let b = 0; b < M; b++) { const [r, h] = [[0.062, -0.012], [0.07, 0.014], [0.088, 0.026], [0.112, 0.022], [0.128, -0.008], [0.13, -0.05], [0.122, -0.092], [0.1, -0.122], [0.06, -0.126]][b], rr = 0.066 + (r - 0.066) * (0.18 + 0.82 * k), y = y0 + h * (0.3 + 0.7 * k) * (b > 3 ? 1 - 0.25 * Math.abs(u) : 1) + 0.016 * (1 - k) * (b < 4 ? 1 : 0) - 0.02 * Math.max(0, -cz * -1) * (1 - k); let x = sx * rr * (b > 3 ? 1.12 - 0.25 * (b - 3) / 5 : 1.05), z = zn + cz * rr; if (b > 4 && cz < 0) z = Math.min(z, back(y) * (1 - 0.35 * Math.abs(sx)) - 0.018 - 0.03 * Math.sin(Math.PI * (8.3 - b) / 4.6) * k); pos.push(x, y, z); } }
  for (let a = 0; a < N; a++) for (let b = 0; b < M - 1; b++) { const i = a * M + b, j = i + M; idx.push(i, i + 1, j, j, i + 1, j + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); let out = 0; const n = g.attributes.normal; for (let a = 0; a <= N; a++) out += n.getZ(a * M + 4) * -Math.cos((a / N * 2 - 1) * 2.25); if (out < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); c.rig.add('chest', g, col, { rough: 0.9 });
}
/** shorts under a skirt: opaque, snug, shorter than the skirt */
const under = (c, col, to = 0.15) => tights(c, to, { rise: 0.01, inf: 0.004, parts: () => [[col]] });   // of the same cloth as the skirt

// ------------------------------------------------------------------ the catalogue: name, price, [swatch], build(ctx, colours)
/** [women's colours, men's colours]: only the paint differs */
const C = { a: [0xff5a2a, 0x3a8cf0], b: [0x2a2d3c, 0x1f5cc0], tee: [0x4ac0ea, 0xff6a34], tee2: [0x2a8cc0, 0xc2431a] };
const TOP = {
  jersey: ['Race Jersey', 0, [C.a, 0xffffff], (c, p) => { shirt(c, { parts: yoke(p(C.a), 0xffffff, p(C.b), fem(c) ? 0.13 : 0.17) }); sleeves(c, 1.92, p(C.b)); cuffs(c, p(C.a)); }],
  bra: ['Sports Bra', 180, [C.b, C.a], (c, p) => tank(c, { crop: 0.122, neck: 0.15, back: 0.13, strap: 0.116, parts: band(p(C.b), p(C.a), 0.028) }), 'f'],
  brax: ['Racerback Bra', 240, [0x18b8a4, 0x12303a], (c) => tank(c, { crop: 0.14, neck: 0.12, back: 0.2, strap: 0.108, wide: 0.076, parts: band(0x18b8a4, 0x12303a, 0.03) }), 'f'],
  croptank: ['Crop Tank', 260, [0xf4f6fa, 0xe0246a], (c) => tank(c, { crop: 0.17, neck: 0.11, back: 0.08, strap: 0.132, inf: 0.011, parts: band(0xf4f6fa, 0xe0246a, 0.016) }), 'f'],
  croptee: ['Crop Tee', 280, [0xffc83a, 0x2a2d3c], (c) => { crop(c, { crop: 0.17, parts: (k) => { const l = k.sh - 0.1; return [[0xffc83a, (i) => l - k.Y(i)], [0x2a2d3c, (i) => k.Y(i) - l]]; } }); sleeves(c, 0.42, 0x2a2d3c, 0.014); }, 'f'],
  croplong: ['Crop Long Sleeve', 320, [0x7a50e0, 0xe8ecf4], (c) => { crop(c, { crop: 0.17, collar: 0.012, parts: (k) => { const z = zip(k); return [[0x7a50e0, not(z)], [0xe8ecf4, z]]; } }); sleeves(c, 1.92, 0x7a50e0, 0.012); c.limbShell('foreArm', 0.86, 0.93, 0xe8ecf4, 0.018, { rough: 0.6, coverAt: 9 }); }, 'f'],
  racetank: ['Race Tank', 220, [C.a, 0xffffff], (c, p) => tank(c, { low: 0.01, drop: 0.05, neck: 0.1, back: 0.06, strap: 0.138, inf: 0.01, flare: 0.012, parts: (k) => { const s = side(k, 0.03, 0.05); return [[p(C.a), not(s)], [0xffffff, s]]; } })],
  sleeveless: ['Sleeveless Jersey', 300, [0x1b1e2c, 0x2ad0ff], (c) => tank(c, { low: 0, drop: 0.06, neck: 0.03, back: 0.02, wide: 0.07, collar: 0.018, strap: 0.158, inf: 0.012, flare: 0.012, parts: (k) => { const z = zip(k), d = (i) => 0.022 - Math.abs(k.Y(i) - k.sh + 0.15 - 0.5 * k.X(i)); return [[0x1b1e2c, [not(z), not(d)]], [0x2ad0ff, [d, not(z)]], [0xe8ecf4, z]]; } })],
  crew: ['Trail Tee', 260, [C.tee, 0xffffff], (c, p) => { shirt(c, { parts: yoke(p(C.tee), 0xffffff, p(C.tee2), fem(c) ? 0.13 : 0.17) }); sleeves(c, 0.72, p(C.tee2), 0.018); c.limbShell('upperArm', 0.68, 0.75, 0xffffff, 0.026, { rough: 0.6, coverAt: 9 }); }],
  aero: ['Aero Jersey', 380, [0xf4f6fa, 0xe0246a], (c) => { shirt(c, { inf: 0.014, collar: 0.012, parts: (k) => { const d = (i) => k.x(i) * 0.9 + k.Y(i) - k.sh + 0.16, z = zip(k); return [[0xf4f6fa, [not(d), not(z)]], [0xe0246a, [d, not(z)]], [0x1b1e2c, z]]; } }); sleeves(c, 0.6, 0xe0246a, 0.013); c.limbShell('upperArm', 0.56, 0.62, 0x1b1e2c, 0.018, { rough: 0.6, coverAt: 9 }); }],
  summit: ['Summit Zip', 480, [0x7a50e0, 0x5230a8], (c) => { shirt(c, { collar: 0.03, inf: 0.015, parts: (k) => { const s = (i) => k.X(i) - (fem(c) ? 0.115 : 0.14), z = zip(k); return [[0x7a50e0, [not(s), not(z)]], [0xe8ecf4, z], [0x5230a8, s]]; } }); sleeves(c, 1.92, 0x5230a8, 0.018); cuffs(c, 0x7a50e0); }],
  leather: ['Road Jacket', 520, [0x1c1d22, C.a], (c, p) => { shirt(c, { collar: 0.034, inf: 0.02, mat: { rough: 0.38, relax: 34 }, parts: (k) => { const z = zip(k), d = (i) => 0.026 - Math.abs(k.Y(i) - k.sh + 0.14); return [[0x1c1d22, [not(z), not(d)]], [p(C.a), [d, not(z)]], [0xc9ced6, z]]; } }); sleeves(c, 1.93, 0x1c1d22, 0.019); c.limbShell('upperArm', 0.4, 0.52, p(C.a), 0.028, { rough: 0.4, coverAt: 9 }); cap(c, 'foreArm', [0.05, 0.07, 0.046], 0x2b2d33, 0, -0.024); }],
  shell: ['Rain Shell', 560, [0xf2c230, 0x24404a], (c) => { shirt(c, { collar: 0.035, inf: 0.021, mat: { rough: 0.42, relax: 34 }, parts: (k) => { const l = (i) => k.Y(i) - k.sh + 0.14, z = zip(k); return [[0xf2c230, [not(l), not(z)]], [0x24404a, [l, not(z)]], [0xe8ecf4, z]]; } }); sleeves(c, 1.93, 0xf2c230, 0.019); c.limbShell('upperArm', 0.42, 0.5, 0xe8f4ff, 0.03, { rough: 0.25, metal: 0.3, coverAt: 9 }); c.limbShell('foreArm', 0.84, 0.94, 0x24404a, 0.031, { rough: 0.6, coverAt: 9 }); }],
  armour: ['Body Armour', 640, [0x2a2d34, 0xb8ff3a], (c) => {
    shirt(c, { inf: 0.012, parts: () => [[0x33373f]] }); sleeves(c, 1.92, 0x33373f, 0.013); const k = kit(c), lo = k.sh - 0.27, B = [(i) => k.Y(i) - lo, (i) => k.sh - 0.02 - k.Y(i), (i) => (0.26 - k.arm(i)) * 0.12], hard = { rough: 0.38, relax: 40 };
    c.garment(B, 0.027, 0x1d1f24, hard); c.garment([(i) => k.Y(i) - k.sh + 0.105, (i) => k.sh - 0.08 - k.Y(i), B[2]], 0.034, 0xb8ff3a, { ...hard, coverAt: 9 });   // chest and back protector
    cap(c, 'upperArm', [0.075, 0.07, 0.078], 0x1d1f24, 0.03); cap(c, 'foreArm', [0.05, 0.075, 0.046], 0x1d1f24, 0, -0.024); c.limbShell('foreArm', 0.2, 0.75, 0x1d1f24, 0.02, { rough: 0.4 }); cuffs(c, 0xb8ff3a);
  }],
};
const LIGHT = 0xe9e3d6, STITCH = 0xc79a52;
Object.assign(TOP, {
  tee: ['Fitted Tee', 120, [0xf2f0ea, 0x4a4d55], (c) => { shirt(c, { inf: 0.013, flare: 0.016, drop: 0.03, parts: (k) => { const n = (i) => k.Y(i) - k.J.neck[1] + 0.03; return [[0xf2f0ea, not(n)], [0xdcd8ce, n]]; } }); sleeves(c, 0.5, 0xf2f0ea, 0.014); }, 0, { fab: 0.3 }],
  bandeau: ['Bandeau Top', 160, [0xe8745c, 0xc25a44], (c) => { const k = kit(c), mid = k.P[tipsOf()[0] * 3 + 1], lo = mid - 0.13, hi = mid + 0.082, b = (i) => Math.max(lo + 0.018 - k.Y(i), k.Y(i) - hi + 0.016); panels(c, [(i) => k.Y(i) - lo, (i) => hi - k.Y(i), (i) => (0.34 - k.arm(i)) * 0.12], () => 0.011, [[0xe8745c, [(i) => k.Y(i) - lo - 0.018, (i) => hi - 0.016 - k.Y(i)]], [0xc25a44, (i) => lo + 0.018 - k.Y(i)], [0xc25a44, (i) => k.Y(i) - hi + 0.016]], { rough: 0.72, relax: 34 }); }, 'f', { fab: 0.3 }],
  knot: ['Knotted Crop Top', 240, [0xe6b3b5, 0xf2f0ea], (c) => {
    const k = kit(c), mid = k.P[tipsOf()[0] * 3 + 1], lo = mid - 0.135, kx = (i) => Math.exp(-((k.X(i) / 0.055) ** 2)) * clamp01(k.Z(i) / 0.05), nk = k.J.neck[1];
    const hem = (i) => k.Y(i) - lo + 0.022 * kx(i) - 0.012 * (1 - kx(i)), neck = (i) => (Math.hypot(k.X(i) / 0.075, Math.min(0, k.Y(i) - nk - 0.015) / (k.Z(i) > -0.01 ? 0.105 : 0.04)) - 1) * 0.07, y0 = lo + 0.008;
    panels(c, [hem, (i) => nk - 0.005 - k.Y(i), neck, (i) => (0.6 - k.arm(i)) * 0.12], () => 0.013, [[0xe6b3b5]], { rough: 0.75, relax: 34, relief: (p, i) => { const x = p[i], y = p[i + 1] - y0, z = p[i + 2]; if (z < 0.02 || y < -0.02) return; const r = Math.hypot(x, y), f = Math.min(1, r / 0.03) * Math.exp(-((r / 0.13) ** 2)); p[i + 2] += 0.0045 * f * Math.sin(Math.atan2(x, y + 0.012) * 13); } });   // creases running out from the knot
    sleeves(c, 0.45, 0xe6b3b5, 0.016); const z = front(c, y0) + 0.024, piece = (g) => c.rig.add('chest', g, 0xe6b3b5, { rough: 0.75, fab: 0.4 });
    piece(xf(ball(0.021, 0.019, 0.015, 14), [0, y0, z])); piece(xf(torus(0.014, 0.0085, 14, 7), [0, y0, z + 0.004], [0.3, 0, 0.5])); for (const s of [1, -1]) { const g = box(0.03, 0.075, 0.007, 0.003), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = 0.5 - p.getY(i) / 0.075; p.setX(i, p.getX(i) * (0.5 + 0.75 * t)); p.setZ(i, p.getZ(i) + 0.006 * Math.sin(t * 5) * (p.getX(i) > 0 ? 1 : -0.4)); } piece(xf(g, [s * 0.026, y0 - 0.034, z - 0.005], [0.16, s * 0.25, s * 0.5])); }
  }, 'f', { fab: 0.4 }],
  ribtank: ['Ribbed Tank', 180, [0xa997c9, 0xa997c9], (c) => tank(c, { low: -0.005, drop: 0.02, neck: 0.105, back: 0.07, strap: 0.13, inf: 0.012, flare: 0.016, parts: () => [[0xa997c9]], mat: { rough: 0.8 } }), 0, { fab: 0.3 }],
  denim: ['Denim Jacket', 460, [0x5f83ad, STITCH], (c) => {
    const f = fem(c), k0 = kit(c), lo = f ? k0.P[tipsOf()[0] * 3 + 1] - 0.19 - k0.hip : 0.0;
    manTop(c, { low: lo, collar: 0.024, arm: 0.67, inf: 0.018, flare: f ? 0 : 0.01, mat: { rough: 0.85, relax: f ? 34 : 8 }, parts: (k) => { const z = zip(k), l = (i) => k.Y(i) - k.hip - lo - 0.035, d = (i) => k.Y(i) - k.J.neck[1] + 0.022; return [[0x5f83ad, [not(z), l, not(d)]], [0x7c9cc0, [z, l, not(d)]], [0x7c9cc0, not(l)], [0x7c9cc0, [l, d]]]; } });
    sleeves(c, 1.9, 0x5f83ad, 0.018); c.limbShell('foreArm', 0.8, 0.9, 0x7c9cc0, 0.025, { rough: 0.85, coverAt: 9 }); const J = c.real.J; for (let n = 0; n < (f ? 3 : 5); n++) button(c, 0, J.neck[1] - 0.06 - n * 0.062, 0xc9a66a, 0.007, 0.022, 'chest');
  }, 0, { fab: 0.1, pal: 'denim' }],
  hoodie: ['Hoodie', 380, [0xcdb898, 0x8d7c60], (c) => { shirt(c, { inf: 0.022, collar: 0.016, flare: 0.012, drop: 0.02, mat: { rough: 0.9, relax: fem(c) ? 40 : 12 }, parts: (k) => { const l = (i) => k.hip + (fem(c) ? 0.045 : 0.025) - k.Y(i); return [[0xcdb898, not(l)], [0xb7a383, l, { fab: 0.3 }]]; } }); sleeves(c, 1.86, 0xcdb898, 0.022); c.limbShell('foreArm', 0.84, 0.95, 0xb7a383, 0.019, { rough: 0.85, coverAt: 9, fab: 0.3 }); hood(c, 0xcdb898); }, 0, { fab: 0.4 }],
  henley: ['Henley', 260, [0x7e9274, 0xf2f0ea], (c) => { shirt(c, { inf: 0.013, collar: 0.006, parts: (k) => { const z = (i) => Math.min(0.016 - k.X(i), k.Z(i), k.Y(i) - k.sh + 0.1), n = (i) => k.Y(i) - k.J.neck[1] + 0.018; return [[0x7e9274, [not(z), not(n)]], [0x6a7c61, [z, not(n)]], [0x6a7c61, n]]; } }); sleeves(c, 1.9, 0x7e9274, 0.014); for (let n = 0; n < 3; n++) button(c, 0, c.real.J.neck[1] - 0.05 - n * 0.032, LIGHT, 0.006, 0.016, 'chest'); }, 'm', { fab: 0.3 }],
});
/** worn by the patrol only, never in the shop: navy, a bright chest and a pale stripe round the middle */
const PATROL = { patrol: ['Patrol', 0, [0x16244e, 0xe4f03a], (c) => { shirt(c, { collar: 0.03, inf: 0.018, parts: (k) => { const y = (i) => k.Y(i) - k.sh, up = (i) => y(i) + 0.17, lo = (i) => -0.215 - y(i); return [[0xe4f03a, up], [0xf4f6fa, [not(up), not(lo)]], [0x16244e, lo]]; } }); sleeves(c, 1.92, 0x16244e, 0.018); c.limbShell('upperArm', 0.5, 0.62, 0xe4f03a, 0.027, { rough: 0.5, coverAt: 9 }); }] };
const BOTTOM = {
  cycle: ['Bike Shorts', 0, [0x1b1e2c, C.a], (c, p) => tights(c, 0.44, { parts: striped(0x1b1e2c, p(C.a), 0.02) })],
  sprint: ['Micro Sprint Shorts', 160, [0x1b1e2c, C.a], (c, p) => tights(c, 0.15, { rise: 0.06, parts: (k) => { const b = (i) => k.Y(i) - k.hip - 0.028; return [[0x1b1e2c, not(b)], [p(C.a), b]]; } })],
  fitness: ['Fitness Shorts', 180, [0x18b8a4, 0x12303a], (c) => tights(c, 0.235, { rise: 0.075, parts: (k) => { const b = (i) => k.Y(i) - k.hip - 0.035, s = side(k, 0.022); return [[0x18b8a4, [not(b), not(s)]], [0x12303a, [s, not(b)]], [0x12303a, b]]; } })],
  runshort: ['Running Shorts', 200, [C.b, 0xffffff], (c, p) => legs(c, 0.2, { rise: 0.05, loose: 0.03, parts: striped(p(C.b), 0xffffff, 0.016) })],
  track: ['Trail Shorts', 0, [0x4a5268, C.a], (c, p) => legs(c, 0.5, { loose: 0.026, parts: striped(0x4a5268, p(C.a), 0.026) })],
  legging: ['Thermal Tights', 300, [0x3a78a8, 0x2ad0ff], (c) => tights(c, 0.93, { parts: (k) => { const h = k.J.shinL[1] + 0.16, d = (i) => k.Y(i) - h - 0.5 * k.Z(i); return [[0x2c3f58, (i) => d(i) - 0.05], [0x2ad0ff, [d, (i) => 0.05 - d(i)]], [0x3a78a8, (i) => -d(i)]]; } })],
  capri: ['Enduro 3/4', 420, [0x5c6658, 0xb8ff3a], (c) => kneePads(c, legs(c, 0.72, { loose: 0.012, parts: striped(0x5c6658, 0xb8ff3a, 0.012) }), 0x16181a, 0xb8ff3a)],
  pants: ['Race Pants', 460, [0xf0f0f0, C.a], (c, p) => kneePads(c, legs(c, 0.94, { loose: 0.012, parts: (k) => { const s = side(k, 0.03, Math.max(0.1, k.J.shinL[0] + 0.01)); return [[0xf0f0f0, not(s)], [p(C.a), s]]; } }), 0x2a2d34)],
  leathers: ['Road Leathers', 480, [0x1c1d22, C.a], (c, p) => kneePads(c, legs(c, 0.94, { loose: 0.012, mat: { rough: 0.4 }, parts: striped(0x1c1d22, p(C.a), 0.022) }), 0x2b2d33)],
  dh: ['Downhill Pants', 520, [0x2b2f38, 0xf2c230], (c) => kneePads(c, legs(c, 0.94, { loose: 0.024, mat: { rough: 0.8 }, parts: (k) => { const y = k.J.shinL[1] + 0.13, b = (i) => 0.03 - Math.abs(k.Y(i) - y - 0.25 * k.Z(i)); return [[0x2b2f38, not(b)], [0xf2c230, b]]; } }), 0x16181a, 0xf2c230, 0.014)],
};
/** jeans and denim shorts: fly button, and a turn-up in the lighter inside of the cloth */
const turnUp = (c, bone, a, b, col, inf) => c.limbShell(bone, a, b, col, inf, { rough: 0.9, coverAt: 9, fab: 0.1 });
Object.assign(BOTTOM, {
  pleated: ['Pleated Mini Skirt', 240, [0x232f55, 0x1b2444], (c) => { under(c, 0x232f55); skirt(c, { to: 0.42, flare: 0.075, pleats: 26, amp: 0.011, col: 0x232f55, belt: 0x1b2444, rough: 0.78 }); }, 'f'],
  denimskirt: ['Denim Mini Skirt', 260, [0x5f83ad, STITCH], (c) => { under(c, 0x5f83ad, 0.14); skirt(c, { to: 0.39, flare: 0.016, amp: 0.003, col: 0x5f83ad, belt: 0x56799f, lining: 0x8fa9c6, fab: 0.1, rough: 0.88, rise: 0.048, band: 0.034 }); button(c, 0, c.real.J.hips[1] + 0.024, 0xc9a66a, 0.009, 0.02); }, 'f', { fab: 0.1, pal: 'denim' }],
  skater: ['Flared Mini Skirt', 220, [0xc2302e, 0xa02624], (c) => { under(c, 0xc2302e); skirt(c, { to: 0.41, flare: 0.1, amp: 0.012, col: 0xc2302e, belt: 0xa02624, rough: 0.7 }); }, 'f'],
  lowrise: ['Low-Rise Cuffed Shorts', 220, [0x5f83ad, 0xa9c0d8], (c) => { legs(c, 0.17, { rise: 0.022, back: 0.035, inf: 0.013, loose: 0.01, mat: { rough: 0.88 }, parts: (k) => { const b = (i) => k.Y(i) - k.hip + 0.012 - 0.03 * k.back(i, 0.07); return [[0x5f83ad, not(b)], [0x56799f, b]]; } }); turnUp(c, 'thigh', 0.285, 0.362, 0xa9c0d8, 0.031); button(c, 0, c.real.J.hips[1] + 0.005, 0xc9a66a, 0.009, 0.02); }, 'f', { fab: 0.1, pal: 'denim' }],
  jeans: ['Slim Jeans', 300, [0x2f4468, STITCH], (c) => { legs(c, 0.95, { rise: fem(c) ? 0.05 : 0.03, inf: 0.011, loose: 0.006, mat: { rough: 0.88 }, parts: (k) => { const b = (i) => k.Y(i) - k.hip - (fem(c) ? 0.018 : -0.002); return [[0x2f4468, not(b)], [0x2a3d5e, b]]; } }); if (!SHAFT[c.shoesId]) turnUp(c, 'shin', 0.82, 0.912, 0x8ca2bd, 0.03); button(c, 0, c.real.J.hips[1] + (fem(c) ? 0.032 : 0.012), 0xc9a66a, 0.009, 0.018); }, 0, { fab: 0.1, pal: 'denim' }],
  denimshort: ['Denim Shorts', 220, [0x5f83ad, 0xa9c0d8], (c) => { legs(c, 0.46, { inf: 0.014, loose: 0.02, mat: { rough: 0.88 }, parts: (k) => { const b = (i) => k.Y(i) - k.hip + 0.002; return [[0x5f83ad, not(b)], [0x56799f, b]]; } }); turnUp(c, 'thigh', 0.85, 0.95, 0xa9c0d8, 0.044); button(c, 0, c.real.J.hips[1] + 0.012, 0xc9a66a, 0.009, 0.02); }, 'm', { fab: 0.1, pal: 'denim' }],
  chino: ['Chino Shorts', 180, [0xcdb898, 0xb7a383], (c) => legs(c, 0.44, { inf: 0.013, loose: 0.018, mat: { rough: 0.82 }, parts: (k) => { const b = (i) => k.Y(i) - k.hip + 0.002; return [[0xcdb898, not(b)], [0xb7a383, b]]; } }), 'm'],
  jogger: ['Joggers', 240, [0x4a4d55, 0x3a3c43], (c) => { legs(c, 0.9, { inf: 0.014, loose: 0.018, taper: 1, rise: fem(c) ? 0.05 : 0.03, mat: { rough: 0.9 }, parts: (k) => { const b = (i) => k.Y(i) - k.hip - (fem(c) ? 0.012 : -0.008); return [[0x4a4d55, not(b)], [0x3a3c43, b, { fab: 0.3 }]]; } }); if (!SHAFT[c.shoesId]) c.limbShell('shin', 0.76, 0.86, 0x3a3c43, 0.017, { rough: 0.9, coverAt: 9, fab: 0.3 }); }],
});
const sock = (c, to, col) => c.limbShell('shin', Math.max(to, c.longLegs ?? 0), 1.0, col, 0.007, { rough: 0.8 });
const SHOES = {
  runner: ['Trail Runners', 0, [C.a, 0xffffff], (c, p) => { sneaker(c, p(C.a), { trim: 0x1b1e2c }); sock(c, 0.88, 0xffffff); }],
  hightop: ['High-Top Flats', 220, [0x2f6f5e, 0xffffff], (c) => { sneaker(c, 0x2f6f5e, { high: 1, trim: 0x1b1e2c }); c.limbShell('shin', 0.82, 1.0, 0x2f6f5e, 0.017, { rough: 0.6 }); c.limbShell('shin', 0.8, 0.83, 0xffffff, 0.021, { rough: 0.6 }); }],
  race: ['Clip Shoes & Socks', 320, [0xf4f6fa, 0x2ad0ff], (c) => { sneaker(c, 0xf4f6fa, { sole: 0x1b1e2c, trim: 0x2ad0ff, lace: 0x2ad0ff }); sock(c, 0.52, 0xf4f6fa); if (!(c.longLegs > 0.5)) c.limbShell('shin', 0.55, 0.59, 0x2ad0ff, 0.009, { rough: 0.7, coverAt: 9 }); }],
  guard: ['Enduro Boots', 440, [0x23262c, 0xb8ff3a], (c) => { sneaker(c, 0x23262c, { high: 1, sole: 0x111214, trim: 0xb8ff3a, lace: 0xb8ff3a }); c.limbShell('shin', 0.55, 1.0, 0x23262c, 0.021, { rough: 0.45 }); for (const y of [0.62, 0.8]) c.limbShell('shin', y, y + 0.05, 0xb8ff3a, 0.03, { rough: 0.4, coverAt: 9 }); }],
  shin: ['Shin Guards', 480, [0x3a4250, 0xff6a34], (c) => { sneaker(c, 0x3a4250, { sole: 0x16181c, trim: 0xff6a34 }); sock(c, 0.1, 0x23262c); c.limbShell('shin', 0.08, 0.88, 0x3a4250, 0.022, { rough: 0.4 }); for (const y of [0.16, 0.74]) c.limbShell('shin', y, y + 0.06, 0xff6a34, 0.031, { rough: 0.5, coverAt: 9 }); }],
};
const lace = (c, col, rows, from, to) => { const { P, J } = c.real, L = J.shinL[1] - J.footL[1]; for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1, x = J['shin' + s][0]; for (let n = 0; n < rows; n++) { const y = J.shinL[1] - L * (from + (to - from) * n / (rows - 1)); let z = 0; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && P[i * 3] * sg > 0 && Math.abs(P[i * 3 + 1] - y) < 0.014 && Math.abs(P[i * 3] - x) < 0.02) z = Math.max(z, P[i * 3 + 2]); c.rig.add('shin' + s, xf(box(0.03, 0.006, 0.008, 0.002), [x, y, z + 0.0195]), col, { rough: 0.7 }); } } };
Object.assign(SHOES, {
  canvas: ['Canvas Low-Tops', 140, [0xc2302e, 0xf4f4f0], (c) => { sneaker(c, 0xc2302e, { trim: 0xc2302e }); sock(c, 0.93, 0xf4f4f0); }],
  platform: ['Platform Trainers', 260, [0xf2f0ea, 0xe6b3b5], (c) => { sneaker(c, 0xf2f0ea, { sole: [0xf7f6f2, 0.05], trim: 0xe6b3b5 }); sock(c, 0.84, 0xf2f0ea); }, 'f', { lift: 0.05, fab: 0.2 }],
  ankle: ['Ankle Boots', 280, [0x5a3825, 0x2a1c14], (c) => boot(c, 0x5a3825, 0.76, { top: 0x43291a, topH: 0.022, sole: 0x2a1c14 }), 0, { fab: 0.2, pal: 'leather' }],
  combat: ['Lace-Up Boots', 340, [0x1e1d20, 0xc9a66a], (c) => { boot(c, 0x1e1d20, 0.6, { top: 0x2b2a2e, welt: 0xc9a66a, inf: 0.018 }); lace(c, 0xd8c7a6, 7, 0.64, 0.95); laces(c, 0xd8c7a6, 3); }, 0, { fab: 0.2, pal: 'leather' }],
  knee: ['Knee-High Boots', 420, [0x1e1d20, 0x3a383c], (c) => boot(c, 0x1e1d20, 0.13, { top: 0x2f2d31, topH: 0.02, inf: 0.018, flare: 0.006 }), 'f', { fab: 0.2, pal: 'leather' }],
  riding: ['Riding Boots', 460, [0x8a4a24, 0x2a1c14], (c) => boot(c, 0x8a4a24, 0.18, { top: 0x2a1c14, topH: 0.11, inf: 0.019, straps: [0.88], strap: 0x2a1c14, sole: 0x2a1c14 }), 0, { fab: 0.2, pal: 'leather' }],
});
// island: bare feet for everyone, a bare chest for him, and swimwear
Object.assign(SHOES, { bare: ['Barefoot', 0, [0xd8b08c, 0xd8b08c], (c) => { c.C.barefoot = 1; }, 0, { lift: 0 }] });
Object.assign(TOP, {
  none: ['Bare Chest', 0, [0xc98d66, 0xc98d66], () => {}, 'm'],
  rash: ['Rash Guard', 0, [0x1f6f8c, 0xf2c230], (c) => { shirt(c, { inf: 0.01, collar: 0.02, flare: 0.002, mat: { rough: 0.45, relax: 20 }, parts: (k) => { const z = (i) => 0.17 - Math.abs(k.J.upperArmL[1] - k.Y(i) + 0.05) - k.arm(i) * 0.05 - 0.13; return [[0x1f6f8c, not(z)], [0xf2c230, z]]; } }); }],
});
/** dyes, by cloth */
export const DYES = {
  cloth: [0xf2f0ea, 0x1f2026, 0x4a4d55, 0x232f55, 0x7fb2d9, 0x7e9274, 0x6e2236, 0xc2302e, 0xe8745c, 0xd6a032, 0xe6b3b5, 0xa997c9, 0xcdb898],
  denim: [0xa9c0d8, 0x5f83ad, 0x2f4468, 0x26272c, 0x7d838c, 0xe4dcc8, 0xf0efec, 0xd9a3a8, 0x6a6d4c, 0x6e2a36],
  leather: [0x1e1d20, 0x5a3825, 0xa4733f, 0x8a4a24, 0x5a1f28, 0xece9e2, 0xd8c7a6, 0x27304a, 0xa3262a, 0x4d4f35],
};
const hsl = { h: 0, s: 0, l: 0 }, _q = new THREE.Color(), hslOf = (h) => ({ ..._q.setHex(h, THREE.LinearSRGBColorSpace).getHSL(hsl, THREE.LinearSRGBColorSpace) });
/** The paint of a piece in dye n (1.. ; 0 = as designed): its main colour and the lighter and darker shades of it change, trim in other colours stays. */
export function dyeOf(p, n) {
  const to = p.dyes[n - 1]; if (to === undefined) return null; const from = p.sw[0], A = hslOf(from), B = hslOf(to);
  return (c) => { if (c === from) return to; const q = hslOf(c), grey = A.s < 0.16; if (grey || q.s < 0.1 ? Math.abs(q.l - A.l) > 0.1 || Math.abs(q.s - A.s) > 0.12 : Math.abs(((q.h - A.h + 1.5) % 1) - 0.5) > 0.045) return c; const d = q.l - A.l; return _q.setHSL(B.h, B.s * (d > 0.1 ? 0.8 : 1), Math.min(0.96, Math.max(0.04, B.l + d * (d > 0 && B.l > 0.7 ? -0.5 : 0.8))), THREE.LinearSRGBColorSpace).getHex(THREE.LinearSRGBColorSpace); };
}
const paint = (g) => (v) => (Array.isArray(v) ? v[g === 'f' ? 0 : 1] : v);
const list = (o, g) => Object.entries(o).filter(([, p]) => !p[4] || p[4] === g).map(([id, [name, cost, sw, build, , o]]) => ({ id, name, cost, sw: sw.map(paint(g)), build: (c) => build(c, paint(g)), fab: o?.fab ?? 0, lift: o?.lift, dyes: DYES[o?.pal ?? 'cloth'] }));
const all = (g) => ({ top: list(TOP, g), bottom: list(BOTTOM, g), shoes: list(SHOES, g) });
export const WARDROBE = { f: all('f'), m: all('m') };
export const pieceOf = (g, slot, id) => WARDROBE[g][slot].find((p) => p.id === id) ?? list(PATROL, g).find((p) => p.id === id) ?? WARDROBE[g][slot][0];
/** tops that follow the body closely; under the others the torso is drawn as a shirt hangs */
export const CLOSE = new Set(['bra', 'brax', 'croptank', 'croptee', 'croplong', 'racetank', 'sleeveless', 'bandeau', 'knot', 'ribtank', 'tee', 'rash', 'none']);
/** tops that leave the midriff bare */
export const BARE = new Set(['bra', 'brax', 'croptank', 'croptee', 'croplong', 'bandeau', 'knot', 'denim', 'none']);
/** how far down the shin these trousers reach (0 knee .. 1 ankle): socks start below */
export const LONG = { legging: 0.84, pants: 0.84, leathers: 0.84, dh: 0.84, capri: 0.4, jeans: 0.86, jogger: 0.84 };
