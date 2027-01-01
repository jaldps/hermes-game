// The photographic parts of a rider: the skin's texture coordinates and the hair models (both baked by tools/body/Look.java).
import { scalp } from './base/realbody.js';
import { tint, mix } from './base/parts.js';

const get = (n) => fetch(new URL('./' + n, import.meta.url)), [sb, hb, META] = await Promise.all([get('skin.bin').then((r) => r.arrayBuffer()), get('hair.bin').then((r) => r.arrayBuffer()), get('hair.json').then((r) => r.json())]);
const [M, TN] = new Uint32Array(sb, 0, 2), SRC = new Uint16Array(sb, 8, M), UV = new Uint16Array(sb, 8 + M * 2, M * 2), TRI = new Uint16Array(sb, 8 + M * 6, TN * 3);

/** Skin has one point per place on the body; its picture has seams, where a point is needed once per side. */
export function unfold(d, o) {
  const pick = (a, n, T) => { const r = new T(M * n); for (let i = 0; i < M; i++) for (let c = 0; c < n; c++) r[i * n + c] = a[SRC[i] * n + c]; return r; }, idx = new Uint32Array(d.idx.length), T = scalp.TRI;
  for (let i = 0, t = 0; i < idx.length; i += 3) { while (T[t] !== d.idx[i] || T[t + 1] !== d.idx[i + 1] || T[t + 2] !== d.idx[i + 2]) t += 3; for (let c = 0; c < 3; c++) idx[i + c] = TRI[t + c]; t += 3; }
  return { d: { ...d, idx, pos: pick(d.pos, 3, Float32Array), nor: pick(d.nor, 3, Float32Array), si: pick(d.si, 4, Uint16Array), sw: pick(d.sw, 4, Float32Array), uv: Float32Array.from(UV, (v) => v / 65535) }, o: { ...o, fx: pick(o.fx, 2, Float32Array), out: pick(o.out, 1, Float32Array) } };
}

/** the heads the hair models were fitted to: size and middle of each */
const HEAD = { f: { top: 2.2, hw: 0.09734, cy: 2.0533, cz: 0.0416, hd: 0.12244 }, m: { top: 2.2, hw: 0.0949, cy: 2.0675, cz: 0.07443, hd: 0.13179 } };
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Length and volume. Hair grows away from the skull (not at the hairline) and, below the ears, downwards; what gets longer falls over the shoulders and the back, never through them. */
function grow(ctx, name, pos, si, sw, { len, vol }) {
  const { H, J, rows } = ctx.real, n = pos.length / 3, v = (vol - 0.5) * 2, l = (len - 0.5) * 2, hh = H.top - H.cy, tail = /ponytail|braid/.test(name), yE = H.cy - 0.045, yN = J.neck[1]; let low = 9; for (let i = 0; i < n; i++) low = Math.min(low, pos[i * 3 + 1]);
  const long = yE - low, short = long < 0.12, kl = l > 0 ? 1 + l * (short ? 1.2 : tail ? 0.7 : 0.42) : 1 + l * (short ? 0.35 : name === 'braid01' ? 0.34 : 0.62);
  const M = Math.ceil((yE - low) / 0.02) + 1, Z = new Float32Array(M), C = new Float32Array(M); for (let i = 0; i < n; i++) { const y = pos[i * 3 + 1]; if (y < yE) { const b = Math.floor((yE - y) / 0.02); Z[b] += pos[i * 3 + 2]; C[b]++; } } for (let b = 0; b < M; b++) Z[b] = C[b] ? Z[b] / C[b] : Z[b - 1] ?? H.cz;
  for (let it = 0; it < 8; it++) { const q = Z.slice(); for (let b = 1; b < M - 1; b++) Z[b] = (q[b - 1] + 2 * q[b] + q[b + 1]) / 4; }   // how the hair falls: its middle at each height
  const fall = (y) => { const t = Math.min(M - 1.001, Math.max(0, (yE - y) / 0.02 - 0.5)), b = Math.floor(t); return M > 1 ? Z[b] + (Z[b + 1] - Z[b]) * (t - b) : 0; };
  for (let i = 0; i < n; i++) {
    const q = i * 3; let x = pos[q], y = pos[q + 1], z = pos[q + 2]; const ex = x / H.hw, ey = Math.max(0, y - H.cy) / hh, ez = (z - H.cz) / H.hd, r = Math.hypot(ex, ey, ez), off = ss(1.01, 1.12, r), face = ss(0.5, 1, ez), y0 = y;
    if (v) { const k = v * (v > 0 ? 0.24 : 0.07) * (v > 0 ? 0.08 + 0.92 * off : off) * (1 - 0.9 * face) * (tail ? ss(1.5, 1.1, r) * 0.5 + 0.1 : 1), d = ss(yE + 0.02, yE - 0.16, y); x *= 1 + k * (1 + 0.5 * d); z = H.cz + (z - H.cz) * (1 + k * (ez > 0 ? 0.45 : 0.9) * (1 + 0.3 * d)); if (y > H.cy) y += (y - H.cy) * k * 0.95; if (v < 0 && off > 0) { const c = Math.max(1, r), t = 1 + v * 0.22 * off * (1 - 1 / c) * 2; x *= t; z = H.cz + (z - H.cz) * t; } }
    if (l && y0 < yE) { const d = yE - y0; y = yE - d * (1 + (kl - 1) * ss(0, 0.06, d)); if (l > 0 && short) { z -= 0.25 * (kl - 1) * d * (ez < 0 ? 1 : 0); } else z += fall(y) - fall(y0); }
    // over the body
    if (y < yN + 0.05) { const t = Math.min(rows.length - 1.001, Math.max(0, (y - rows[0][0]) / 0.02)), a = rows[Math.floor(t)], b = rows[Math.floor(t) + 1], f = t - Math.floor(t), R = [1, 2, 3].map((c) => a[c] + (b[c] - a[c]) * f), m = 0.04 + 0.03 * ss(J.chest[1] + 0.05, J.hips[1] + 0.05, y), rx = R[0] + m, rz = R[1] + m, X = x / rx, Z = (z - R[2]) / rz, s = Math.hypot(X, Z); if (s < 1) { const g = ss(yN + 0.05, yN - 0.06, y); if (z > H.cz - 0.02) z += (R[2] + rz * Math.sqrt(1 - X * X) - z) * g; else z += (R[2] - rz * Math.sqrt(1 - X * X) - z) * g; } }
    pos[q] = x; pos[q + 1] = y; pos[q + 2] = z;
    const t = Math.min(1, Math.max(0, (yN + 0.1 - y) / 0.2)), w = t * t * (3 - 2 * t); si[i * 4] = 5; si[i * 4 + 1] = 3; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w;
  }
}
/** One of the hair models, fitted to this rider's head. It moves with the head and, further down, with the shoulders. */
export function cards(ctx, g, name, size) {
  const m = META[name], n = m.n, P = new Int16Array(hb, m.off + (g === 'f' ? 0 : n * 6), n * 3), U = new Uint16Array(hb, m.off + n * 12, n * 2), idx = Uint32Array.from(new Uint16Array(hb, m.off + n * 16, m.tris * 3)), A = HEAD[g], { H, J } = ctx.real, K = 2.6 / 32000;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), fx = new Float32Array(n * 2), kx = H.hw / A.hw * (g === 'f' ? 1.04 : 1.035), ky = (H.top - H.cy) / (A.top - A.cy), kz = H.hd / A.hd * (g === 'f' ? 1.03 : 1), up = g === 'f' ? (name.startsWith('bob') ? 0.026 : 0.014) : 0;   // the women's heads are a little rounder than the one the hair was cut for
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3] = P[i * 3] * K * kx, y = pos[i * 3 + 1] = H.cy + up + (P[i * 3 + 1] * K - A.cy) * ky; pos[i * 3 + 2] = H.cz + (P[i * 3 + 2] * K - A.cz) * kz;
    uv[i * 2] = Math.max(0.001, U[i * 2] / 65535); uv[i * 2 + 1] = U[i * 2 + 1] / 65535; fx[i * 2] = 4; fx[i * 2 + 1] = x * 14; const t = Math.min(1, Math.max(0, (J.neck[1] + 0.1 - y) / 0.2)), w = t * t * (3 - 2 * t); si[i * 4] = 5; si[i * 4 + 1] = 3; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w;
  }
  if (size) grow(ctx, name, pos, si, sw, size);
  // smooth normals across the seams of the picture: points at the same place share one
  const at = new Map(), id = new Uint32Array(n); let c = 0; for (let i = 0; i < n; i++) { const k = P[i * 3] + ',' + P[i * 3 + 1] + ',' + P[i * 3 + 2]; let j = at.get(k); if (j === undefined) at.set(k, (j = c++)); id[i] = j; }
  const S = new Float32Array(c * 3); for (let t = 0; t < idx.length; t += 3) { const [a, b, d] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3], u = [0, 1, 2].map((e) => pos[b + e] - pos[a + e]), v = [0, 1, 2].map((e) => pos[d + e] - pos[a + e]), q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (let e = 0; e < 3; e++) for (let k = 0; k < 3; k++) S[id[idx[t + e]] * 3 + k] += q[k]; }
  for (let i = 0; i < n; i++) { const j = id[i] * 3, l = Math.hypot(S[j], S[j + 1], S[j + 2]) || 1; for (let k = 0; k < 3; k++) nor[i * 3 + k] = S[j + k] / l; }
  ctx.style = name; ctx.rig.addSkinned({ pos, nor, idx, si, sw, uv }, tint(mix(ctx.C.hair, ctx.C.hair2, 0.3), 1), { rough: 0.36, fx, out: new Float32Array(n) });
}
