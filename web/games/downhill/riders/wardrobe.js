// Clothes for the riders. Every piece is cut from the rider's own body, so it fits whatever the sliders say.
// Riding gear for each slot, plus the men's Bowbrawl outfits as complete sets.
import * as THREE from 'three';
import { OUTFITS, getCharacter } from '../../archer/characters/index.js';
import { buildFootwear, scalp } from '../../archer/characters/realbody.js';
import { reference } from './body.js';
import { ball, box, xf } from '../../archer/characters/parts.js';
import { GOLD, METAL } from '../../archer/characters/outfits/kit.js';

const SILVER = 0xdfe4ee, clamp01 = (v) => Math.min(1, Math.max(0, v));
const kit = (ctx) => {
  const f = ctx.def.gender === 'f', R = f && String(ctx.def.id).startsWith('rider:') ? reference(!ctx.real.heel) : ctx.real, P = R.P, J = ctx.real.J, arm = ctx.armShare, X = (i) => Math.abs(P[i * 3]), Y = (i) => P[i * 3 + 1], Z = (i) => P[i * 3 + 2];
  /** real surface point at the reference height y and side offset x */
  const at = (x, y, back) => { let b = -1, m = 9; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && arm(i) < 0.1 && (Z(i) > 0) !== !!back) { const d = (P[i * 3] - x) ** 2 + (Y(i) - y) ** 2; if (d < m) { m = d; b = i; } } return [0, 1, 2].map((c) => ctx.real.P[b * 3 + c]); };
  return { J, P, arm, X, Y, Z, at, x: (i) => P[i * 3], body: (i) => (0.45 - arm(i)) * 0.12, legs: (i) => 0.05 - arm(i), sh: J.upperArmL[1], hip: J.hips[1] };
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

// ------------------------------------------------------------------ men
const manTop = (c, o) => { const k = kit(c); panels(c, [(i) => k.Y(i) - (k.hip + (o.low ?? -0.02)) + (o.drop ?? 0) * clamp01((0.01 - k.Z(i)) / 0.09), (i) => k.J.neck[1] + (o.collar ?? -0.01) - k.Y(i), (i) => ((o.arm ?? 0.45) - k.arm(i)) * 0.12, ...(o.cut ? [o.cut(k)] : [])], (i) => (o.inf ?? 0.012) + (o.flare ?? 0.014) * clamp01((k.hip + 0.07 - k.Y(i)) / 0.05), o.parts(k), { rough: 0.6, relax: 6, ...o.mat }); return k; };
/** trousers end inside tall boots: how far down the leg they go there */
const SHAFT = { guard: 0.595, greaves: 0.49, biker: 0.77, tall: 0.53 };
const manLegs = (c, to, o) => { const k = kit(c), th = k.J.thighL[1], y0 = th - (th - k.J.footL[1]) * Math.min(to, SHAFT[c.shoesId] ?? 1), y1 = k.hip + (o.rise ?? 0.03), top = (i) => y1 + (o.back ?? 0) * clamp01((0.03 - k.Z(i)) / 0.12); panels(c, [(i) => k.Y(i) - y0, (i) => top(i) - k.Y(i), k.legs, ...(o.open ? [o.open(k)] : [])], (i) => (o.inf ?? 0.012) + (o.loose ?? 0) * clamp01((y1 - 0.12 - k.Y(i)) / 0.3) * clamp01((k.X(i) - 0.015) / 0.06), o.parts(k), { rough: 0.7, relax: 8, ...o.mat }); if (o.belt && (c.crop || c.def.gender === 'm')) { const l = c.rig.lay; if (l) c.rig.lay = [l[0] + 0.008, l[1], l[2]]; c.garment([(i) => k.Y(i) - top(i) + 0.045, (i) => top(i) + 0.004 - k.Y(i), k.legs], c.crop ? 0.017 : 0.022, o.belt, { rough: 0.5, coverAt: 9 }); const p = k.at(0, y1 - 0.02); c.rig.add('hips', xf(box(0.065, 0.045, 0.014, 0.006), [0, y1 - 0.02, p[2] + 0.03]), o.buckle ?? SILVER, METAL); if (l) c.rig.lay = l; } return k; };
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
  baggy: ['Trail Shorts', 0, 'sport', [0x4a5268, 0x3a8cf0], (c) => manLegs(c, 0.46, { loose: 0.02, parts: striped(0x4a5268, 0x3a8cf0, 0.028) })],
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
// ------------------------------------------------------------------ women
const SOFT = { rough: 0.65, relax: 30 }, womanTop = (c, o) => manTop(c, { low: 0, drop: 0.07, arm: 0.6, flare: 0.017, mat: SOFT, ...o });
const sleeves = (c, to, col, inf = 0.016) => { c.limbShell('upperArm', -0.05, Math.min(1.03, to), col, inf, { rough: 0.6 }); if (to > 1) c.limbShell('foreArm', -0.03, to - 1, col, inf, { rough: 0.6 }); };
const cuffs = (c, col) => c.limbShell('foreArm', 0.84, 0.93, col, 0.024, { rough: 0.6, coverAt: 9 });
/** cropped tops end above the waist and leave the midriff bare */
const CROP = 0.31, cropTop = (c, o) => womanTop(c, { flare: 0, drop: 0, ...o, cut: (k) => { const f = o.cut?.(k); return (i) => Math.min(k.Y(i) - k.sh + CROP, f ? f(i) : 1); } });
export const CROPS = new Set(['coast', 'racerback', 'sunset', 'moto', 'scoop', 'halfzip']);
/** open neckline: `deep` below the shoulders at the middle, `w` wide at the bottom, sides rising with `rise` */
const neck = (k, deep, w, rise) => (i) => (k.Z(i) > 0 ? k.sh - deep + rise * Math.max(0, k.X(i) - w) - k.Y(i) : 1);
const WT = {
  jersey: ['Race Jersey', 0, 'sport', [0xff5a2a, 0xffffff], (c) => { womanTop(c, { parts: (k) => { const l = k.sh - 0.13, h = l + 0.04; return [[0xff5a2a, (i) => l - k.Y(i)], [0xffffff, [(i) => k.Y(i) - l, (i) => h - k.Y(i)]], [0x2a2d3c, (i) => k.Y(i) - h]]; } }); sleeves(c, 1.92, 0x2a2d3c); cuffs(c, 0xff5a2a); }],
  crew: ['Trail Tee', 260, 'sport', [0x4ac0ea, 0xffffff], (c) => { womanTop(c, { parts: (k) => { const l = k.sh - 0.13, h = l + 0.04; return [[0x4ac0ea, (i) => l - k.Y(i)], [0xffffff, [(i) => k.Y(i) - l, (i) => h - k.Y(i)]], [0x2a8cc0, (i) => k.Y(i) - h]]; } }); sleeves(c, 0.72, 0x2a8cc0, 0.018); c.limbShell('upperArm', 0.68, 0.75, 0xffffff, 0.026, { rough: 0.6, coverAt: 9 }); }],
  aero: ['Aero Tank', 380, 'sport', [0xf4f6fa, 0xe0246a], (c) => womanTop(c, { arm: 0.42, inf: 0.016, collar: 0, parts: (k) => { const d = (i) => k.x(i) * 0.9 + k.Y(i) - k.sh + 0.16; return [[0xf4f6fa, not(d)], [0xf0407e, d]]; } })],
  summit: ['Summit Zip', 480, 'sport', [0x7a50e0, 0x5230a8], (c) => { womanTop(c, { collar: 0.03, inf: 0.015, parts: (k) => { const s = (i) => k.X(i) - 0.115, z = (i) => Math.min(0.008 - k.X(i), k.Z(i)); return [[0x7a50e0, [not(s), not(z)]], [0xe8ecf4, z], [0x5230a8, s]]; } }); sleeves(c, 1.92, 0x5230a8, 0.018); cuffs(c, 0x7a50e0); }],
  coast: ['Coast Crop', 420, 'bold', [0xff4f7e, 0xffffff], (c) => { cropTop(c, { parts: (k) => { const l = k.sh - CROP + 0.035; return [[0xff4f7e, (i) => k.Y(i) - l], [0xffffff, (i) => l - k.Y(i)]]; } }); sleeves(c, 1.9, 0xff4f7e, 0.014); cuffs(c, 0xffffff); }],
  racerback: ['Racerback Crop', 460, 'bold', [0x14b8a6, 0x14323c], (c) => cropTop(c, { arm: 0.3, collar: -0.03, parts: (k) => { const s = (i) => k.X(i) - 0.1; return [[0x14b8a6, not(s)], [0x14323c, s]]; } })],
  sunset: ['Off-Shoulder Crop', 540, 'bold', [0xffb02e, 0xff6a34], (c) => { cropTop(c, { inf: 0.017, cut: (k) => (i) => k.sh - 0.055 - k.Y(i), parts: (k) => { const l = (i) => k.Y(i) - k.sh + 0.095; return [[0xffb02e, not(l)], [0xff6a34, l]]; } }); c.limbShell('upperArm', 0.2, 1.03, 0xffb02e, 0.018, { rough: 0.6 }); c.limbShell('foreArm', -0.03, 0.9, 0xffb02e, 0.018, { rough: 0.6 }); cuffs(c, 0xff6a34); }],
  moto: ['Moto Crop', 640, 'bold', [0x26232c, SILVER], (c) => { cropTop(c, { arm: 0.38, collar: 0.03, inf: 0.018, mat: { rough: 0.35, relax: 34 }, parts: (k) => { const z = (i) => Math.min(0.008 - k.X(i), k.Z(i)); return [[0x26232c, not(z)], [SILVER, z]]; } }); c.limbShell('foreArm', 0.35, 0.95, 0x26232c, 0.013, { rough: 0.35 }); }],
  vneck: ['V-Neck Jersey', 440, 'bold', [0x8a2be2, 0xffffff], (c) => { womanTop(c, { inf: 0.015, cut: (k) => neck(k, 0.125, 0.004, 1.5), parts: (k) => { const n = neck(k, 0.15, 0.004, 1.5), t = (i) => (k.Z(i) > 0 ? -n(i) : -1); return [[0x7a34d0, not(t)], [0xffffff, t]]; } }); sleeves(c, 0.72, 0x7a34d0, 0.018); c.limbShell('upperArm', 0.68, 0.75, 0xffffff, 0.026, { rough: 0.6, coverAt: 9 }); }],
  scoop: ['Scoop Crop', 480, 'bold', [0xe0246a, 0xffffff], (c) => cropTop(c, { arm: 0.3, inf: 0.015, cut: (k) => neck(k, 0.12, 0.055, 2.2), parts: (k) => { const l = k.sh - CROP + 0.035; return [[0xe0246a, (i) => k.Y(i) - l], [0xffffff, (i) => l - k.Y(i)]]; } })],
  halfzip: ['Half-Zip Crop', 620, 'bold', [0x1f5cc0, SILVER], (c) => { cropTop(c, { collar: 0.02, inf: 0.018, mat: { rough: 0.4, relax: 34 }, cut: (k) => neck(k, 0.135, 0.004, 2.6), parts: (k) => { const z = (i) => Math.min(0.008 - k.X(i), k.Z(i)); return [[0x1f5cc0, not(z)], [SILVER, z]]; } }); sleeves(c, 1.92, 0x1f5cc0, 0.017); cuffs(c, SILVER); }],
  biker: ['Biker Jacket', 560, 'special', [0x3a3844, 0xe0303c], (c) => { womanTop(c, { collar: 0.03, inf: 0.022, mat: { rough: 0.5, relax: 34 }, parts: (k) => { const z = (i) => Math.min(0.008 - k.X(i), k.Z(i)), s = (i) => Math.min(0.02 - Math.abs(k.Y(i) - k.sh + 0.09), 1); return [[0x3a3844, [not(s), not(z)]], [SILVER, z], [0xe0303c, [s, not(z)]]]; } }); sleeves(c, 1.94, 0x3a3844, 0.022); c.limbShell('upperArm', 0.4, 0.5, 0xe0303c, 0.029, { rough: 0.4, coverAt: 9 }); }],
  plate: ['Titan Plate', 760, 'special', [0x8c9ab4, GOLD], (c) => {
    const k = womanTop(c, { parts: () => [[0x2c3140]] }), P = { metal: 0.75, rough: 0.3 }, col = 0x8c9ab4, lo = k.sh - 0.3; sleeves(c, 1.3, 0x2c3140, 0.012);
    const F = [(i) => k.Y(i) - lo, (i) => k.sh + 0.03 - k.Y(i), (i) => (0.3 - k.arm(i)) * 0.12], mid = (i) => Math.min(0.012 - k.X(i), k.Z(i)); panels(c, F, 0.026, [[col, not(mid)], [GOLD, mid]], { metal: 0.6, rough: 0.45, relax: 40 });
    c.garment([(i) => k.Y(i) - lo + 0.006, (i) => lo + 0.016 - k.Y(i), F[2]], 0.034, GOLD, { ...METAL, coverAt: 9 });
    for (const s of ['L', 'R']) { const p = k.J['upperArm' + s], g = s === 'L' ? 1 : -1; c.rig.add('upperArm' + s, xf(ball(0.08, 0.07, 0.08, 18), [p[0] + g * 0.03, p[1] + 0.005, p[2]], [0, 0, g * -0.3]), col, P); } c.limbShell('foreArm', 0.1, 0.92, col, 0.018, P); c.limbShell('foreArm', 0.84, 0.92, GOLD, 0.027, { ...METAL, coverAt: 9 });
  }],
};
/** close-fitting riding tights from the waist to `to` (1 = ankle) */
const tights = (c, o) => manLegs(c, o.to, { rise: 0.04, inf: 0.009, mat: { rough: 0.5, relax: 10 }, ...o });
/** low-rise pieces sit on the hips, a little higher at the back; under a long top they reach its hem */
const low = (c) => (c.crop ? { rise: 0.012, back: 0.03 } : { rise: 0.04 }), hem = (k, c, h) => (i) => k.Y(i) - k.hip - low(c).rise - (low(c).back ?? 0) * clamp01((0.03 - k.Z(i)) / 0.12) + h;
const kneePads = (c, k, col, mark) => { for (const s of ['L', 'R']) { const p = k.J['shin' + s]; c.rig.add('shin' + s, xf(ball(0.055, 0.085, 0.035, 14), [p[0], p[1] - 0.01, p[2] + (mark ? 0.058 : 0.066)]), col, { rough: 0.35 }); if (mark) c.rig.add('shin' + s, xf(box(0.05, 0.012, 0.01, 0.004), [p[0], p[1] + 0.02, p[2] + 0.094]), mark, { rough: 0.4 }); } };
const WB = {
  cycle: ['Bike Shorts', 0, 'sport', [0x1b1e2c, 0xff5a2a], (c) => tights(c, { to: 0.42, parts: striped(0x1b1e2c, 0xff5a2a, 0.02) })],
  track: ['Trail Shorts', 240, 'sport', [0xf0407e, 0xffffff], (c) => manLegs(c, 0.44, { rise: 0.04, loose: 0.03, parts: striped(0xf0407e, 0xffffff, 0.024) })],
  legging: ['Full Send Leggings', 300, 'sport', [0x3a78a8, 0x2ad0ff], (c) => tights(c, { to: 0.93, parts: (k) => { const h = k.J.shinL[1] + 0.16, d = (i) => k.Y(i) - h - 0.5 * k.Z(i); return [[0x4a90c4, (i) => d(i) - 0.05], [0x2ad0ff, [d, (i) => 0.05 - d(i)]], [0x54749c, (i) => -d(i)]]; } })],
  capri: ['Enduro Capris', 420, 'sport', [0x5c6658, 0xb8ff3a], (c) => kneePads(c, tights(c, { to: 0.7, parts: striped(0x5c6658, 0xb8ff3a, 0.012) }), 0x16181a, 0xb8ff3a)],
  pants: ['Race Pants', 460, 'sport', [0xf0f0f0, 0xe0246a], (c) => kneePads(c, manLegs(c, 0.94, { rise: 0.04, loose: 0.01, parts: (k) => { const s = side(k, 0.03, Math.max(0.1, k.J.shinL[0] + 0.01)); return [[0xf0f0f0, not(s)], [0xe0246a, s]]; } }), 0x2a2d34)],
  denim: ['Denim Shorts', 380, 'bold', [0x4a78b8, 0x5a3420], (c) => manLegs(c, 0.24, { rise: 0.075, belt: 0x5a3420, buckle: GOLD, loose: 0.012, mat: { rough: 0.85 }, parts: () => [[0x4a78b8]] })],
  sprinter: ['Sprinter Shorts', 340, 'bold', [0x14323c, 0x14b8a6], (c) => tights(c, { to: 0.2, rise: 0.075, parts: (k) => { const w = (i) => k.Y(i) - k.hip - 0.035; return [[0x14323c, not(w)], [0x14b8a6, w]]; } })],
  sidecut: ['Side-Cut Leggings', 560, 'bold', [0x2a2238, 0xff4f7e], (c) => tights(c, { to: 0.93, rise: 0.075, open: (k) => { const s = (i) => Math.min(0.03 - Math.abs(k.Z(i) - 0.012), k.X(i) - 0.1), hi = k.J.thighL[1] - 0.12, lo = k.J.shinL[1] + 0.08; return (i) => -Math.min(s(i), hi - k.Y(i), k.Y(i) - lo); }, parts: (k) => { const w = (i) => k.Y(i) - k.hip - 0.035; return [[0x2a2238, not(w)], [0xff4f7e, w]]; } })],
  lowshorts: ['Low-Rise Denim Shorts', 420, 'bold', [0x2c3a58, 0xe8ecf4], (c) => manLegs(c, 0.2, { ...low(c), belt: 0xe8ecf4, buckle: GOLD, loose: 0.01, mat: { rough: 0.85 }, parts: () => [[0x2c3a58]] })],
  lowsprint: ['Low-Rise Sprinters', 400, 'bold', [0xe0246a, 0xffffff], (c) => tights(c, { ...low(c), to: 0.2, parts: (k) => { const w = hem(k, c, 0.03); return [[0xe0246a, not(w)], [0xffffff, w]]; } })],
  lowjeans: ['Low-Rise Jeans', 600, 'bold', [0x4a78b8, 0x26232c], (c) => manLegs(c, 0.94, { ...low(c), belt: 0x26232c, loose: 0.006, mat: { rough: 0.85 }, parts: () => [[0x4a78b8]] })],
  lowcargo: ['Low-Rise Cargos', 620, 'bold', [0x8a7a58, 0x5c5240], (c) => { const k = manLegs(c, 0.94, { ...low(c), belt: 0x3a3428, loose: 0.022, parts: () => [[0x8a7a58]] }), y = k.J.shinL[1] + 0.19; c.garment([side(k, 0.05, 0.1), (i) => 0.065 - Math.abs(k.Y(i) - y), k.legs], 0.036, 0x5c5240, { rough: 0.8, coverAt: 9 }); }],
  leather: ['Biker Leathers', 520, 'special', [0x2a2830, SILVER], (c) => manLegs(c, 0.95, { rise: 0.04, mat: { rough: 0.45 }, parts: striped(0x2a2830, 0x4a4654, 0.02) })],
};
const WS = {
  runner: ['Trail Runners', 0, 'sport', [0xff5a2a, 0xffffff], (c) => { sneaker(c, 0xff5a2a, { trim: 0x1b1e2c }); c.limbShell('shin', 0.9, 1.0, 0xffffff, 0.007, { rough: 0.8 }); }, 1],
  hightop: ['High-Tops', 220, 'sport', [0xe0246a, 0xffffff], (c) => { sneaker(c, 0xe0246a, { high: 1, trim: 0xe0246a }); c.limbShell('shin', 0.82, 1.0, 0xe0246a, 0.016, { rough: 0.6 }); c.limbShell('shin', 0.8, 0.83, 0xffffff, 0.02, { rough: 0.6 }); }, 1],
  race: ['Race Clips & Socks', 320, 'sport', [0xf4f6fa, 0x2ad0ff], (c) => { sneaker(c, 0xf4f6fa, { sole: 0x1b1e2c, trim: 0x2ad0ff, lace: 0x2ad0ff }); if (c.longLegs) { c.limbShell('shin', c.longLegs, 1.0, 0xf4f6fa, 0.006, { rough: 0.7 }); return; } c.limbShell('shin', 0.36, 1.0, 0xf4f6fa, 0.006, { rough: 0.7 }); c.limbShell('shin', 0.28, 0.36, 0x2ad0ff, 0.007, { rough: 0.7 }); c.limbShell('shin', 0.4, 0.42, 0x2ad0ff, 0.008, { rough: 0.7, coverAt: 9 }); }, 1],
  guard: ['Enduro Boots', 440, 'sport', [0x23262c, 0xb8ff3a], (c) => { sneaker(c, 0x23262c, { high: 1, sole: 0x111214, trim: 0xb8ff3a, lace: 0xb8ff3a }); c.limbShell('shin', 0.15, 1.0, 0x3a3f48, 0.017, { rough: 0.4 }); for (const y of [0.2, 0.45, 0.7]) c.limbShell('shin', y, y + 0.05, 0xb8ff3a, 0.028, { rough: 0.4, coverAt: 9 }); }, 1],
  biker: ['Biker Boots', 420, 'special', [0x1c1a1e, SILVER], (c) => { sneaker(c, 0x1c1a1e, { high: 1, sole: 0x0e0d10, lace: SILVER }); c.limbShell('shin', 0.45, 1.0, 0x1c1a1e, 0.022, { rough: 0.32 }); c.limbShell('shin', 0.5, 0.55, SILVER, 0.029, METAL); c.limbShell('shin', 0.86, 0.91, SILVER, 0.029, METAL); }, 1],
  tall: ['Tall Boots', 580, 'bold', [0x26232c, 0xff4f7e], (c) => { sneaker(c, 0x26232c, { high: 1, sole: 0x111014, lace: 0x26232c }); c.limbShell('shin', 0.06, 1.0, 0x26232c, 0.017, { rough: 0.35 }); c.limbShell('shin', 0.045, 0.1, 0xff4f7e, 0.021, { rough: 0.4, coverAt: 9 }); }, 1],
  greaves: ['Titan Greaves', 620, 'special', [0x55627a, GOLD], (c) => { sneaker(c, 0x3a4250, { high: 1, sole: 0x16181c, trim: GOLD }); c.limbShell('shin', 0.0, 1.0, 0x8c9ab4, 0.02, { metal: 0.75, rough: 0.3 }); for (const y of [0.0, 0.93]) c.limbShell('shin', y, y + 0.05, GOLD, 0.03, { ...METAL, coverAt: 9 }); }, 1],
};
const list = (o) => Object.entries(o).map(([id, [name, cost, kind, sw, build, flat]]) => ({ id, name, cost, kind, sw, build, flat: !!flat }));
export const WARDROBE = { f: { top: list(WT), bottom: list(WB), shoes: list(WS) }, m: { top: list(MT), bottom: list(MB), shoes: list(MS) } };
/** Complete outfits from Bowbrawl (men). */
export const SETS = { f: [], m: [] };
for (const o of Object.values(OUTFITS)) { const d = getCharacter(o.char), c = { ...d.palette, ...o.colors }; if (d.gender === 'm') SETS.m.push({ id: o.id, name: o.name, by: d.name, char: d.id, cost: Math.round((350 + o.price * 0.5) / 10) * 10, sw: [c.bust ?? c.top, c.bottom], outfit: o }); }
export const pieceOf = (g, slot, id) => WARDROBE[g][slot].find((p) => p.id === id) ?? WARDROBE[g][slot][0];
export const setOf = (g, id) => SETS[g].find((s) => s.id === id) ?? null;
