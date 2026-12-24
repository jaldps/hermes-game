// Clothes for the riders. Every piece is cut from the rider's own body, so it fits whatever the sliders say.
// Sport pieces and daring pieces for each slot, plus the complete Bowbrawl outfits as sets.
import * as THREE from 'three';
import { OUTFITS, getCharacter } from '../../archer/characters/index.js';
import { buildFootwear, scalp } from '../../archer/characters/realbody.js';
import { reference, mustCover } from './body.js';
import { ball, box, torus, tube, xf, tint } from '../../archer/characters/parts.js';
import { tallBoots } from '../../archer/characters/outfits/fem.js';
import { GOLD, METAL } from '../../archer/characters/outfits/kit.js';

const SILVER = 0xdfe4ee, clamp01 = (v) => Math.min(1, Math.max(0, v));
/** Measures of the chest: tip position, how far it stands out, and the heights where it starts and ends. */
export function chest(R, arm) {
  const { P, J, rows } = R; let waist = J.chest[1], m = 9; for (const r of rows) if (r[0] > J.hips[1] + 0.05 && r[0] < J.upperArmL[1] - 0.2 && r[1] < m) { m = r[1]; waist = r[0]; }
  const n = P.length / 3; let a = -1; for (let i = 0; i < n; i++) if (scalp.KIND[i] === 1 && arm(i) < 0.2 && P[i * 3] > 0.03 && P[i * 3 + 1] > waist + 0.08 && P[i * 3 + 1] < J.upperArmL[1] - 0.05 && (a < 0 || P[i * 3 + 2] > P[a * 3 + 2])) a = i;
  let sx = 0, sy = 0, c = 0; const z = P[a * 3 + 2]; for (let i = 0; i < n; i++) if (scalp.KIND[i] === 1 && arm(i) < 0.2 && P[i * 3] > 0.02 && P[i * 3 + 1] > waist + 0.08 && P[i * 3 + 1] < J.upperArmL[1] - 0.05 && P[i * 3 + 2] > z - 0.03) { sx += P[i * 3]; sy += P[i * 3 + 1]; c++; }
  const x = sx / c, y = sy / c, front = (Y) => { let f = -9; for (let i = 0; i < n; i++) if (scalp.KIND[i] === 1 && arm(i) < 0.2 && Math.abs(P[i * 3] - x) < 0.03 && Math.abs(P[i * 3 + 1] - Y) < 0.014) f = Math.max(f, P[i * 3 + 2]); return f; };
  const z0 = front(waist + 0.03); let under = y; while (under > waist + 0.03 && front(under) > z0 + 0.35 * (z - z0)) under -= 0.01;
  return { x, y, z, out: Math.max(0.03, z - z0), under, waist, front };
}
const kit = (ctx) => {
  const f = ctx.def.gender === 'f', R = f && String(ctx.def.id).startsWith('rider:') ? reference(!ctx.real.heel) : ctx.real, P = R.P, J = ctx.real.J, arm = ctx.armShare, X = (i) => Math.abs(P[i * 3]), Y = (i) => P[i * 3 + 1], Z = (i) => P[i * 3 + 2];
  if (f && !R.bust) R.bust = chest(R, arm);
  /** real surface point at the reference height y and side offset x */
  const at = (x, y, back) => { let b = -1, m = 9; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && arm(i) < 0.1 && (Z(i) > 0) !== !!back) { const d = (P[i * 3] - x) ** 2 + (Y(i) - y) ** 2; if (d < m) { m = d; b = i; } } return [0, 1, 2].map((c) => ctx.real.P[b * 3 + c]); };
  return { J, P, arm, X, Y, Z, at, x: (i) => P[i * 3], body: (i) => (0.45 - arm(i)) * 0.12, legs: (i) => 0.05 - arm(i), sh: J.upperArmL[1], hip: J.hips[1], b: f ? R.bust : null, v: ctx.fuller ?? 0 };
};
const LYCRA = { rough: 0.42, relax: 22 };
/** One garment F cut into coloured panels along clean lines: parts = [colour, field or fields, options]. */
function panels(ctx, F, inf, parts, o) {
  for (const [c, f, more] of parts) ctx.garment([...F, ...[].concat(f ?? [])], inf, c, { ...o, ...more });
  for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && F.every((g) => g(i) > 0.014)) ctx.covered[i] = 1;
}
const not = (f) => (i) => -f(i);
const side = (k, w, x = 0.09) => (i) => Math.min(w - Math.abs(k.Z(i) + 0.005), k.X(i) - x);

// ------------------------------------------------------------------ women: tops
function sportTop(ctx, o = {}) {
  const k = kit(ctx), low = k.b.under - (o.low ?? 0.045), yn = k.b.y + 0.4 * (k.sh - k.b.y) + 0.02 - 0.02 * k.v, scoop = (i) => (k.Z(i) > 0 ? (o.scoop ?? (o.high ? 0 : 0.06)) * k.v * Math.exp(-((k.X(i) / 0.05) ** 2)) : 0), yb = k.sh - 0.1;
  const neck = (i) => -scoop(i) + (o.high ? k.J.neck[1] + (o.collar ?? 0.03) : (k.Z(i) > 0 ? yn : yb) + 4 * Math.max(0, k.X(i) - 0.05)) - k.Y(i), F = [(i) => k.Y(i) - low, neck, (i) => (0.4 - k.arm(i)) * 0.12, ...(o.cut ? [o.cut(k)] : [])];
  panels(ctx, F, 0.008, o.parts(k), { ...LYCRA, ...o.mat });
  if (o.band) ctx.garment([(i) => k.Y(i) - low + 0.002, (i) => low + 0.034 - k.Y(i), k.body], 0.014, o.band, { rough: 0.5, coverAt: 9, relax: 6 });
  return { ...k, low, yn };
}
const sleeve = (c, to, col, inf, o) => c.limbShell('upperArm', -0.05, to, col, inf, { rough: 0.55, ...o });
const WT = {
  sprint: ['Sprint Bra', 0, 'sport', [0xff5a2a, 0x1b1e2c], (c) => sportTop(c, { band: 0x1b1e2c, parts: () => [[0xff5a2a]] })],
  crew: ['Trail Crop Tee', 260, 'sport', [0x4ac0ea, 0xffffff], (c) => {
    sportTop(c, { high: 1, collar: -0.03, low: 0.07, scoop: 0.17, parts: (k) => { const l = k.b.y + 0.06, h = l + 0.035; return [[0x4ac0ea, (i) => l - k.Y(i)], [0xffffff, [(i) => k.Y(i) - l, (i) => h - k.Y(i)]], [0x2a8cc0, (i) => k.Y(i) - h]]; } });
    sleeve(c, 0.4, 0x2a8cc0, 0.014, { flare: 0.012 }); c.limbShell('upperArm', 0.37, 0.43, 0xffffff, 0.026, { rough: 0.55 });
  }],
  aero: ['Aero Halter', 380, 'sport', [0xf4f6fa, 0xe0246a], (c) => sportTop(c, { high: 1, collar: 0.045, band: 0x16182a, cut: (q) => (i) => (q.Z(i) > 0 && q.v ? (Math.hypot(q.X(i) / (0.045 * q.v), (q.Y(i) - q.b.y - 0.06) / (0.075 * q.v)) - 1) * 0.04 : 1), parts: (k) => { const d = (i) => k.x(i) * 0.9 + (k.Y(i) - k.b.y - 0.05); return [[0xf4f6fa, not(d)], [0xf0407e, d]]; } })],
  summit: ['Summit Zip', 480, 'sport', [0x7a50e0, 0xb8ff3a], (c) => {
    sportTop(c, { low: 0.07, high: 1, cut: (k) => (i) => (k.Z(i) > 0 ? k.X(i) - Math.max(-0.02, (k.Y(i) - k.b.y - 0.03 + 0.1 * k.v) * 0.5) : 1), parts: (k) => { const s = (i) => k.X(i) - 0.1, z = (i) => Math.min(0.008 - k.X(i), k.Z(i)); return [[0x7a50e0, [not(s), not(z)]], [0xe8ecf4, z], [0x5230a8, s]]; } });
    sleeve(c, 1.03, 0x7a50e0, 0.012); c.limbShell('foreArm', -0.03, 0.95, 0x5230a8, 0.012, { rough: 0.45 }); c.limbShell('foreArm', 0.88, 0.96, 0xb8ff3a, 0.018, { rough: 0.45, coverAt: 9 }); c.limbShell('upperArm', 0.48, 0.55, 0xb8ff3a, 0.017, { rough: 0.45, coverAt: 9 });
  }],
  halter: ['Riviera Halter', 420, 'daring', [0xf03a62, GOLD], (c) => {
    const k = kit(c), { b } = k, lo = b.under - 0.012, hi = Math.min(k.sh - 0.02, b.y + 0.105), w = b.x + 0.085, xt = b.x * 0.92, t = (i) => Math.max(0, (k.Y(i) - lo) / (hi - lo)) ** 2.6, M = { rough: 0.35 }, col = 0xf03a62;   // full triangles: the edges curve in only near the straps
    c.garment([(i) => k.Y(i) - lo, (i) => hi - k.Y(i), (i) => k.Z(i) - 0.01, (i) => k.X(i) - 0.006 - 0.04 * k.v - (xt - 0.02 - 0.04 * k.v) * t(i), (i) => w - (w - xt - 0.014) * t(i) - k.X(i), k.body], 0.009, col, { ...M, relax: 30, sub: 1 });
    c.garment([(i) => k.Y(i) - lo + 0.014, (i) => lo + 0.006 - k.Y(i), k.body], 0.011, GOLD, { ...METAL, coverAt: 9 });
    const yn = k.J.neck[1] + 0.035, lx = (i) => xt + (0.05 - xt) * (k.Y(i) - hi) / (yn - hi); c.garment([(i) => k.Y(i) - hi + 0.014, (i) => yn - k.Y(i), (i) => k.Z(i) + 0.03, (i) => k.X(i) - lx(i) + 0.009, (i) => lx(i) + 0.009 - k.X(i)], 0.007, col, { ...M, coverAt: 9 });
    const p = k.at(0, lo - 0.004); c.rig.add('chest', torus(0.018, 0.005, 20, 8).translate(0, p[1], p[2] + 0.014), GOLD, METAL);
  }],
  split: ['Split Bandeau', 560, 'daring', [0x2ad0c0, SILVER], (c) => { const k = kit(c), { b } = k, big = Math.min(1.6, Math.max(0.8, Math.sqrt(chest(c.real, k.arm).out / 0.1))), gap = 0.03 + 0.04 * k.v, e = b.x + 0.088, m = (gap + e) / 2, w = (e - gap) / 2, q = (i) => k.X(i) + (k.X(i) > 0.12 ? Math.max(0, 0.06 - k.Z(i)) : 0);
    c.garment([(i) => (1 - Math.abs((q(i) - m) / w) ** 4 - Math.abs((k.Y(i) - b.y + 0.004) / 0.086) ** 4) * 0.05, (i) => k.Z(i) + 0.02, k.body], 0.011, 0x2ad0c0, { rough: 0.5, relax: 45, sub: 1, coverAt: 0.004, even: 0.045 * big, open: 1 });
    const p = k.at(gap, b.y); c.cupChain(SILVER, Math.max(0.018, Math.abs(p[0])), p[1] - k.hip); c.limbShell('foreArm', 0.84, 0.92, SILVER, 0.012, METAL); }],
  corset: ['Velvet Corset', 700, 'daring', [0xb02048, 0x15131a], (c) => {
    const k = kit(c), { b } = k, lo = k.hip + 0.13, top = (i) => b.y + 0.062 - (k.Z(i) > 0 ? (0.05 + 0.05 * k.v) * Math.exp(-((k.X(i) / 0.05) ** 2)) : 0.02), mid = (i) => Math.min(0.024 - k.X(i), k.Z(i)), bone = (i) => Math.min(0.006 - Math.abs(k.X(i) - 0.062), k.Z(i));
    panels(c, [(i) => k.Y(i) - lo, (i) => top(i) - k.Y(i), k.body], 0.01, [[0xb02048, not(mid)], [0x5a1428, mid]], { rough: 0.38, relax: 26 });
    c.garment([(i) => k.Y(i) - lo, (i) => b.under - 0.012 - k.Y(i), bone, k.body], 0.016, 0x15131a, { rough: 0.4, coverAt: 9 });
    for (const [d, e] of [[-0.004, 0.012], [0, 0]]) if (e) { c.garment([(i) => k.Y(i) - lo - d, (i) => lo + e - k.Y(i), k.body], 0.016, 0x15131a, { rough: 0.4, coverAt: 9 }); c.garment([(i) => k.Y(i) - top(i) + e, (i) => top(i) + 0.002 - k.Y(i), k.body], 0.015, 0x15131a, { rough: 0.4, coverAt: 9 }); }
    const n = 5, y1 = b.under - 0.02, pt = (s, j) => { const p = k.at(s * 0.024, lo + 0.018 + (y1 - lo - 0.018) * j / n); return [p[0], p[1], p[2] + 0.02]; };
    for (let j = 0; j < n; j++) for (const s of [1, -1]) c.rig.add('spine', tube([pt(s, j), pt(-s, j + 1)], 0.0032, 0.0032, 4, 6), GOLD, { ...METAL, outline: 0 });
    c.limbShell('upperArm', 0.38, 0.45, 0x15131a, 0.01, { rough: 0.4 }); choker(c, 0x15131a);
  }],
  keyhole: ['Midnight Keyhole', 640, 'daring', [0x17151b, GOLD], (c) => {
    const k = sportTop(c, { high: 1, collar: 0.02, low: 0.03, mat: { rough: 0.22 }, parts: () => [[0x17151b]], cut: (q) => (i) => (q.Z(i) > 0 ? (Math.hypot(q.X(i) / (0.042 + 0.02 * q.v), (q.Y(i) - q.b.y - 0.085 + 0.025 * q.v) / (0.062 + 0.03 * q.v)) - 1) * 0.04 : 1) });
    c.garment([(i) => k.Y(i) - k.J.neck[1] - 0.004, (i) => k.J.neck[1] + 0.03 - k.Y(i), k.body], 0.013, GOLD, { ...METAL, coverAt: 9 });
  }],
};
const choker = (c, col) => { const { B } = c; c.add('neck', xf(torus(B.neckR * 1.3, 0.011, 24, 8), [0, B.neckY + 0.03, -0.005], [Math.PI / 2, 0, 0]), col, { rough: 0.4 }); };

// ------------------------------------------------------------------ women: bottoms
function tights(ctx, o) {   // one piece from the waist down to `to` (1 = ankle)
  const k = kit(ctx), y1 = k.hip + (o.rise ?? 0.1), th = k.J.thighL[1], y0 = th - (th - k.J.footL[1]) * o.to;
  panels(ctx, [(i) => k.Y(i) - y0, (i) => y1 - k.Y(i), k.legs], 0.008, o.parts(k), { rough: 0.42, relax: 4 });
  if (o.band) ctx.garment([(i) => k.Y(i) - y1 + 0.035, (i) => y1 + 0.003 - k.Y(i), k.legs], 0.013, o.band, { rough: 0.5, coverAt: 9 });
  return k;
}
const striped = (a, b, w) => (k) => { const s = side(k, w); return [[a, not(s)], [b, s]]; };
const WB = {
  cycle: ['Bike Shorts', 0, 'sport', [0x1b1e2c, 0xff5a2a], (c) => tights(c, { to: 0.3, band: 0xff5a2a, parts: striped(0x1b1e2c, 0xff5a2a, 0.02) })],
  legging: ['Full Send Leggings', 300, 'sport', [0x3a78a8, 0x2ad0ff], (c) => tights(c, { to: 0.93, band: 0x2ad0ff, parts: (k) => { const h = k.J.shinL[1] + 0.16, d = (i) => k.Y(i) - h - 0.5 * k.Z(i); return [[0x4a90c4, (i) => d(i) - 0.05], [0x2ad0ff, [d, (i) => 0.05 - d(i)]], [0x54749c, (i) => -d(i)]]; } })],
  track: ['Track Shorts', 240, 'sport', [0xf0407e, 0xffffff], (c) => {
    const k = kit(c), s = side(k, 0.02); c.brief(0xb01a52); panels(c, [(i) => k.Y(i) - (k.hip - 0.165) - 0.45 * Math.max(0, k.X(i) - 0.12), (i) => k.hip + 0.045 - k.Y(i), k.legs], (i) => 0.012 + 0.1 * Math.max(0, k.hip - 0.04 - k.Y(i)) * clamp01((k.X(i) - 0.02) / 0.08), [[0xf0407e, not(s)], [0xffffff, s]], { rough: 0.55, relax: 8 });
    c.garment([(i) => k.Y(i) - k.hip - 0.018, (i) => k.hip + 0.05 - k.Y(i), k.legs], 0.018, 0xffffff, { rough: 0.6, coverAt: 9 });
  }],
  capri: ['Enduro Capris', 420, 'sport', [0x5c6658, 0xb8ff3a], (c) => { const k = tights(c, { to: 0.68, band: 0xb8ff3a, parts: striped(0x5c6658, 0xb8ff3a, 0.012) }); for (const s of ['L', 'R']) { const p = k.J['shin' + s]; c.rig.add('shin' + s, xf(ball(0.055, 0.085, 0.035, 14), [p[0], p[1] - 0.01, p[2] + 0.058]), 0x16181a, { rough: 0.35 }); c.rig.add('shin' + s, xf(box(0.05, 0.012, 0.01, 0.004), [p[0], p[1] + 0.02, p[2] + 0.094]), 0xb8ff3a, { rough: 0.4 }); } }],
  lowrise: ['Low-Rise Straps', 480, 'daring', [0x17151b, 0xf03a62], (c) => { c.lowShorts(0x17151b, null, 0.18, { rough: 0.28 }); c.thongStraps(0xf03a62); c.navelRing(GOLD, 0xd81e4a); }],
  micro: ['Micro Skirt', 520, 'daring', [0xf4efe4, GOLD], (c) => { c.brief(0xf4efe4); c.tightSkirt(1.17, 0.17, (t) => (t < 0.07 || t > 0.94 ? GOLD : 0xf4efe4), { rough: 0.4, pad: 0.014 }); c.navelRing(GOLD, 0x3ff0d0); }],
  denim: ['Cut-Off Denim', 460, 'daring', [0x5a8ac8, 0x5a3420], (c) => c.lowShorts(0x5a8ac8, null, 0.13, { rough: 0.85, belt: 0x5a3420, buckle: GOLD })],
  sidetie: ['Side-Tie Bikini', 600, 'daring', [0xf03a62, GOLD], (c) => {
    const k = kit(c), low = k.hip - 0.175, sl = (i) => 0.5 + 0.4 * clamp01((k.Z(i) + 0.06) / 0.12), top = k.hip - 0.03; c.garment([(i) => k.Y(i) - low - sl(i) * Math.max(0, k.X(i) - 0.035), (i) => top + 0.3 * k.X(i) - k.Y(i), k.legs], 0.008, 0xf03a62, { rough: 0.35 });
    const R = ctxRing(c, top + 0.02); for (const s of [1, -1]) c.rig.add('hips', xf(torus(0.022, 0.005, 20, 8), [s * (R + 0.012), top + 0.02, 0], [0, Math.PI / 2, 0]), GOLD, METAL);
  }],
};
/** half width of the real hips at height y */
const ctxRing = (c, y) => { const P = c.real.P; let w = 0; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && c.armShare(i) < 0.05 && Math.abs(P[i * 3 + 1] - y) < 0.02 && Math.abs(P[i * 3 + 2]) < 0.05) w = Math.max(w, Math.abs(P[i * 3])); return w; };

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
const heels = (c, col, o = {}) => { Object.assign(c.C, { boots: col, platform: o.platform ?? 0.085, sole: o.sole ?? tint(col, 0.6), heel: o.heel ?? tint(col, 0.6), lowShoe: o.low ? 1 : 0 }); buildFootwear(c); };
const WS = {
  runner: ['Trail Runners', 0, 'sport', [0xff5a2a, 0xffffff], (c) => { sneaker(c, 0xff5a2a, { trim: 0x1b1e2c }); c.limbShell('shin', 0.9, 1.0, 0xffffff, 0.007, { rough: 0.8 }); }, 1],
  hightop: ['High-Tops', 220, 'sport', [0xe0246a, 0xffffff], (c) => { sneaker(c, 0xe0246a, { high: 1, trim: 0xe0246a }); c.limbShell('shin', 0.82, 1.0, 0xe0246a, 0.016, { rough: 0.6 }); c.limbShell('shin', 0.8, 0.83, 0xffffff, 0.02, { rough: 0.6 }); }, 1],
  race: ['Race Clips & Socks', 320, 'sport', [0xf4f6fa, 0x2ad0ff], (c) => { sneaker(c, 0xf4f6fa, { sole: 0x1b1e2c, trim: 0x2ad0ff, lace: 0x2ad0ff }); c.limbShell('shin', 0.36, 1.0, 0xf4f6fa, 0.006, { rough: 0.7 }); c.limbShell('shin', 0.28, 0.36, 0x2ad0ff, 0.007, { rough: 0.7 }); c.limbShell('shin', 0.4, 0.42, 0x2ad0ff, 0.008, { rough: 0.7, coverAt: 9 }); }, 1],
  guard: ['Enduro Boots', 440, 'sport', [0x23262c, 0xb8ff3a], (c) => { sneaker(c, 0x23262c, { high: 1, sole: 0x111214, trim: 0xb8ff3a, lace: 0xb8ff3a }); c.limbShell('shin', 0.15, 1.0, 0x3a3f48, 0.017, { rough: 0.4 }); for (const y of [0.2, 0.45, 0.7]) c.limbShell('shin', y, y + 0.05, 0xb8ff3a, 0.028, { rough: 0.4, coverAt: 9 }); }, 1],
  stiletto: ['Platform Stilettos', 380, 'daring', [0x17151b, GOLD], (c) => { heels(c, 0x17151b, { low: 1, heel: GOLD }); c.limbShell('shin', 0.92, 0.96, GOLD, 0.012, METAL); }],
  thigh: ['Thigh-High Boots', 620, 'daring', [0x7a1030, 0x15131a], (c) => { heels(c, 0x8a1234); const l = c.bottomId, over = l === 'legging' || l === 'capri' ? 0.013 : 0, sh = c.limbShell; if (over) c.limbShell = (b, a, z, col, off, o) => sh.call(c, b, a, z, col, off + over, o); tallBoots(c, 0x8a1234, 0x15131a, l === 'cycle' ? 0.8 : l === 'track' ? 0.6 : 0.48); c.limbShell = sh; }],   // over long tights, below the hem of shorts
  gladiator: ['Gladiator Heels', 520, 'daring', [GOLD, 0xf4efe4], (c) => { heels(c, 0xe0b040, { low: 1, sole: 0xf4efe4 }); for (let k = 0; k < 6; k++) c.limbShell('shin', 0.36 + k * 0.105, 0.385 + k * 0.105, 0xe0b040, 0.009, { ...METAL, rough: 0.4 }); }],
  stocking: ['Stockings & Ankle Boots', 560, 'daring', [0x2a2630, 0x17151b], (c) => { const sheer = tint(c.C.skin, 0.3), S = { rough: 0.45 }; const e = c.bottomId === 'cycle' ? 0.3 : c.bottomId === 'track' ? 0.12 : 0; c.limbShell('thigh', 0.52 + e, 1.03, sheer, 0.004, S); c.limbShell('shin', 0, 0.8, sheer, 0.004, S); c.limbShell('thigh', 0.48 + e, 0.56 + e, 0x17151b, 0.009, S); heels(c, 0x17151b); c.limbShell('shin', 0.72, 1.0, 0x17151b, 0.016, { rough: 0.25 }); }],
};

// ------------------------------------------------------------------ men
const manTop = (c, o) => { const k = kit(c); panels(c, [(i) => k.Y(i) - (k.hip + (o.low ?? -0.02)), (i) => k.J.neck[1] + (o.collar ?? -0.01) - k.Y(i), (i) => ((o.arm ?? 0.45) - k.arm(i)) * 0.12, ...(o.cut ? [o.cut(k)] : [])], (i) => (o.inf ?? 0.012) + 0.014 * clamp01((k.hip + 0.07 - k.Y(i)) / 0.05), o.parts(k), { rough: 0.6, relax: 6, ...o.mat }); return k; };
const manLegs = (c, to, o) => { const k = kit(c), th = k.J.thighL[1], y0 = th - (th - k.J.footL[1]) * to, y1 = k.hip + (o.rise ?? 0.03); panels(c, [(i) => k.Y(i) - y0, (i) => y1 - k.Y(i), k.legs], (i) => 0.012 + (o.loose ?? 0) * clamp01((y1 - 0.12 - k.Y(i)) / 0.3) * clamp01((k.X(i) - 0.015) / 0.06), o.parts(k), { rough: 0.7, relax: 8, ...o.mat }); if (o.belt) { c.garment([(i) => k.Y(i) - y1 + 0.045, (i) => y1 + 0.004 - k.Y(i), k.legs], 0.022, o.belt, { rough: 0.5, coverAt: 9 }); const p = k.at(0, y1 - 0.02); c.rig.add('hips', xf(box(0.065, 0.045, 0.014, 0.006), [0, y1 - 0.02, p[2] + 0.03]), o.buckle ?? SILVER, METAL); } return k; };
const MT = {
  jersey: ['Race Jersey', 0, 'sport', [0x3a8cf0, 0xffffff], (c) => { manTop(c, { parts: (k) => { const l = k.sh - 0.17, h = l + 0.05; return [[0x3a8cf0, (i) => l - k.Y(i)], [0xffffff, [(i) => k.Y(i) - l, (i) => h - k.Y(i)]], [0x1f5cc0, (i) => k.Y(i) - h]]; } }); c.limbShell('upperArm', -0.05, 1.03, 0x1f5cc0, 0.02, { rough: 0.6 }); c.limbShell('foreArm', -0.03, 0.92, 0x3a8cf0, 0.016, { rough: 0.6 }); c.limbShell('foreArm', 0.84, 0.93, 0xffffff, 0.024, { rough: 0.6, coverAt: 9 }); }],
  tank: ['Muscle Tank', 260, 'sport', [0xff6a34, 0x1b1e2c], (c) => manTop(c, { arm: 0.3, collar: -0.03, cut: (k) => (i) => (k.Z(i) > 0 ? k.J.neck[1] - 0.12 + 1.5 * Math.max(0, k.X(i) - 0.04) - k.Y(i) : 1), parts: (k) => { const s = (i) => k.X(i) - 0.155; return [[0xff6a34, not(s)], [0x1b1e2c, s]]; } })],
  vest: ['Open Leather Vest', 520, 'special', [0x3a3844, 0xe0303c], (c) => { manTop(c, { arm: 0.34, inf: 0.024, low: 0.01, mat: { rough: 0.3 }, cut: (k) => (i) => (k.Z(i) > 0 ? k.X(i) - 0.075 - 0.12 * clamp01((k.Y(i) - k.sh + 0.3) / 0.3) : 1), parts: (k) => { const s = (i) => (k.Z(i) > 0 ? 0.105 + 0.12 * clamp01((k.Y(i) - k.sh + 0.3) / 0.3) - k.X(i) : -1); return [[0x3a3844, not(s)], [0xe0303c, s]]; } }); c.limbShell('foreArm', 0.55, 0.95, 0x3a3844, 0.014, { rough: 0.35 }); }],
  plate: ['Titan Plate', 760, 'special', [0x8c9ab4, GOLD], (c) => {
    const k = manTop(c, { parts: () => [[0x2c3140]] }), P = { metal: 0.75, rough: 0.3 }, col = 0x8c9ab4, lo = (i) => k.sh - 0.27 - 0.12 * Math.max(0, 0.12 - k.X(i)); c.limbShell('upperArm', -0.05, 0.9, 0x2c3140, 0.012);
    const F = [(i) => k.Y(i) - lo(i), (i) => k.sh + 0.03 - k.Y(i), (i) => (0.3 - k.arm(i)) * 0.12], mid = (i) => Math.min(0.012 - k.X(i), k.Z(i)); panels(c, F, 0.028, [[col, not(mid)], [GOLD, mid]], { ...P, relax: 16 });
    c.garment([(i) => k.Y(i) - lo(i) + 0.006, (i) => lo(i) + 0.014 - k.Y(i), F[2]], 0.036, GOLD, { ...METAL, coverAt: 9 });
    for (const s of ['L', 'R']) { const p = k.J['upperArm' + s], g = s === 'L' ? 1 : -1; c.rig.add('upperArm' + s, xf(ball(0.1, 0.085, 0.1, 18), [p[0] + g * 0.035, p[1] + 0.005, p[2]], [0, 0, g * -0.3]), col, P); } c.limbShell('foreArm', 0.1, 0.92, col, 0.02, P); c.limbShell('foreArm', 0.84, 0.92, GOLD, 0.03, { ...METAL, coverAt: 9 });
  }],
};
const MB = {
  baggy: ['Trail Shorts', 0, 'sport', [0x4a5268, 0x3a8cf0], (c) => manLegs(c, 0.46, { loose: 0.03, parts: striped(0x4a5268, 0x3a8cf0, 0.028) })],
  pants: ['Race Pants', 300, 'sport', [0xf0f0f0, 0xff6a34], (c) => { manLegs(c, 0.94, { loose: 0.008, parts: (k) => { const s = side(k, 0.03, Math.max(0.1, k.J.shinL[0] + 0.01)); return [[0xf0f0f0, not(s)], [0xff6a34, s]]; } }); const k = kit(c); for (const s of ['L', 'R']) { const p = k.J['shin' + s]; c.rig.add('shin' + s, xf(ball(0.062, 0.095, 0.04, 14), [p[0], p[1] - 0.01, p[2] + 0.066]), 0x2a2d34, { rough: 0.35 }); } }],
  leather: ['Biker Leathers', 520, 'special', [0x2a2830, SILVER], (c) => { const k = manLegs(c, 0.95, { belt: 0x5a3a28, mat: { rough: 0.28 }, parts: () => [[0x2a2830]] }); for (let j = 0; j < 4; j++) { const y = k.J.shinL[1] + 0.075 - j * 0.04; c.garment([(i) => 0.009 - Math.abs(k.Y(i) - y), (i) => k.Z(i) - 0.01, k.legs], 0.021, 0x4a4654, { rough: 0.3, coverAt: 9 }); } }],
  denim: ['Ripped Denim', 460, 'special', [0x5a8ac8, 0x5a3420], (c) => manLegs(c, 0.5, { belt: 0x5a3420, buckle: GOLD, loose: 0.01, mat: { rough: 0.85 }, parts: (k) => { const s = side(k, 0.006, 0.1); return [[0x5a8ac8, not(s)], [0xe0c080, s]]; } })],
};
const MS = {
  runner: ['Trail Runners', 0, 'sport', [0x1f6fe0, 0xffffff], (c) => { sneaker(c, 0x1f6fe0, { trim: 0xffd23a }); c.limbShell('shin', 0.86, 1.0, 0xffffff, 0.008, { rough: 0.8 }); }],
  hightop: ['High-Tops', 220, 'sport', [0xff5a2a, 0xffffff], (c) => { sneaker(c, 0xff5a2a, { high: 1, trim: 0x1b1e2c }); c.limbShell('shin', 0.8, 1.0, 0xff5a2a, 0.018, { rough: 0.6 }); }],
  biker: ['Biker Boots', 420, 'special', [0x1c1a1e, SILVER], (c) => { sneaker(c, 0x1c1a1e, { high: 1, sole: 0x0e0d10, lace: SILVER }); c.limbShell('shin', 0.45, 1.0, 0x1c1a1e, 0.024, { rough: 0.32 }); c.limbShell('shin', 0.5, 0.55, SILVER, 0.031, METAL); c.limbShell('shin', 0.86, 0.91, SILVER, 0.031, METAL); }],
  greaves: ['Titan Greaves', 620, 'special', [0x55627a, GOLD], (c) => { sneaker(c, 0x3a4250, { high: 1, sole: 0x16181c, trim: GOLD }); c.limbShell('shin', 0.0, 1.0, 0x8c9ab4, 0.022, { metal: 0.75, rough: 0.3 }); for (const y of [0.0, 0.93]) c.limbShell('shin', y, y + 0.05, GOLD, 0.032, { ...METAL, coverAt: 9 }); }],
};
const list = (o) => Object.entries(o).map(([id, [name, cost, kind, sw, build, flat]]) => ({ id, name, cost, kind, sw, build, flat: !!flat }));
export const WARDROBE = { f: { top: list(WT), bottom: list(WB), shoes: list(WS) }, m: { top: list(MT), bottom: list(MB), shoes: list(MS) } };
/** Complete outfits from Bowbrawl. */
export const SETS = { f: [], m: [] };
for (const o of Object.values(OUTFITS)) { const d = getCharacter(o.char), c = { ...d.palette, ...o.colors }; SETS[d.gender].push({ id: o.id, name: o.name, by: d.name, char: d.id, cost: Math.round((350 + o.price * 0.5) / 10) * 10, sw: [c.bust ?? c.top, c.bottom], outfit: o }); }
export const pieceOf = (g, slot, id) => WARDROBE[g][slot].find((p) => p.id === id) ?? WARDROBE[g][slot][0];
export const setOf = (g, id) => SETS[g].find((s) => s.id === id) ?? null;
/** Whatever a piece leaves out, the front of the chest is always covered. */
export function coverChest(ctx, color) {
  if (mustCover().every((i) => ctx.covered[i])) return false;
  const k = kit(ctx), { b } = k; console.warn("[wardrobe] chest not covered, adding a band");
  ctx.garment([(i) => k.Y(i) - b.under + 0.01, (i) => b.y + 0.09 - k.Y(i), k.body], 0.007, color, { rough: 0.45, relax: 20 }); return true;
}
