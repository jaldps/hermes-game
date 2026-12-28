// Clothes for the riders: one catalogue of riding and fitness gear; a few tops exist only in a women's cut. Every piece is cut from the rider's own
// body, so it fits whatever the sliders say.
import * as THREE from 'three';
import { buildFootwear, scalp } from './base/realbody.js';
import { reference, tipsOf } from './body.js';
import { ball, box, xf } from './base/parts.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const kit = (ctx) => {
  const f = ctx.def.gender === 'f', R = f ? reference() : ctx.real, P = R.P, J = ctx.real.J, arm = ctx.armShare, X = (i) => Math.abs(P[i * 3]), Y = (i) => P[i * 3 + 1], Z = (i) => P[i * 3 + 2];
  return { J, P, arm, X, Y, Z, x: (i) => P[i * 3], body: (i) => (0.45 - arm(i)) * 0.12, legs: (i) => 0.05 - arm(i), sh: J.upperArmL[1], hip: J.hips[1] };
};
/** One garment F cut into coloured panels along clean lines: parts = [colour, field or fields, options]. */
function panels(ctx, F, inf, parts, o) {
  for (const [c, f, more] of parts) ctx.garment([...F, ...[].concat(f ?? [])], inf, c, { ...o, ...more });
  for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && F.every((g) => g(i) > 0.014)) ctx.covered[i] = 1;
}
const not = (f) => (i) => -f(i);
const side = (k, w, x = 0.09) => (i) => Math.min(w - Math.abs(k.Z(i) + 0.005), k.X(i) - x);

// ------------------------------------------------------------------ shoes
/** Rubber sole under a flat foot: the footprint, a bit wider, with a rounded edge. */
function sole(ctx, color, h, trim) {
  const { P, J } = ctx.real;
  for (const s of ['L', 'R']) {
    const f = J['foot' + s], sg = Math.sign(f[0]), z = [], cut = new Map(); for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && scalp.footW[i] > 0.5 && P[i * 3] * sg > 0 && P[i * 3 + 1] < 0.06) { const k = Math.round(P[i * 3 + 2] / 0.022), c = cut.get(k) ?? [9, -9]; c[0] = Math.min(c[0], P[i * 3]); c[1] = Math.max(c[1], P[i * 3]); cut.set(k, c); z.push(P[i * 3 + 2]); }
    const ks = [...cut.keys()].sort((a, b) => a - b), pad = 0.013, z0 = Math.min(...z) - pad, z1 = Math.max(...z) + pad, R = [], L = [];
    for (const k of ks) { const c = cut.get(k), Z = k * 0.022; if (Z < z0 + 0.03 || Z > z1 - 0.035) continue; L.push([c[0] - pad, Z]); R.push([c[1] + pad, Z]); }
    const mid = (a) => (a[0][0] + a[1][0]) / 2, pts = [[mid([L[0], R[0]]), z0], ...R, [mid([L[L.length - 1], R[R.length - 1]]), z1 + 0.004], ...L.reverse()].map((p) => new THREE.Vector3(p[0], 0, p[1]));
    const O = new THREE.CatmullRomCurve3(pts, true, 'centripetal').getSpacedPoints(48).slice(0, 48), c = O.reduce((a, p) => a.addScaledVector(p, 1 / O.length), new THREE.Vector3());
    const layer = (Y) => { const pos = [], idx = [], n = O.length; for (const [y, k] of Y) for (const p of O) { const t = Math.max(0, (p.z - c.z) / (z1 - c.z)); pos.push(c.x + (p.x - c.x) * k, y + 0.014 * t * t * t, c.z + (p.z - c.z) * k); } for (let k = 0; k < Y.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = k * n + i, B = k * n + j; idx.push(A, A + n, B, B, A + n, B + n); }
      const e = pos.length / 3; pos.push(c.x, Y[Y.length - 1][0], c.z); for (let i = 0; i < n; i++) idx.push(e, (Y.length - 1) * n + (i + 1) % n, (Y.length - 1) * n + i);
      const ar = O.reduce((a, p, i) => a + p.x * O[(i + 1) % n].z - O[(i + 1) % n].x * p.z, 0) > 0; if (!ar) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    ctx.rig.add('foot' + s, layer([[0.03, 0.94], [0.028, 1], [0.012, 1.03], [-h * 0.4, 1.02], [-h, 0.97], [-h, 0.9]]), color, { rough: 0.6 });
    if (trim) ctx.rig.add('foot' + s, layer([[0.018, 1.0], [0.016, 1.045], [0.009, 1.045], [0.006, 1.0]]), trim, { rough: 0.5 });
  }
}
function laces(ctx, color, n = 4) { const { J, P } = ctx.real; for (const s of ['L', 'R']) { const f = J['foot' + s], sg = Math.sign(f[0]); for (let k = 0; k < n; k++) { const z = f[2] + 0.055 + k * 0.022; let y = 0, x = f[0], m = 0; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && scalp.footW[i] > 0.5 && P[i * 3] * sg > 0 && Math.abs(P[i * 3 + 2] - z) < 0.012 && P[i * 3 + 1] > m) { m = y = P[i * 3 + 1]; x = P[i * 3]; } ctx.rig.add('foot' + s, xf(box(0.05, 0.008, 0.01, 0.003), [x, y + 0.013, z], [0.5, 0, 0]), color, { rough: 0.6, outline: 0 }); } } }
const sneaker = (c, col, o = {}) => { Object.assign(c.C, { boots: col, lowShoe: o.high ? 0 : 1 }); buildFootwear(c); sole(c, o.sole ?? 0xf4f4f0, 0.024, o.trim); laces(c, o.lace ?? 0xffffff); };

const striped = (a, b, w) => (k) => { const s = side(k, w); return [[a, not(s)], [b, s]]; };


// ------------------------------------------------------------------ cuts
const fem = (c) => c.def.gender === 'f';
const manTop = (c, o) => { const k = kit(c); panels(c, [(i) => k.Y(i) - (k.hip + (o.low ?? -0.02)) + (o.drop ?? 0) * clamp01((0.01 - k.Z(i)) / 0.09), (i) => k.J.neck[1] + (o.collar ?? -0.01) - k.Y(i), (i) => ((o.arm ?? 0.45) - k.arm(i)) * 0.12, ...(o.cut ? [o.cut(k)] : [])], (i) => (o.inf ?? 0.012) + (o.flare ?? 0.014) * clamp01((k.hip + 0.07 - k.Y(i)) / 0.05), o.parts(k), { rough: 0.6, relax: 6, ...o.mat }); return k; };
/** women's tops: a softer cloth, a hem that is a little longer at the back */
const shirt = (c, o) => (fem(c) ? manTop(c, { low: 0, drop: 0.07, arm: 0.6, flare: 0.017, ...o, mat: { rough: 0.65, relax: 30, ...o.mat } }) : manTop(c, o));
/** trousers end inside tall boots: how far down the leg they go there */
const SHAFT = { shin: 0.57, guard: 0.83 };
const legs = (c, to, o) => { const k = kit(c), th = k.J.thighL[1], y0 = th - (th - k.J.footL[1]) * Math.min(to, SHAFT[c.shoesId] ?? 1), y1 = k.hip + (o.rise ?? (fem(c) ? 0.04 : 0.03)); panels(c, [(i) => k.Y(i) - y0, (i) => y1 - k.Y(i), k.legs], (i) => (o.inf ?? 0.012) + (o.loose ?? 0) * clamp01((y1 - 0.12 - k.Y(i)) / 0.3) * clamp01((k.X(i) - 0.015) / 0.06), o.parts(k), { rough: 0.7, relax: 8, ...o.mat }); return k; };
/** close-fitting riding tights from the waist to `to` (1 = ankle) */
const tights = (c, to, o) => legs(c, to, { inf: 0.009, ...o, mat: { rough: 0.5, relax: 10, ...o.mat } });
const sleeves = (c, to, col, inf = 0.017) => { c.limbShell('upperArm', -0.05, Math.min(1.03, to), col, inf, { rough: 0.6 }); if (to > 1) c.limbShell('foreArm', -0.03, to - 1, col, inf, { rough: 0.6 }); };
/** a sleeveless cut for fitness tops. lo: hem, neck / back: how deep the neckline goes in front and behind, strap: where the shoulder strap ends (outside) */
const tank = (c, o) => {
  const k = kit(c), f = fem(c), mid = f ? k.P[tipsOf()[0] * 3 + 1] : k.sh - 0.13, lo = o.crop !== undefined ? mid - o.crop : k.hip + (o.low ?? 0), nk = k.J.neck[1] + 0.02, w = (o.wide ?? 0.082) * (f ? 1 : 1.15), sx = (o.strap ?? 0.128) * (f ? 1 : 1.16);
  const hole = (i) => { const front = clamp01((k.Z(i) + 0.03) / 0.05), d = (o.back ?? 0.1) + ((o.neck ?? 0.13) - (o.back ?? 0.1)) * front; return (Math.hypot(k.X(i) / w, Math.min(0, k.Y(i) - nk) / d) - 1) * 0.07; };
  const arm = (i) => { const up = clamp01((k.Y(i) - mid - 0.02) / 0.1); return Math.min((0.3 - k.arm(i)) * 0.12, sx + (1 - up) * 0.09 - k.X(i)); };
  panels(c, [(i) => k.Y(i) - lo + (o.drop ?? 0) * clamp01((0.01 - k.Z(i)) / 0.09), (i) => k.J.neck[1] + (o.collar ?? 0.005) - k.Y(i), hole, arm], (i) => (o.inf ?? 0.009) + (o.flare ?? 0) * clamp01((k.hip + 0.07 - k.Y(i)) / 0.05), o.parts({ ...k, lo, mid }), { rough: 0.55, relax: f ? 34 : 6, ...o.mat }); return { ...k, lo, mid };
};
/** a cropped tee or jersey: ends above the waist */
const crop = (c, o) => { const k = kit(c), mid = fem(c) ? k.P[tipsOf()[0] * 3 + 1] : k.sh - 0.13; return manTop(c, { low: mid - o.crop - k.hip, collar: -0.02, arm: 0.6, inf: 0.011, flare: 0, ...o, mat: { rough: 0.6, relax: 34, ...o.mat } }); };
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
const sock = (c, to, col) => c.limbShell('shin', Math.max(to, c.longLegs ?? 0), 1.0, col, 0.007, { rough: 0.8 });
const SHOES = {
  runner: ['Trail Runners', 0, [C.a, 0xffffff], (c, p) => { sneaker(c, p(C.a), { trim: 0x1b1e2c }); sock(c, 0.88, 0xffffff); }],
  hightop: ['High-Top Flats', 220, [0x2f6f5e, 0xffffff], (c) => { sneaker(c, 0x2f6f5e, { high: 1, trim: 0x1b1e2c }); c.limbShell('shin', 0.82, 1.0, 0x2f6f5e, 0.017, { rough: 0.6 }); c.limbShell('shin', 0.8, 0.83, 0xffffff, 0.021, { rough: 0.6 }); }],
  race: ['Clip Shoes & Socks', 320, [0xf4f6fa, 0x2ad0ff], (c) => { sneaker(c, 0xf4f6fa, { sole: 0x1b1e2c, trim: 0x2ad0ff, lace: 0x2ad0ff }); sock(c, 0.52, 0xf4f6fa); if (!(c.longLegs > 0.5)) c.limbShell('shin', 0.55, 0.59, 0x2ad0ff, 0.009, { rough: 0.7, coverAt: 9 }); }],
  guard: ['Enduro Boots', 440, [0x23262c, 0xb8ff3a], (c) => { sneaker(c, 0x23262c, { high: 1, sole: 0x111214, trim: 0xb8ff3a, lace: 0xb8ff3a }); c.limbShell('shin', 0.55, 1.0, 0x23262c, 0.021, { rough: 0.45 }); for (const y of [0.62, 0.8]) c.limbShell('shin', y, y + 0.05, 0xb8ff3a, 0.03, { rough: 0.4, coverAt: 9 }); }],
  shin: ['Shin Guards', 480, [0x3a4250, 0xff6a34], (c) => { sneaker(c, 0x3a4250, { sole: 0x16181c, trim: 0xff6a34 }); sock(c, 0.1, 0x23262c); c.limbShell('shin', 0.08, 0.88, 0x3a4250, 0.022, { rough: 0.4 }); for (const y of [0.16, 0.74]) c.limbShell('shin', y, y + 0.06, 0xff6a34, 0.031, { rough: 0.5, coverAt: 9 }); }],
};
const paint = (g) => (v) => (Array.isArray(v) ? v[g === 'f' ? 0 : 1] : v);
const list = (o, g) => Object.entries(o).filter(([, p]) => !p[4] || p[4] === g).map(([id, [name, cost, sw, build]]) => ({ id, name, cost, sw: sw.map(paint(g)), build: (c) => build(c, paint(g)) }));
const all = (g) => ({ top: list(TOP, g), bottom: list(BOTTOM, g), shoes: list(SHOES, g) });
export const WARDROBE = { f: all('f'), m: all('m') };
export const pieceOf = (g, slot, id) => WARDROBE[g][slot].find((p) => p.id === id) ?? list(PATROL, g).find((p) => p.id === id) ?? WARDROBE[g][slot][0];
/** tops that follow the body closely; under the others the torso is drawn as a shirt hangs */
export const CLOSE = new Set(['bra', 'brax', 'croptank', 'croptee', 'croplong', 'racetank', 'sleeveless']);
/** tops that leave the midriff bare */
export const BARE = new Set(['bra', 'brax', 'croptank', 'croptee', 'croplong']);
/** how far down the shin these trousers reach (0 knee .. 1 ankle): socks start below */
export const LONG = { legging: 0.84, pants: 0.84, leathers: 0.84, dh: 0.84, capri: 0.4 };
