// Street looks every heroine can wear (owner: Characters specialist): common, free, no perk.
import * as THREE from 'three';
import { GOLD, METAL } from './kit.js';
import { ball, box, torus, tube, xf, tint } from '../parts.js';
import { shorts, bodice } from './fem.js';
import { sm, band } from './straps.js';
import { shell } from './shell.js';
import { sew, edges, deepV, SILVER, noise } from './dresses.js';

const BLACK = 0x17171c, VINYL = { rough: 0.13, metal: 0.08 }, DENIM = { rough: 0.85 }, SATIN = { rough: 0.32, metal: 0.05 };
const denim = (c) => (X, Y, Z) => tint(c, 0.86 + 0.26 * noise(X, Y, Z));

/** Pieces these looks share, on top of the dress kit. */
function tailor(ctx) {
  const t = sew(ctx), { P } = ctx.real, { x, y, z, ab, yn, d, H, arm, low, cloth, line, front } = t, f = (i) => sm((z(i) + 0.03) / 0.09), add = (b, g, c, o) => ctx.rig.add(b, g, c, { outline: 0, ...o });
  const neckline = (i) => Math.max(yn - 0.005 - y(i), (ab(i) - 0.07) * 0.8), cord = (b, pts, c, r = 0.003, o = {}) => add(b, tube(pts, r, r, pts.length * 5, 6), c, { rough: 0.5, ...o });
  return {
    ...t, f, add, cord, neckline,
    /** Cut-off shorts: top edge v, legs cut up at the sides (fs in front, bs behind: the seat stays covered). */
    hot(v, col, { fs = 0.62, bs = 0.3, hem, look = DENIM } = {}) {
      const e = (i) => y(i) + 0.168 - (bs + (fs - bs) * f(i)) * Math.max(0, ab(i) - 0.035); ctx.garment([e, (i) => v - y(i), low], 0.0115, col, { outline: 0, sub: 1, relax: 14, coverAt: 0.002, ...look });
      if (hem) ctx.garment([e, (i) => 0.009 - e(i), low], 0.0145, hem, { outline: 0, coverAt: 9, rough: 0.9 });
    },
    waistband(v, col, h = 0.03, inf = 0.016, look = DENIM) { ctx.garment([(i) => y(i) - v + h, (i) => v - y(i), low], inf, col, { outline: 0, coverAt: 9, relax: 30, ...look }); },
    button(v, col = GOLD, r = 0.011) { add('hips', ball(r, r, r * 0.5, 12).translate(0, H + v, front(0, v) + 0.02), col, METAL); },
    collar(col, look = VINYL, h = 0.05) { const lo = (i) => yn + 0.012 - 0.03 * sm((z(i) - 0.02) / 0.05) * Math.max(0, 1 - ab(i) / 0.045); cloth([(i) => y(i) - lo(i), (i) => yn + 0.012 + h - y(i), (i) => 0.1 - ab(i), arm], 0.013, col, { ...look, dome: undefined }); },
    ring(v, r = 0.018, col = SILVER, bone = 'spine') { add(bone, torus(r, r * 0.22, 24, 10).translate(0, H + v, front(0, v) + 0.022), col, METAL); },
    sleeves(col, from, to, look = {}, inf = 0.012) { if (from < 1) ctx.limbShell('upperArm', from, Math.min(1.03, to), col, inf, { outline: 0, ...look }); if (to > 1) ctx.limbShell('foreArm', -0.03, to - 1, col, inf, { outline: 0, ...look }); },
    boots(col, thigh, look = { rough: 0.4 }, from = 0) { ctx.limbShell('shin', from, 1.0, col, 0.014, look); if (thigh != null) ctx.limbShell('thigh', thigh, 1.03, col, 0.014, look); },
    /** Triangle cups on neck and rib cords. */
    cups(col, cordCol, look = {}, w = 0.076) {
      const e = -d * 0.08, yc = 0.35 + d * 0.4; ctx.triCups(col, { rough: 0.6, outline: 0, relax: 60, y: yc, w: w + e, h: 0.088 + e, at: 0.138, tip: 0.128, top: 1.64, low: 1.29, high: 1.68, inf: 0.0145, dome: t.dome, ...look });
      const y0 = yc + 0.066; for (const s of [1, -1]) line([...band((i) => s * x(i) - (0.13 - 0.07 * (y(i) - y0) / (yn + 0.02 - y0)), 0.004), (i) => y(i) - y0, (i) => yn + 0.025 - y(i), z, arm], cordCol);
      line([...band((i) => y(i) - (z(i) > 0 ? yc - 0.082 : yc - 0.1), 0.004), (i) => (z(i) > 0 ? 0.1 - 0 * ab(i) : 0.1), arm], cordCol, 0.0125); t.nape(cordCol);
    },
    /** Criss-cross cord between two edges: ex(v) = half width of the opening at height v. */
    lace(v0, v1, n, ex, col, r = 0.003) { const pt = (s, k) => { const v = v0 + (v1 - v0) * k / n, X = s * ex(v); return [X, H + v, front(X, v) + 0.021]; }; for (let k = 0; k < n; k++) for (const s of [1, -1]) { const a = pt(s, k), b = pt(-s, k + 1); cord('chest', [a, [0, (a[1] + b[1]) / 2, Math.max(a[2], b[2]) + s * 0.0015], b], col, r); } for (let k = 0; k <= n; k++) for (const s of [1, -1]) add('chest', torus(0.0055, 0.002, 10, 6).translate(...pt(s, k)), SILVER, METAL); },
    /** Fishnet from height v0 down to v1 on both legs. */
    net(v0, v1, col, turns = 0.9, m = 9, r = 0.0016) {
      const { SI, SW } = ctx.real, ids = [], twins = new Map(); for (let i = 0; i < P.length / 3; i++) if (ctx.armShare(i) < 0.05 && x(i) > 0.004 && y(i) < v0 + 0.04 && y(i) > v1 - 0.04) ids.push(i);
      const n = 34, K = 36, rows = []; for (let k = 0; k <= n; k++) { const v = v0 + (v1 - v0) * k / n, q = ids.filter((i) => Math.abs(y(i) - v) < 0.018); const xs = q.map(x), zs = q.map(z), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cz = (Math.max(...zs) + Math.min(...zs)) / 2, h = []; for (let a = 0; a < K; a++) { const u = a / K * 6.2832; let m = 0; for (const i of q) m = Math.max(m, (x(i) - cx) * Math.sin(u) + (z(i) - cz) * Math.cos(u)); h.push(m); } rows.push({ v, q, cx, cz, h }); }
      const D = { pos: [], nor: [], idx: [], si: [], sw: [] };
      for (const s of [1, -1]) for (const dir of [1, -1]) for (let j = 0; j < m; j++) { let prev = -1; for (let k = 0; k <= n; k++) {
        const R = rows[k], u = (j / m + dir * turns * k / n) * 6.2832, a = ((u / 6.2832 * K) % K + K) % K, a0 = Math.floor(a), rad = (R.h[a0 % K] * (1 - a + a0) + R.h[(a0 + 1) % K] * (a - a0)) * 0.995 + 0.003, X = R.cx + Math.sin(u) * rad, Z = R.cz + Math.cos(u) * rad; let b = R.q[0], bd = 9; for (const i of R.q) { const e = (x(i) - X) ** 2 + (z(i) - Z) ** 2; if (e < bd) { bd = e; b = i; } }
        const mb = s < 0 ? twin(b) : b; const at = D.pos.length / 3, nx = Math.sin(u) * s, nz = Math.cos(u);
        for (const [e, w] of [[-r, 0], [0, r], [r, 0]]) { D.pos.push(s * X + nz * s * e * dir * 0.7 + nx * w, H + R.v + e, Z + nz * w - nx * e * 0.7); D.nor.push(nx, 0, nz); for (let g = 0; g < 4; g++) { D.si.push(SI[mb * 4 + g]); D.sw.push(SW[mb * 4 + g] / 255); } }
        if (prev >= 0) for (const g of [0, 1]) { D.idx.push(prev + g, at + g, at + g + 1, prev + g, at + g + 1, prev + g + 1, at + g + 1, at + g, prev + g, prev + g + 1, at + g + 1, prev + g); } prev = at; } }
      ctx.rig.addSkinned(D, col, { rough: 0.7, outline: 0 });
      function twin(b) { let q = twins.get(b); if (q == null) { let e0 = 9; for (let i = 0; i < P.length / 3; i++) if (x(i) < 0) { const e = (x(i) + x(b)) ** 2 + (y(i) - y(b)) ** 2 + (z(i) - z(b)) ** 2; if (e < e0) { e0 = e; q = i; } } twins.set(b, q); } return q; }
    },
  };
}


/** Smooth mini skirt with a few slanting creases, over opaque briefs. cut(X, Y, Z): extra opening, kept where >= 0. */
function skirt(ctx, t, top, bot, col, look, crease = 0.5, cut) {
  const { y, ab, low } = t; ctx.garment([(i) => y(i) + 0.16 - 0.92 * Math.max(0, ab(i) - 0.035), (i) => top - 0.03 - y(i), low], 0.008, tint(col, 0.6), { rough: 0.5, outline: 0, coverAt: 0.002, relax: 12, sub: 1 });
  return shell(ctx, t, { top, bot, n: 56, slope: 0.9, arm: 0.05, hide: !cut, pad: (Y, u, k) => 0.015 + crease * (0.0045 * Math.sin(Y * 48 + u * 5 + 1.5 * Math.sin(u * 2)) + 0.003 * Math.sin(Y * 85 - u * 9)) * sm(k / 0.15) * sm((1 - k) / 0.15), layers: [{ F: (X, Y, Z) => [cut ? cut(X, Y, Z) : 1], col, look }, { F: (X, Y, Z) => [Y - top + 0.014, 1], col, lift: 0.002, look }] });
}
/** Long sleeves in two halves with a white stripe from shoulder to cuff. */
function racing(ctx, t, a, b, W, inf, look) {
  const { x, y, z, ab, H } = t, J = ctx.real.J, cx = J.upperArmL[0], cz = J.upperArmL[2], C = Math.cos(0.7), S = Math.sin(0.7), y0 = J.handL[1] - H + 0.012, f = (i) => (z(i) - cz) * C - (ab(i) - cx) * S, g = (i) => (ab(i) - cx) * C + (z(i) - cz) * S;
  const base = [(i) => y(i) - y0, (i) => (ctx.armShare(i) - 0.4 - 0.5 * sm((0.32 - y(i)) / 0.1)) * 0.12], o = { ...look, outline: 0, relax: 24, sub: 1 }; ctx.garment([...base, f], inf, a, { ...o, coverAt: 0.004 }); ctx.garment([...base, (i) => -f(i)], inf, b, { ...o, coverAt: 0.004 });
  ctx.garment([...base, ...band(f, 0.0075), g], inf + 0.003, W, { ...o, relax: 10, coverAt: 9 }); ctx.garment([(i) => y(i) - y0 + 0.002, (i) => y0 + 0.026 - y(i), base[1]], inf + 0.004, tint(b, 0.85), { ...o, relax: 0, coverAt: 9 });
}

/** Black denim playsuit unbuttoned to below the navel over a white bra and briefs. legs: 'garter' | 'long' | 'short' */
function playsuit(ctx, t, legs) {
  const { x, y, z, ab, yn, d, H, arm, low, cloth, front } = t, den = denim(0x24252b), seam = 0xb9bcc4, e = edges([[-0.075, -0.02, 0.5], [-0.045, 0, 0.5], [0.05, 0.04, 0.5], [0.18, 0.06, 0.5], [0.3, 0.078, 0.5], [0.38, 0.078, 0.5], [0.46, 0.07, 0.5], [yn, 0.062, 0.5]]), op = (i) => (z(i) > 0 ? ab(i) - e(y(i), 1) : 0.1);
  ctx.garment([(i) => y(i) + 0.16 - 1.1 * Math.max(0, ab(i) - 0.035), (i) => -0.02 - y(i), low], 0.0085, 0xf0eeea, { rough: 0.6, outline: 0, coverAt: 0.002, relax: 12, sub: 1 }); const yb = 0.275 + d * 0.4; cloth([(i) => y(i) - yb, (i) => ab(i) - 0.012 - 0.6 * (y(i) - yb), (i) => e(y(i), 1) + 0.022 - ab(i), z, arm], 0.012, 0xf0eeea, { rough: 0.6 }); ctx.garment([...band((i) => y(i) - yb, 0.005), (i) => e(y(i), 1) + 0.02 - ab(i), z, arm], 0.0135, 0xf0eeea, { rough: 0.5, outline: 0, coverAt: 9 });
  const long = legs === 'long', leg = legs === 'short' ? 0.23 : 0.168, hemF = long ? (i) => y(i) - (ctx.real.J.footL[1] - H) - 0.03 : legs === 'short' ? (i) => y(i) + leg : (i) => y(i) + 0.168 - (0.3 + 0.3 * t.f(i)) * Math.max(0, ab(i) - 0.035);
  cloth([hemF, (i) => 0.14 - y(i), op, low], 0.0165, den, { ...DENIM, dome: undefined, relax: 14, coverAt: 0.006 });
  cloth([(i) => y(i) - 0.12, t.neckline, (i) => yn + 0.015 - y(i), op, arm], 0.019, den, { ...DENIM });
  ctx.garment([(i) => y(i) + 0.07, (i) => yn - 0.02 - y(i), op, (i) => (z(i) > 0 ? 0.0085 - op(i) : -1), arm, low], 0.0215, tint(0x24252b, 1.5), { ...DENIM, outline: 0, coverAt: 9 });
  t.sleeves(den, -0.02, 0.58, DENIM, 0.017); t.sleeves(tint(0x24252b, 1.4), 0.5, 0.58, DENIM, 0.024);
  for (const v of [0.18, -0.05]) for (const s of v > 0 ? [1, -1] : [0]) { const X = s * (e(v, 1) + 0.016); t.add(v > 0 ? 'spine' : 'hips', torus(0.008, 0.003, 14, 8).translate(X, H + v, front(X, v) + 0.026), seam, METAL); }
  t.collar(SILVER, METAL, 0.022);
  if (legs === 'garter') { ctx.limbShell('shin', -0.05, 0.95, den, 0.015, DENIM); ctx.limbShell('thigh', 0.86, 1.03, den, 0.015, DENIM);
    const J = ctx.real.J, yk = J.shinL[1] - H + 0.05, X0 = 0.17, X1 = J.shinL[0]; for (const s of [1, -1]) { ctx.garment([...band((i) => s * x(i) - (X0 + (X1 - X0) * (-0.09 - y(i)) / (-0.09 - yk)), 0.02), (i) => -0.09 - y(i), (i) => y(i) - yk, (i) => z(i) - 0.0, low], 0.0135, den, { ...DENIM, outline: 0, coverAt: 9 }); } }
}

const LOOKS = {
  sheila: { name: 'Sheila', top: 0x86a2c4, trim: 0x15161b, wear(ctx, t) {
    const { x, y, z, ab, d, H, arm, front } = t, g = 0x2f9d78, hi = 0.415 + d * 0.35, fold = (X, Y, Z) => tint(g, 0.94 + 0.08 * Math.sin(Math.atan2(Y - H - 0.35 - d * 0.4, Math.abs(X) + 0.02) * 26));
    t.cloth([(i) => (z(i) > 0 ? y(i) - 0.25 - d * 0.6 + 0.03 * sm((ab(i) - 0.05) / 0.1) - 0.045 * sm((0.05 - ab(i)) / 0.05) : y(i) - 0.25), (i) => hi - 0.02 * sm((0.06 - ab(i)) / 0.06) - y(i), arm], 0.0125, fold, { rough: 0.8, relax: 90 });
    const Y = 0.355 + d * 0.4, Z = front(0, Y) + 0.03; t.add('chest', ball(0.017, 0.026, 0.014, 14).translate(0, H + Y, Z), g, { rough: 0.8 });
    for (const [s, l] of [[1, 0.17], [-1, 0.13]]) { const q = tube([[0, H + Y, Z], [s * 0.016, H + Y - l * 0.4, Z + 0.012], [s * 0.026, H + Y - l, Z + 0.004]], 0.011, 0.014, 14, 8); q.translate(0, 0, -Z).scale(1, 1, 0.3).translate(0, 0, Z); t.add('chest', q, tint(g, 0.9), { rough: 0.8 }); }
    t.sleeves(g, 0.16, 1.98, { rough: 0.8 }, 0.013);
    t.hot(0.135, denim(0x86a2c4), { fs: 0.78, bs: 0.34, hem: 0xd8e2ee }); t.waistband(0.14, denim(0x7f9cbf)); t.button(0.123, 0xc08a4a);
    ctx.garment([...band((i) => y(i) - 0.045 + 0.05 * t.f(i) * (1 - ab(i) / 0.25), 0.0055), t.low], 0.017, 0xc8ccd8, { ...METAL, outline: 0, coverAt: 9 }); } },
  silvana: { name: 'Silvana', top: 0xcc12a6, trim: 0x15161b, wear(ctx, t, c) {   // vinyl halter laced across an open front, plain vinyl mini
    const { x, y, z, ab, yn, d, H, arm, round } = t, V = { rough: 0.16, metal: 0.06 }, yb = 0.258 + d * 0.6, e = edges([[yb - 0.01, 0.012, 0.5], [yb + 0.03, 0.026, 0.5], [0.33 + d * 0.3, 0.054, 0.4], [0.39, 0.07, 0.31], [0.44, 0.073, 0.2], [0.48, 0.066, 0.145], [yn - 0.02, 0.052, 0.105], [yn + 0.03, 0.044, 0.085]]);
    t.cloth([(i) => ab(i) - e(y(i), 1), (i) => e(y(i), 2) - round(i), (i) => y(i) - yb, (i) => yn + 0.025 - y(i), (i) => z(i) + 0.03, arm], 0.0125, c, V);
    t.cloth([(i) => y(i) - yb + 0.02, (i) => yb + 0.012 - y(i), arm], 0.0145, c, { ...V, dome: undefined }); t.collar(c, V, 0.036);
    const f = t.front, vs = [yb + 0.035, 0.335 + d * 0.3, 0.4, 0.455, yn - 0.035], at = (s, v) => { const X = s * (e(v, 1) + 0.004); return [X, H + v, f(X, v) + 0.021]; };
    for (let k = 0; k < 4; k++) for (const s of [1, -1]) { const a = at(s, vs[k]), b = at(-s, vs[k + 1]), m = 0.5 * (a[2] + b[2]); t.cord('chest', [a, [0, (a[1] + b[1]) / 2, Math.max(m - 0.012, f(0, (a[1] + b[1]) / 2 - H) + 0.012) + s * 0.0015], b], BLACK, 0.0024); }
    for (const v of vs) for (const s of [1, -1]) { const p = at(s, v); t.add('chest', box(0.017, 0.015, 0.005, 0.002).translate(p[0] + s * 0.003, p[1], p[2] - 0.003), tint(c, 0.75), V); t.add('chest', torus(0.0042, 0.0016, 10, 6).translate(p[0] - s * 0.001, p[1], p[2] + 0.001), SILVER, METAL); }
    const Y = H + yb + 0.012, Z = f(0, yb + 0.012) + 0.024; for (const s of [1, -1]) { t.cord('chest', [[0, Y, Z], [s * 0.02, Y + 0.013, Z + 0.004], [s * 0.034, Y + 0.004, Z + 0.002], [s * 0.018, Y - 0.005, Z + 0.004], [0, Y, Z]], BLACK, 0.0022); t.cord('chest', [[0, Y, Z], [s * 0.014, Y - 0.025, Z + 0.006], [s * 0.026, Y - 0.056, Z + 0.002]], BLACK, 0.0022); }
    skirt(ctx, t, 0.015, -0.205, c, V, 0.32); } },
  strap: { name: 'Denim Strap', top: BLACK, trim: 0x15161b, wear(ctx, t) {
    const { y, z, ab, d, H, arm, low, front } = t; t.cups(0x26262c, 0x26262c); t.cloth([(i) => y(i) - 0.165 - 0.03 * sm(ab(i) / 0.15), (i) => 0.2 + 0.03 * sm(ab(i) / 0.15) - y(i), arm], 0.012, 0x26262c, { rough: 0.8, dome: undefined });
    t.briefs(BLACK, BLACK, { wf: 0.08, tf: -0.02 }); t.mini(-0.035, 0.13, denim(0x7d8fa6), { ...DENIM, under: BLACK }); t.waistband(-0.03, BLACK, 0.034, 0.024, { rough: 0.5 }); { const q = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.0126 : 0.028; q[k ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } t.add("hips", new THREE.ExtrudeGeometry(q, { depth: 0.004, bevelEnabled: false }).translate(0, H - 0.047, front(0, -0.047) + 0.03), SILVER, METAL); }
    for (const k of [0.32, 0.46, 0.6, 0.74, 0.88]) ctx.limbShell('upperArm', k, k + 0.055, BLACK, 0.01, { outline: 0, rough: 0.7 }); for (const k of [0.04, 0.2, 0.36, 0.52, 0.68, 0.84]) ctx.limbShell('foreArm', k, k + 0.07, BLACK, 0.01, { outline: 0, rough: 0.7 });
    ctx.limbShell('shin', 0.38, 1.0, 0x202024, 0.017, { rough: 0.45 }); for (const k of [-0.06, 0.08, 0.22]) ctx.limbShell('shin', k, k + 0.035, BLACK, 0.01, { outline: 0, rough: 0.7 }); ctx.navelRing?.(SILVER, 0xffffff); } },
  lemon: { name: 'Lemon String', top: 0xf4e21c, trim: 0xf4e21c, wear(ctx, t, c) { t.cups(c, c, { rough: 0.5 }); t.briefs(c, c, { wf: 0.085, tf: -0.02 }); ctx.navelRing?.(SILVER, 0xffffff); } },
  stars: { name: 'Star Tank', top: 0x1a1a1f, trim: 0x1a1a1f, wear(ctx, t) {   // sleeveless crew-neck tank falling from the bust, ties at the waist, black denim shorts
    const { x, y, z, ab, yn, d, H, arm, line, low } = t, W = 0xf6f5f2, M = { rough: 0.8 }, hem = 0.222 + d * 0.6, den = denim(0x2b2b31), seam = 0x5c5c66;
    t.cloth([(i) => y(i) - 0.408, (i) => Math.max(yn - 0.012 - y(i), (ab(i) - 0.066) * 0.8), (i) => yn + 0.012 - y(i), (i) => (0.4 - ctx.armShare(i)) * 0.12], 0.0135, W, { ...M, dome: undefined, coverAt: 0.012 });
    const S = shell(ctx, t, { top: 0.436, bot: hem, slope: 0.42, pad: (Y, u, k) => 0.0085 + 0.006 * sm(k / 0.25) + 0.0035 * sm((k - 0.5) / 0.4) * Math.sin(u * 17 + 2 * Math.sin(u * 5)), layers: [{ F: (X, Y, Z, u) => [Y - hem - 0.006 - 0.008 * Math.sin(u * 3 + 1)], col: W, look: M }] });
    for (const q of [-0.016, 0.016]) line([...band((i) => y(i) - hem + 0.03 - q * Math.sin(x(i) * 13), 0.0045), arm], W, 0.012);
    const put = (X0, v0, r, rot, hole) => { const K = 60, R = hole ? 3 : 5, r0 = hole ? 0.56 : 0, p = [], n = [], ix = []; for (let a = 0; a < K; a++) { const u = a / K * 10, k = Math.floor(u), rr = (j) => (j % 2 ? 0.46 : 1) * r, A = (j) => rot + Math.PI / 2 + j * Math.PI / 5, w = u - k, ex = Math.cos(A(k)) * rr(k) * (1 - w) + Math.cos(A(k + 1)) * rr(k + 1) * w, ey = Math.sin(A(k)) * rr(k) * (1 - w) + Math.sin(A(k + 1)) * rr(k + 1) * w;
      for (let j = 0; j <= R; j++) { const q = r0 + (1 - r0) * j / R, X = X0 + ex * q, v = v0 + ey * q; p.push(X, H + v, S.surf(X, v) + 0.004); n.push(0, 0, 1); if (j < R) { const i = a * (R + 1) + j, b = ((a + 1) % K) * (R + 1) + j; ix.push(i, i + 1, b, b, i + 1, b + 1); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); t.add('chest', g, 0x0c0c10, { rough: 0.7 }); };
    const m = 0.335 + d; put(0.078, m + 0.022, 0.06, 0.25, 1); put(0.0, m - 0.056, 0.052, -0.12, 1); put(0.108, m - 0.06, 0.034, 0.4, 0); put(0.155, m + 0.05, 0.036, -0.3, 0); put(0.012, m + 0.066, 0.025, 0.2, 1); put(0.05, m + 0.1, 0.011, 0, 0); put(0.1, m + 0.098, 0.016, 0.5, 0); put(-0.04, m + 0.018, 0.01, 0.3, 0); put(-0.085, m - 0.055, 0.015, 0.1, 0);
    const leg = -0.2, D = { ...DENIM, outline: 0 }, thin = (F, col = seam) => ctx.garment([...F, low], 0.0152, col, { ...D, coverAt: 9 }); ctx.garment([(i) => y(i) - leg, (i) => 0.02 - y(i), low], 0.0125, den, { ...D, relax: 14, sub: 1, coverAt: 0.004 });
    t.waistband(0.025, denim(0x33333a), 0.03); ctx.garment([(i) => y(i) - leg + 0.002, (i) => leg + 0.016 - y(i), low], 0.0155, denim(0x3a3a42), { ...D, coverAt: 9 });
    thin([...band((i) => y(i) + 0.008, 0.0012)]); thin([...band((i) => y(i) + 0.075 - 0.07 * sm((0.17 - ab(i)) / 0.09), 0.0016), z, (i) => ab(i) - 0.075]); thin([...band((i) => x(i) - 0.012, 0.0013), (i) => y(i) + 0.09, (i) => -0.008 - y(i), z]); thin([...band((i) => ab(i) - 0.1, 0.0013), (i) => -z(i), (i) => y(i) + 0.05, (i) => -0.008 - y(i)]);
    for (const X of [0.06, 0.15]) ctx.garment([...band((i) => ab(i) - X, 0.005), (i) => y(i) + 0.012, (i) => 0.029 - y(i), low], 0.021, 0x3a3a42, { ...D, coverAt: 9 }); t.button(0.011, 0xa8a8b2, 0.0085); for (const X of [0.082, -0.082]) t.add('hips', ball(0.0045, 0.0045, 0.003, 8).translate(X, H - 0.02, t.front(X, -0.02) + 0.018), 0xa8a8b2, METAL); ctx.navelRing?.(SILVER, 0xffffff); } },
  moto: { name: 'Pink Moto', top: 0x202024, trim: 0x15161b, wear(ctx, t) {   // boxy biker jacket worn open over a black turtleneck mini, fishnets, laced boots
    const { x, y, z, ab, yn, d, H, arm } = t, pink = 0xf08fbc, dark = 0x24242c, W = 0xf6f5f2, L = { rough: 0.45 }, J = ctx.real.J, yl = 0.3 + d * 0.7;
    skirt(ctx, t, 0.03, -0.215, BLACK, { rough: 0.8 }, 0.3); const op = (Y) => 0.062 + 0.04 * sm((0.42 - Y) / 0.4), under = (X, Y, Z) => (Z > 0 ? op(Y) + 0.035 - Math.abs(X) : 0.1);
    t.cloth([(i) => y(i) - 0.4, (i) => yn + 0.055 - y(i), arm], 0.0125, BLACK, { rough: 0.8, relax: 80, dome: undefined }); shell(ctx, t, { top: 0.43, bot: 0.0, slope: 0.9, pad: () => 0.0105, layers: [{ F: (X, Y, Z) => [under(X, Y, Z)], col: BLACK, look: { rough: 0.8 }, hide: false }] });
    const yk = (u) => yl + 0.05 * sm((Math.abs(u) - 0.7) / 0.9);
    t.cloth([(i) => y(i) - 0.4, t.neckline, (i) => yn + 0.018 - y(i), (i) => (z(i) > 0 ? ab(i) - op(y(i)) : 0.1), (i) => (0.52 - ctx.armShare(i)) * 0.12], 0.0245, pink, { ...L, dome: undefined, coverAt: 9 });
    shell(ctx, t, { top: 0.43, bot: 0.03, slope: 0.16, pad: (Y, u, k) => 0.019 + 0.012 * sm(k / 0.3) + 0.004 * sm((k - 0.4) / 0.5) * Math.sin(u * 9 + 1), hide: false, layers: [
      { F: (X, Y, Z, u) => [Y - yk(u), Z > 0 ? Math.abs(X) - op(Y) : 0.1], col: pink, look: L }, { F: (X, Y, Z, u) => [yk(u) - Y, Z > 0 ? Math.abs(X) - op(Y) : 0.1], col: dark, look: L }, { F: (X, Y, Z, u) => [0.0055 - Math.abs(Y - yk(u)), Z > 0 ? Math.abs(X) - op(Y) : 0.1], col: W, lift: 0.002, look: L },
      { F: (X, Y, Z) => [Y - 0.03, 0.058 - Y, Z > 0 ? Math.abs(X) - op(Y) + 0.012 : 0.1], col: tint(dark, 1.25), lift: 0.004, look: L }, { F: (X, Y, Z) => [Z, 0.004 - Math.abs(Math.abs(X) - op(Y) - 0.008), Y - 0.06], col: 0xb9bcc6, lift: 0.003, look: METAL } ] });
    racing(ctx, t, pink, dark, W, 0.022, L);
    ctx.garment([(i) => y(i) - yn + 0.012, (i) => yn + 0.034 - y(i), (i) => 0.11 - ab(i), (i) => (z(i) > 0 ? ab(i) - 0.045 : 0.1)], 0.027, pink, { ...L, outline: 0, coverAt: 9 });
    { const X = 0.062, v = yn - 0.01, Z = t.front(X, v) + 0.034; t.add('chest', xf(box(0.05, 0.024, 0.006, 0.003), [X - 0.012, H + v, Z]), tint(pink, 0.9), L); t.add('chest', ball(0.0055, 0.0055, 0.004, 10).translate(X - 0.028, H + v, Z + 0.004), SILVER, METAL); }
    { const X = 0.085, Z = t.front(X, 0.05) + 0.044; t.add('spine', xf(box(0.05, 0.022, 0.006, 0.003), [X, H + 0.045, Z]), tint(dark, 1.4), L); t.add('spine', ball(0.0055, 0.0055, 0.004, 10).translate(X - 0.016, H + 0.045, Z + 0.004), SILVER, METAL); }
    t.net(-0.19, J.shinL[1] - H - 0.1, 0x101014); t.boots(0x202024, null, { rough: 0.5 }, 0.12);
    const shin = (h) => { let m = -9, w = 0, c = 0; for (let i = 0; i < ctx.real.P.length / 3; i++) if (x(i) > 0) { const e = Math.abs(y(i) - h); if (e < 0.05 && Math.abs(x(i) - J.shinL[0]) < 0.03 && z(i) > 0) { const k = Math.exp(-((e / 0.02) ** 2)); if (z(i) > J.shinL[2] + 0.02) { w += k; c += k * z(i); m = 1; } } } return m > 0 ? c / w + 0.004 : 0.05; };
    const y0 = J.shinL[1] - H - 0.12, y1 = J.footL[1] - H + 0.05; for (const s of [1, -1]) for (let k = 0; k < 13; k++) { const v = y0 + (y1 - y0) * k / 13, w = y0 + (y1 - y0) * (k + 1) / 13, X = s * J.shinL[0], b = s > 0 ? 'shinL' : 'shinR', p = (e, h) => [X + e * 0.017, H + h, shin(h) + 0.0165]; for (const e of [1, -1]) t.cord(b, [p(e, v), p(-e, w)], 0x8c8c96, 0.0019); } } },
  astrid: { name: 'Astrid', top: 0xb5122f, trim: 0x15161b, wear(ctx, t, c) {   // plunging halter gathered in a ring, wrapped waist, cowl hanging from the ring round an open belly, low skirt with laced slits
    const { x, y, z, ab, yn, d, H, arm, round, low, front } = t, V = { rough: 0.24, metal: 0.05 }, yr = 0.215 + d * 0.5, e = edges([[yr - 0.01, 0.004, 0.03], [yr + 0.04, 0.016, 0.2], [0.29 + d * 0.5, 0.034, 0.31], [0.36, 0.056, 0.3], [0.42, 0.066, 0.23], [0.47, 0.066, 0.15], [yn - 0.02, 0.056, 0.105], [yn + 0.03, 0.05, 0.08]]);
    t.cloth([(i) => ab(i) - e(y(i), 1), (i) => e(y(i), 2) - round(i), (i) => y(i) - yr + 0.005, (i) => yn + 0.03 - y(i), (i) => z(i) + 0.03, arm], 0.0125, (X, Y) => tint(c, 0.95 + 0.07 * Math.sin(Math.atan2(Math.abs(X), Y - H - yr + 0.03) * 34) * sm((yr + 0.12 - Y + H) / 0.1)), V); t.nape(c);
    for (const o of [-1, 0, 1]) ctx.garment([...band((i) => y(i) - yr - o * 0.0135 * sm(ab(i) / 0.07) - 0.004 * Math.sin(ab(i) * 40 + o * 2), 0.0062), arm], 0.0165 + (o ? 0 : 0.003), tint(c, o ? 1 : 1.12), { ...V, outline: 0, coverAt: 9, relax: 20 });
    skirt(ctx, t, 0.0, -0.2, c, V, 0.55, (X, Y, Z) => (Z > 0 ? Math.max(Math.abs(Math.abs(X) - 0.115) - 0.002 - 0.02 * sm((-0.085 - Y) / 0.1), Y + 0.085) : 0.1));
    const cy = 0.095 + d * 0.2, rho = (X, Y) => Math.hypot(X / 0.056, (Y - cy) / (Y > cy ? yr - cy : 0.092));   // folds run round the opening
    shell(ctx, t, { top: yr + 0.004, bot: -0.1, n: 90, K: 300, slope: 0.12, hide: false, pad: (Y, u) => 0.02 + 0.0045 * sm((cy + 0.06 - Y) / 0.12) * Math.sin(rho(Math.sin(u) * 0.17, Y) * 11 + 14 * Math.sin(u) * (Y + 0.1)) + 0.002 * Math.sin(Math.abs(u) * 60), layers: [{ F: (X, Y, Z) => [Z, (rho(X, Y) - 1) * 0.05, (Y > cy ? 1.9 - 1.35 * ((Y - cy) / (yr - cy)) ** 1.6 - Math.abs(X) / 0.056 : 1.9 - Math.hypot(X / 0.056, (Y - cy) / 0.092)) * 0.05], col: c, look: V }] });
    t.ring(yr, 0.022, 0x5b5f69);
    for (const s of [1, -1]) { const X = s * 0.115, p = (q, v) => [X + q, H + v, front(X + q, v) + 0.03], b = s > 0 ? 'thighL' : 'thighR'; for (const [v, w] of [[-0.1, 0.008], [-0.125, 0.013], [-0.15, 0.018]]) for (const k of [1, -1]) t.cord(b, [p(-k * w, v), p(k * (w + 0.004), v - 0.025)], tint(c, 0.7), 0.0024);
      for (const [q, l] of [[-0.016, 0.13], [0.018, 0.16]]) { const a = p(q, -0.172); t.cord(b, [a, [a[0] + q * 0.4, a[1] - l * 0.5, a[2] + 0.012], [a[0] - q * 0.2, a[1] - l, a[2] + 0.004]], tint(c, 0.7), 0.0026); } } } },
  harness: { name: 'Night Harness', top: BLACK, trim: 0x15161b, wear(ctx, t) {   // ringed strap harness over a plain opaque band; high skirt of two panels held by buckled straps, open at the hips
    const { x, y, z, ab, yn, d, H, arm, low, front } = t, L = { rough: 0.3, metal: 0.05 }, yb = 0.345 + d * 0.4, strap = (F, h = 0.0175) => ctx.garment(F, h, BLACK, { ...L, outline: 0, coverAt: 9 }), ring = (X, v, r = 0.0115, bone = 'chest') => t.add(bone, torus(r, 0.003, 16, 8).translate(X, H + v, front(X, v) + 0.026), SILVER, METAL);
    // two opaque leather cups, each under a riveted cross of straps that hangs from the harness and a strap round the ribs
    const cx = 0.136, w = 0.082 - d * 0.16, h = 0.086 - d * 0.12, R = Math.SQRT1_2, p = (i) => t.round(i) - cx, q = (i) => y(i) - yb, core = (i) => (1 - (Math.abs(p(i) / w) ** 2.4 + Math.abs(q(i) / h) ** 2.4) ** (1 / 2.4)) * w, arms = (i, k, L) => { const u = (p(i) + q(i)) * R, v = (q(i) - p(i)) * R; return Math.max(Math.min(k - Math.abs(v), L - Math.abs(u)), Math.min(k - Math.abs(u), L - Math.abs(v))); };
    const cut = (i) => Math.max(core(i), arms(i, 0.021, 0.106 - d * 0.1)), side = (i) => z(i) - 0.045;   // opaque cloth a few shades darker than her skin, bound in black so it reads as a cup
    t.cloth([cut, side, arm], 0.0125, tint(ctx.C.skin, 0.84), { rough: 0.85, relax: 60 }); t.cloth([cut, (i) => 0.0055 - cut(i), side, arm], 0.0155, 0x0e0e12, { ...L, relax: 0, coverAt: 9 });
    t.cloth([(i) => arms(i, 0.0185, 0.104 - d * 0.1), (i) => z(i) - 0.045, arm], 0.0195, 0x0e0e12, { ...L, relax: 60, coverAt: 9 });
    for (const s of [1, -1]) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (const o of [0.009, -0.009]) { const X = cx + a * 0.064 + o * R, v = yb + b * 0.064 - o * R * a * b; if (X < 0.19) t.add('chest', ball(0.0042, 0.0042, 0.0034, 8).translate(s * X, H + v, front(s * X, v) + 0.025), SILVER, METAL); }
    strap([...band((i) => y(i) - yb + 0.079 - d * 0.5, 0.0075), arm]); t.collar(BLACK, L, 0.028);
    strap([...band(x, 0.0075), (i) => yn + 0.02 - y(i), (i) => y(i) - 0.15, z]); strap([...band((i) => y(i) - 0.45 + 0.35 * Math.max(0, ab(i) - 0.05) - d * 0.1, 0.0075), z, arm]);
    for (const s of [1, -1]) strap([...band((i) => s * x(i) - (0.06 + 0.105 * sm((yn - y(i)) / 0.13)), 0.0075), (i) => y(i) - 0.3, (i) => yn + 0.015 - y(i), z, arm]);
    for (const v of [yn - 0.03, 0.45 + d * 0.1, 0.24, 0.185]) ring(0, v, 0.011); ctx.limbShell('foreArm', 0.8, 0.94, BLACK, 0.015, L);
    const f = t.f; ctx.garment([(i) => y(i) + 0.165 - (0.92 + 1.2 * f(i)) * Math.max(0, ab(i) - 0.04), (i) => 0.0 - y(i), (i) => (z(i) > 0 ? 0.105 : 0.15) - ab(i), low], 0.0085, 0x1c1c22, { rough: 0.7, outline: 0, coverAt: 0.002, relax: 12, sub: 1 });
    const pw = (Y, Z = 1) => 0.108 + 0.052 * sm((0.02 - Z) / 0.06) + 0.25 * sm((Y - 0.045) / 0.05) - 0.012 * sm((-0.02 - Y) / 0.1), panel = (X, Y, Z) => pw(Y, Z) - Math.abs(X), hs = [-0.035, -0.155], K = { col: 0x22222a, look: L };
    const S = shell(ctx, t, { top: 0.17, bot: -0.2, n: 60, slope: 0.9, pad: (Y, u) => 0.015 + 0.0025 * Math.sin(Y * 60 + u * 3), hide: false, layers: [
      { F: (X, Y, Z, u) => [panel(X, Y, Z)], ...K }, { F: (X, Y, Z) => [0.006 - Math.abs(panel(X, Y, Z) - 0.004) * 1, 0.05 - Y], col: 0x3a3a44, lift: 0.0015, look: L }, { F: (X, Y) => [0.0014 - Math.abs(Y - 0.128)], col: 0x5a5a64, lift: 0.0015, look: L }, { F: (X, Y) => [Y - 0.13], col: 0x2a2a32, lift: 0.001, look: L },
      ...hs.map((v) => ({ F: (X, Y, Z) => [0.0145 - Math.abs(Y - v), Math.abs(X) - pw(Y, Z) + 0.03], col: 0x17171c, lift: 0.004, look: L })) ] });
    for (const v of hs) for (const s of [1, -1]) { const u = s * 1.0, q = S.at(u, v), b = v < -0.1 ? (s > 0 ? 'thighL' : 'thighR') : 'hips', pl = (gm, o = 0) => gm.translate(0, 0, 0.008 + o).rotateY(u).translate(q[0], H + v, q[2]);
      t.add(b, pl(new THREE.TorusGeometry(0.024, 0.0038, 4, 4).rotateZ(Math.PI / 4)), SILVER, METAL); t.add(b, pl(box(0.0045, 0.028, 0.004, 0.001), 0.004), SILVER, METAL); t.add(b, pl(box(0.011, 0.036, 0.007, 0.002).translate(s * 0.032, 0, 0.002)), 0x17171c, L); }
    ctx.limbShell('shin', 0.9, 0.95, BLACK, 0.012, { ...L, outline: 0 }); } },
  karma: { name: 'Karma Mini', top: 0x24242a, trim: 0x15161b, wear(ctx, t, c) {
    const { x, y, z, ab, yn, d, H, arm, line } = t, M = { rough: 0.5 }, e = edges([[0.0, -0.02, 0.5], [0.03, 0, 0.5], [0.2, 0.046, 0.5], [0.32, 0.066, 0.5], [0.42, 0.068, 0.5], [yn, 0.058, 0.5]]), b = (i) => ab(i) - 0.075 * sm((y(i) - 0.1) / 0.22), op = (i) => (z(i) > 0 ? ab(i) - e(y(i), 1) : b(i));
    t.mini(-0.025, 0.17, c, { ...M, under: c }); t.cloth([(i) => y(i) + 0.05, t.neckline, (i) => yn + 0.03 - y(i), op, arm], 0.0135, c, M);
    ctx.garment([(i) => y(i) - 0.03, (i) => yn + 0.02 - y(i), op, (i) => (z(i) > 0 ? 0.016 - op(i) : -1), arm], 0.0185, tint(c, 1.35), { ...M, outline: 0, coverAt: 9 }); t.sleeves(c, -0.02, 0.5, M, 0.016); t.sleeves(tint(c, 1.3), 0.43, 0.5, M, 0.022);
    for (const [v, q] of [[0.46, 0], [0.42, 1], [0.375, 0]]) line([...band((i) => y(i) - v - 6 * ab(i) ** 2 * 1.6, 0.0032), (i) => 0.074 - ab(i), z], q ? 0xf0eee8 : 0x101014, 0.01); } },
  shirt: { name: 'Open Shirt', top: 0x1c1c21, trim: 0x15161b, wear(ctx, t, c) {
    const { x, y, z, ab, yn, d, H, arm, front } = t, e = edges([[0.05, 0.03, 0.5], [0.09, 0.0, 0.5], [0.2 + d * 0.4, -0.004, 0.5], [0.25 + d * 0.4, 0.02, 0.5], [0.35, 0.062, 0.5], [0.43, 0.07, 0.5], [yn, 0.056, 0.5]]), op = (i) => (z(i) > 0 ? ab(i) - e(y(i), 1) : 0.1), M = { rough: 0.6 };
    t.hot(0.1, denim(0x5a5d66), { fs: 0.42, bs: 0.26, hem: 0xb8bac2 }); t.cloth([(i) => y(i) - 0.075 + 0.03 * sm((0.08 - ab(i)) / 0.08), t.neckline, (i) => yn + 0.03 - y(i), op, arm], 0.0145, c, M);
    ctx.garment([(i) => y(i) - 0.27 - d * 0.4, (i) => yn + 0.035 - y(i), op, (i) => (z(i) > 0 ? 0.02 - op(i) : -1), arm], 0.0205, tint(c, 1.4), { ...M, outline: 0, coverAt: 9 }); t.sleeves(c, -0.02, 0.5, M, 0.016);
    for (const v of [0.12, 0.17, 0.215 + d * 0.4]) t.add('spine', ball(0.007, 0.007, 0.004, 10).translate(0.004, H + v, front(0, v) + 0.02), 0xe8e4da, { rough: 0.4 }); t.boots(0x202024, 0.55, { rough: 0.75 }); } },
  mercury: { name: 'Mercury Body', top: 0xc9ccd4, trim: 0x8a8d96, wear(ctx, t) {
    const { x, y, z, ab, yn, d, H, arm, round, low } = t, S = { rough: 0.3, metal: 0.35 }, sil = (X, Y) => tint(0xc9ccd4, 0.95 + 0.06 * Math.sin(Math.abs(X) * 140 + Y * 30)), e = edges([[0.13, 0.1, 0.24], [0.2 + d * 0.3, 0.082, 0.24], [0.3 + d * 0.2, 0.05, 0.3], [0.38, 0.044, 0.28], [0.44, 0.03, 0.19], [0.475, 0, 0.14], [yn, -0.05, 0.1], [yn + 0.03, -0.05, 0.09]]);
    const eg = (i) => y(i) + 0.168 - (0.3 + 0.62 * t.f(i)) * Math.max(0, ab(i) - 0.035), top = (i) => (z(i) > 0 ? 0.045 + 0.13 * sm((ab(i) - 0.03) / 0.12) : 0.02 + 0.13 * sm((ab(i) - 0.08) / 0.1));
    t.cloth([eg, (i) => top(i) - y(i), low], 0.011, 0x24242a, { rough: 0.5, dome: undefined, relax: 20, coverAt: 0.002 });
    t.cloth([(i) => ab(i) - e(y(i), 1), (i) => e(y(i), 2) - round(i), (i) => y(i) - 0.13, (i) => yn + 0.025 - y(i), (i) => z(i) + 0.03, arm], 0.0135, sil, S); t.collar(0xc9ccd4, S, 0.035); ctx.limbShell('shin', 0.9, 0.96, 0xc9ccd4, 0.012, S); } },
  satin: { name: 'Satin Crop', top: 0x1a1a20, trim: 0x15161b, wear(ctx, t, c) {
    const { x, y, z, ab, yn, d, arm, round } = t, e = edges([[0.2, -0.05, 0.5], [0.36, -0.05, 0.5], [0.42, -0.05, 0.24], [0.48, -0.05, 0.15], [yn - 0.02, -0.05, 0.1], [yn + 0.03, -0.05, 0.085]]);
    t.hang(() => t.cloth([(i) => y(i) - 0.205 - d * 0.5, (i) => e(y(i), 2) - round(i), (i) => yn + 0.02 - y(i), (i) => (z(i) > 0 ? 0.1 : 0.36 - y(i)), arm], 0.0145, c, { ...SATIN, relax: 90 }), 0.008); t.collar(c, SATIN, 0.04);
    t.hot(0.13, denim(0xa6bfd8), { fs: 0.42, bs: 0.26, hem: 0xe4ecf4 }); t.waistband(0.135, denim(0x9cb8d4)); t.button(0.119, 0xb0b4bc, 0.009); } },
  racer: { name: 'Racer Red', top: 0x202024, trim: 0x15161b, wear(ctx, t) {   // zipped biker jacket: red yoke and sleeves, grey body arched over the bust with white piping
    const { x, y, z, ab, yn, d, H, arm } = t, red = 0xa0142f, gray = 0x8b8b96, W = 0xf4f2ee, L = { rough: 0.6 };
    skirt(ctx, t, 0.03, -0.185, BLACK, { rough: 0.8 }, 0.3);
    t.cloth([(i) => y(i) - 0.4, (i) => yn + 0.01 - y(i), (i) => (0.52 - ctx.armShare(i)) * 0.12], 0.0165, red, { ...L, dome: undefined, coverAt: 0.012 });
    const ax = (X) => Math.min(1, Math.abs(X) / 0.2), arch = (X, Z) => 0.3 + (0.135 + d * 0.3) * (1 - ax(X) ** 3.2) * sm((Z + 0.04) / 0.05), F = (X, Y, Z) => (arch(X, Z) - Y) / Math.hypot(1, Z > -0.02 && ax(X) < 1 ? 2.1 * ax(X) ** 2.2 : 0);
    shell(ctx, t, { top: 0.436, bot: -0.012, n: 64, slope: 0.8, pad: (Y, u, k) => 0.012 + 0.008 * sm(k / 0.25) + 0.0035 * sm((k - 0.45) / 0.4) * Math.sin(u * 7 + Y * 22) * sm(Math.abs(u) / 0.4), layers: [
      { F: (X, Y, Z) => [-F(X, Y, Z)], col: red, look: L, hide: false }, { F: (X, Y, Z) => [F(X, Y, Z)], col: gray, look: L }, { F: (X, Y, Z) => [0.0055 - Math.abs(F(X, Y, Z))], col: W, lift: 0.0025, look: L },
      { F: (X, Y, Z) => [Z, 0.0035 - Math.abs(X), Y - 0.03], col: 0xb9bcc6, lift: 0.003, look: METAL }, { F: (X, Y, Z) => [Z, 0.0085 - Math.abs(X), Y - 0.03], col: tint(gray, 0.7), lift: 0.0015, look: L },
      { F: (X, Y, Z) => [Z, 0.0014 - Math.abs(Math.abs(X) - 0.075 - 0.06 * sm((Y - 0.2) / 0.2)), F(X, Y, Z) - 0.006, Y - 0.03], col: tint(gray, 0.6), lift: 0.0015, look: L }, { F: (X, Y) => [Y + 0.012, 0.028 - Y], col: tint(gray, 0.86), lift: 0.005, look: L } ] });
    { const Z = t.front(0, 0.01) + 0.034; t.add('spine', xf(box(0.062, 0.026, 0.006, 0.004), [0.012, H + 0.008, Z]), tint(gray, 0.7), L); t.add('spine', ball(0.0065, 0.0065, 0.004, 12).translate(-0.008, H + 0.008, Z + 0.004), SILVER, METAL); }
    ctx.garment([(i) => y(i) - yn + 0.008, (i) => yn + 0.052 - y(i), (i) => 0.11 - ab(i)], 0.0185, red, { ...L, outline: 0, coverAt: 0.012 }); ctx.garment([...band(x, 0.0035), (i) => y(i) - 0.4, (i) => yn + 0.05 - y(i), z], 0.0215, 0xb9bcc6, { ...METAL, outline: 0, coverAt: 9 });
    { const v = yn + 0.022, Z = t.front(0, v) + 0.026; t.add('neck', xf(box(0.044, 0.02, 0.006, 0.003), [0.006, H + v, Z]), tint(red, 0.8), L); t.add('neck', ball(0.005, 0.005, 0.0035, 10).translate(-0.006, H + v, Z + 0.004), SILVER, METAL); }
    racing(ctx, t, red, red, W, 0.016, L); t.boots(0x202024, 0.5, { rough: 0.8 }); } },
  garter: { name: 'Playsuit Garter', top: 0x202024, trim: 0x15161b, wear: (ctx, t) => playsuit(ctx, t, 'garter') },
  jeans: { name: 'Playsuit Long', top: 0x202024, trim: 0x15161b, wear: (ctx, t) => playsuit(ctx, t, 'long') },
  romper: { name: 'Playsuit Short', top: 0x202024, trim: 0x15161b, wear: (ctx, t) => playsuit(ctx, t, 'short') },
  catsuit: { name: 'Ring Catsuit', top: 0x18181d, trim: 0x15161b, wear(ctx, t, c) {   // halter top joined to the legs by a ring in front and behind, open down the middle and at the sides, over opaque briefs of its own
    const { x, y, z, ab, yn, d, H, arm, round, low, line } = t, yr = 0.15, foot = ctx.real.J.footL[1] - H, e = edges([[yr - 0.01, -0.004, 0.022], [0.21 + d * 0.3, 0.02, 0.1], [0.25 + d * 0.4, 0.034, 0.26], [0.33 + d * 0.2, 0.062, 0.3], [0.4, 0.072, 0.26], [0.46, 0.068, 0.15], [yn - 0.02, 0.054, 0.09], [yn + 0.03, 0.05, 0.075]]);
    ctx.garment([(i) => y(i) + 0.168 - (0.92 + 0.3 * t.f(i)) * Math.max(0, ab(i) - 0.035), (i) => (z(i) > 0 ? -0.045 : 0.0) - y(i), low], 0.0085, 0x34343c, { rough: 0.7, outline: 0, coverAt: 0.002, relax: 12, sub: 1 }); t.collar(c, VINYL, 0.04);
    t.cloth([(i) => ab(i) - e(y(i), 1), (i) => e(y(i), 2) - round(i), (i) => y(i) - yr + 0.005, (i) => yn + 0.03 - y(i), (i) => z(i) + 0.03, arm], 0.0125, c, VINYL); t.cloth([(i) => y(i) - 0.235 - d * 0.5, (i) => 0.268 + d * 0.5 - y(i), arm], 0.0115, c, { ...VINYL, dome: undefined });
    const gap = (i) => { const v = (yr - 0.012 - y(i)) / 0.29; return v <= 0 || v >= 1 ? -0.002 : (z(i) > 0 ? 0.05 : 0.042) * Math.sin(Math.PI * v ** 0.75) ** 0.8; }, out = (i) => 0.022 + 0.28 * sm((yr - y(i)) / 0.17);
    t.cloth([(i) => y(i) - foot - 0.03, (i) => yr - y(i), (i) => (y(i) > -0.15 ? ab(i) - gap(i) : 0.1), low, (i) => out(i) - ab(i)], 0.0145, c, { ...VINYL, dome: undefined, relax: 20 });
    ctx.garment([...band((i) => ab(i) - 0.008 - 0.7 * (y(i) - yr), 0.009), (i) => y(i) - yr, (i) => 0.26 + d * 0.5 - y(i), (i) => -z(i), arm], 0.0125, c, { ...VINYL, outline: 0, coverAt: 9 });
    t.ring(yr, 0.017, 0xb8b09a); let zb = 9; for (let i = 0; i < ctx.real.P.length / 3; i++) if (ab(i) < 0.02 && Math.abs(y(i) - yr) < 0.02) zb = Math.min(zb, z(i)); t.add('spine', torus(0.017, 0.0037, 24, 10).translate(0, H + yr, zb - 0.02), 0xb8b09a, METAL); } },
};
export const lookSets = (char) => Object.fromEntries(Object.entries(LOOKS).map(([key, D]) => { const id = `${char}_${key}`; return [id, {
  id, char, name: D.name, type: 'leathers', price: 0, perkText: 'No perk', mods: {},
  colors: { top: D.top, bottom: D.top, boots: D.top, lowShoe: 1, heel: D.trim, trim: D.trim },
  bow: { wood: D.top, trim: GOLD, grip: D.trim, gem: 0xffffff },
  build(ctx) { const { C } = ctx; if (ctx.real) D.wear(ctx, tailor(ctx), C.top); else { bodice(ctx, 1.2, 1.6, C.top, C.trim, { lace: false }); shorts(ctx, C.bottom, 0.15, { top: 1.22 }); } },
}]; }));
