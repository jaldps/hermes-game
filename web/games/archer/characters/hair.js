// Hair built from many tapered locks over a fitted scalp cap (owner: Characters specialist). Strand detail is in the shader.
import * as THREE from 'three';
import { scalp } from './realbody.js';
import { tint, mix } from './parts.js';

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rnd = (s) => { let a = s | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** Flattened, tapered tube along pts; width faces outward from `c` (head axis). */
function lock(ctx, pts, w, th, color, tail = 0.15, o = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n = o.n ?? 10, m = o.m ?? 5, c = o.c ?? [0, ctx.real.H.cz];
  const pos = [], idx = [], fx = [], si = [], sw = [], P = new THREE.Vector3(), T = new THREE.Vector3(), O = new THREE.Vector3(), W = new THREE.Vector3(), J = ctx.real.J, seed = Math.floor((pts[0][0] * 91 + pts[1][2] * 57 + pts[2][0] * 33) * 10);
  for (let i = 0; i <= n; i++) {
    const t = i / n; curve.getPoint(t, P); curve.getTangent(t, T); O.set(P.x - c[0], o.up ? 0.12 : 0.02, P.z - c[1]); O.addScaledVector(T, -O.dot(T)).normalize(); W.crossVectors(T, O).normalize();
    const k = Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.6)) * (1 - (1 - tail) * sm(0.7, 1, t)), hw = o.bind ? null : sm(J.neck[1] + 0.12, J.neck[1] - 0.12, P.y);
    for (let j = 0; j <= m; j++) { const a = j / m * Math.PI * 2, x = Math.cos(a) * w * k, y = Math.sin(a) * th * k; pos.push(P.x + W.x * x + O.x * y, P.y + W.y * x + O.y * y, P.z + W.z * x + O.z * y); fx.push(4, Math.cos(a) * 0.5 + seed); si.push(5, o.bind === 'head' ? 5 : 3, 0, 0); sw.push(1 - (hw ?? 0), hw ?? 0, 0, 0); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  ctx.rig.addSkinned({ pos, nor: g.attributes.normal.array, idx, si, sw }, color, { rough: o.rough ?? 0.34, fx: new Float32Array(fx), out: new Float32Array(pos.length / 3).fill(0) });
}
/** Scalp cap following a real hairline. hl: front hairline height (0 = eyes, 1 = crown). */
function cap(ctx, color, hl = 0.62, inf = 0.012, side = 0.02) {
  const { P, H } = ctx.real, h = H.top - H.cy;
  ctx.garment((i) => {
    if (scalp.headW[i] < 0.5) return -1; const x = P[i * 3], v = (P[i * 3 + 1] - H.cy) / h, w = (P[i * 3 + 2] - H.cz) / H.hd;
    const ear = Math.abs(x) > H.hw * 1.0 && v < 0.12 ? -1 : 1, line = w > 0.35 ? side + (hl - side) * sm(0.35, 0.8, w) : w > -0.1 ? side : side - 0.95 * sm(-0.1, -0.6, w);
    return ear < 0 ? -1 : (v - line) * h;
  }, inf, color, { cut: false, smooth: 2, rough: 0.4, kind: 4, outline: 0 });
}

/** Long loose hair. len: how far below the eyes it falls; vol: extra width; wave: curl amplitude. */
function mane(ctx, o) {
  const { H, J } = ctx.real, { C } = ctx, r = rnd(o.seed ?? 7), hh = H.top - H.cy, shY = J.upperArmL[1], back = ctx.real.rows.reduce((a, b) => Math.min(a, b[3] - b[2]), 0);
  for (let L = 0; L < 3; L++) for (let i = 0; i < o.n; i++) {
    const s = i % 2 ? 1 : -1, u = (Math.floor(i / 2) + r() * 0.7) / (o.n / 2), a = (o.open + (180 - o.open) * u) * Math.PI / 180, sn = Math.sin(a) * s, cs = Math.cos(a), front = Math.max(0, cs);
    const vol = o.vol * (0.55 + 0.3 * L + 0.25 * r()), len = o.len * (0.86 + 0.2 * r()) * (1 - 0.12 * L) * (cs > 0.2 ? 0.8 : 1), ph = r() * 6.28, wv = (k) => o.wave * Math.sin(ph + k * 3.1);
    const ex = H.hw + 0.012 + vol * 0.7, ez = H.hd + 0.012 + vol * 0.6, yE = H.cy - 0.1, endY = H.cy - len;
    const pts = [[o.part * 0.04 + s * 0.006, H.top + 0.008 + L * o.vol * 0.35, H.cz + H.hd * (0.62 * cs + 0.05)], [sn * ex * 0.66 + o.part * 0.01, H.top - hh * 0.12 + vol * 0.55, H.cz + cs * ez * 0.68], [sn * ex, H.cy + hh * 0.28 + vol * 0.12, H.cz + cs * ez * (cs > 0 ? 0.86 : 1)], [sn * (ex + vol * 0.35) + wv(0) * 0.5, yE, H.cz + cs * ez * (cs > 0 ? 0.8 : 1.05)]];
    const spread = 0.1 + vol * 1.0, zB = Math.min(back - 0.03, -0.12) - vol * 0.35, K = 5;
    for (let k = 1; k <= K; k++) { const t = k / K, y = yE + (endY - yE) * t; if (endY > yE - 0.05 && k > 1) break;
      const zF = 0.13 + 0.06 * Math.sin(t * 3), zT = cs > 0.2 ? zF : zB * (0.75 + 0.35 * t) + (1 + cs) * 0.03; pts.push([sn * (ex + spread * 0.6 * Math.sin(Math.min(1, t * 1.5) * 1.6)) * (cs > 0.2 ? 0.95 : 1) + wv(k), y, (H.cz + cs * ez) * (1 - Math.min(1, t * 2.2)) + zT * Math.min(1, t * 2.2) + o.wave * 0.7 * Math.cos(ph + k * 3.1)]); }
    const c = mix(C.hair, C.hair2, r() * (0.35 + 0.35 * L)); lock(ctx, pts, 0.034 + 0.018 * r(), 0.0065, i % 17 === 3 && C.streak ? C.streak : tint(c, 0.86 + 0.28 * r()), o.tail ?? 0.25, { n: 15 });
  }
  // swept fringe
  for (let i = 0; i < (o.fringe ?? 0); i++) { const t = i / (o.fringe - 1), x1 = H.hw * (1.0 - 1.75 * t);
    lock(ctx, [[o.part * 0.045, H.top + 0.012, H.cz + H.hd * 0.35], [o.part * 0.03 + x1 * 0.45, H.top - hh * 0.05 + o.vol * 0.4, H.cz + H.hd * 0.86], [x1 * 0.92, H.cy + hh * (0.55 - 0.12 * Math.abs(x1 / H.hw)), H.cz + H.hd * (1.12 - 0.42 * (x1 / H.hw) ** 2)], [x1 * 1.16, H.cy + hh * (0.34 - 0.45 * Math.abs(x1 / H.hw)), H.cz + H.hd * (1.12 - 0.62 * (x1 / H.hw) ** 2)]], 0.019, 0.006, tint(mix(C.hair, C.hair2, 0.3 + 0.4 * r()), 0.95 + 0.15 * r()), 0.12, { bind: 'head' }); }
}
function spikes(ctx, n, len, lift, w = 0.022, seed = 3) {
  const { H } = ctx.real, { C } = ctx, r = rnd(seed);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, e = Math.sqrt(r()) * 1.25, sx = Math.sin(e) * Math.sin(a), cz = Math.sin(e) * Math.cos(a), cy = Math.cos(e); if (cz > 0.72 || (cy < 0.45 && cz > 0.2)) continue;
    const p = [sx * H.hw, H.cy + 0.02 + cy * (H.top - H.cy - 0.02), H.cz + cz * H.hd], l = len * (0.7 + 0.6 * r()), d = [sx * 0.7, cy * lift + 0.12, cz * 0.5 - 0.45 + (cz > 0.3 ? 0.9 : 0)];
    lock(ctx, [p, [p[0] + d[0] * l * 0.4, p[1] + d[1] * l * 0.6, p[2] + d[2] * l * 0.4], [p[0] + d[0] * l, p[1] + d[1] * l * 0.8, p[2] + d[2] * l]], w, w * 0.45, tint(mix(C.hair, C.hair2, r() * 0.7), 0.9 + 0.2 * r()), 0.08, { bind: 'head', n: 3, m: 3, up: true }); }
}
/** High ponytail: hair combed back into a gold ring, long tail down the back. */
function pony(ctx, o) {
  const { H } = ctx.real, { C } = ctx, r = rnd(o.seed), hh = H.top - H.cy; cap(ctx, mix(C.hair, C.hair2, 0.45), o.hl, 0.013);
  const rt = [0, H.top + 0.005, H.cz - H.hd * 0.62];
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; const p = [Math.sin(a) * H.hw * 1.02, H.cy + hh * (0.3 + 0.32 * Math.max(0, Math.cos(a))), H.cz + Math.cos(a) * H.hd * (Math.cos(a) > 0 ? 0.93 : 1)]; lock(ctx, [p, [p[0] * 0.8, (p[1] + H.top) / 2 + hh * 0.22, p[2] * 0.6 + rt[2] * 0.4], rt], 0.026, 0.007, tint(mix(C.hair, C.hair2, r() * 0.7), 0.9 + 0.2 * r()), 0.6, { bind: 'head', n: 9 }); }
  for (let i = 0; i < 60; i++) { const a = r() * 6.28, q = Math.sqrt(r()), dx = Math.sin(a) * q * 0.13, dz = Math.cos(a) * q * 0.075, l = o.len * (0.76 + 0.24 * r()), ph = r() * 6; lock(ctx, [rt, [dx * 0.5, rt[1] + 0.07 + 0.03 * r(), rt[2] - 0.08 + dz * 0.4], [dx * 1.1, H.cy, rt[2] - 0.17 + dz], [dx * 1.2 + o.wave * Math.sin(ph), H.cy - l * 0.45, rt[2] - 0.17 + dz], [dx * 0.9 + o.wave * Math.sin(ph + 3), H.cy - l * 0.8, rt[2] - 0.14 + dz], [dx * 0.6, H.cy - l, rt[2] - 0.17 + dz]], 0.031, 0.007, tint(mix(C.hair, C.hair2, r()), 0.88 + 0.25 * r()), o.tail, { n: 14, c: [0, rt[2] - 0.1] }); }
  if (o.wisps) for (const s of [1, -1]) lock(ctx, [[s * 0.05, H.top - hh * 0.12, H.cz + H.hd * 0.8], [s * H.hw * 0.86, H.cy + hh * 0.4, H.cz + H.hd * 0.86], [s * H.hw * 1.12, H.cy - 0.05, H.cz + H.hd * 0.55], [s * H.hw * 1.0, H.cy - 0.17, H.cz + H.hd * 0.62]], 0.011, 0.005, C.hair2, 0.1, { bind: 'head' });
  const g = new THREE.TorusGeometry(0.036, 0.014, 8, 18).rotateX(0.9).translate(rt[0], rt[1] + 0.03, rt[2] - 0.03); ctx.rig.add('head', g, C.gold, { metal: 0.9, rough: 0.25 });
}
const STYLE = {
  vela(ctx) { cap(ctx, ctx.C.hair, 0.66, 0.02); mane(ctx, { n: 56, len: 0.82, vol: 0.085, wave: 0.028, open: 62, part: 1, fringe: 12, seed: 5 }); },
  straight(ctx) { cap(ctx, ctx.C.hair, 0.62, 0.016); mane(ctx, { n: 64, len: 1.12, vol: 0.05, wave: 0.0025, open: 56, part: 0.6, fringe: 0, seed: 17, tail: 0.55 }); },
  highpony(ctx) { pony(ctx, { len: 1.25, wave: 0.004, seed: 23, hl: 0.55, tail: 0.45 }); },
  nyx(ctx) { cap(ctx, ctx.C.hair, 0.66, 0.02); mane(ctx, { n: 56, len: 1.05, vol: 0.06, wave: 0.008, open: 66, part: -1, fringe: 14, seed: 11, tail: 0.4 }); },
  gothpony(ctx) { pony(ctx, { len: 1.05, wave: 0.016, seed: 29, hl: 0.5, tail: 0.35, wisps: true }); },
  winepony(ctx) { pony(ctx, { len: 0.74, wave: 0.016, seed: 29, hl: 0.5, tail: 0.35, wisps: true }); },   // same high ponytail, waist length
  sahra(ctx) { pony(ctx, { len: 0.97, wave: 0.03, seed: 21, hl: 0.5, tail: 0.2, wisps: true }); },
  brock(ctx) { cap(ctx, ctx.C.hair, 0.64, 0.006, 0.12); if (!ctx.C.hatOn) spikes(ctx, 420, 0.05, 0.7, 0.008, 4); },
  kaito(ctx) { cap(ctx, ctx.C.hair, 0.55, 0.01, 0.02); if (!ctx.C.hatOn) spikes(ctx, 420, 0.11, 0.5, 0.0095, 9); },
  bjorn(ctx) {
    const { H } = ctx.real, { C } = ctx, r = rnd(31), chin = H.cy - 0.135; cap(ctx, C.hair, 0.6, 0.012);
    mane(ctx, { n: 20, len: 0.4, vol: 0.03, wave: 0.012, open: 88, part: 0, fringe: 0, seed: 8 });
    for (let L = 0; L < 3; L++) for (let i = 0; i < 34; i++) { const t = i / 33 * 2 - 1, a = t * 1.35, l = (0.2 - 0.09 * Math.abs(t)) * (0.8 + 0.35 * r()) - L * 0.02, x = Math.sin(a) * H.hw * 0.86, z0 = H.cz + Math.cos(a) * H.hd * 0.98 + 0.012 * L, y0 = chin + 0.02 + 0.105 * Math.abs(t) ** 1.6 + L * 0.012; lock(ctx, [[x, y0, z0 - 0.02], [x * 1.05, y0 - l * 0.35, z0 + 0.022], [x * 0.8, y0 - l * 0.75, z0 + 0.02], [x * 0.45, y0 - l, z0 + 0.005]], 0.012, 0.007, tint(mix(C.hair, C.hair2, r()), 0.85 + 0.25 * r()), 0.12, { bind: 'head', n: 6, rough: 0.6 }); }
    for (const s of [1, -1]) for (let k = 0; k < 3; k++) lock(ctx, [[s * 0.004, H.cy - 0.072 - k * 0.003, H.zf + 0.012], [s * 0.035, H.cy - 0.078 - k * 0.004, H.zf + 0.012], [s * 0.066, H.cy - 0.11 - k * 0.006, H.zf - 0.018], [s * 0.075, H.cy - 0.17, H.zf - 0.03]], 0.012, 0.009, k % 2 ? C.hair : C.hair2, 0.1, { bind: 'head', n: 6, rough: 0.6 });
  },
};
export { lock, cap, mane, spikes, pony };
export function buildHair(ctx, style) { STYLE[style ?? ctx.def.id]?.(ctx); }
