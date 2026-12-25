// Cloth that stands off the body (owner: Characters specialist): jackets, tank tops and skirts that bridge hollows and fall from the widest point.
import * as THREE from 'three';
import { sm } from './straps.js';

/** A tube around the torso from height top down to bot (above the hips joint). slope: how fast it may narrow below the widest point (0 = hangs straight).
    layers: [{ F(X, Y, Z, angle) -> [fields, kept where all are >= 0], col, lift, look }]; angle 0 = front. Returns { surf(X, Y) } = front depth of the cloth. */
export function shell(ctx, t, { top, bot, n = 44, K = 168, pad = () => 0.016, slope = 9, arm = 0.45, layers, hide = true }) {
  const { P, SI, SW } = ctx.real, { x, y, z, ab, H } = t, N = P.length / 3, ids = [], TAU = Math.PI * 2;
  for (let i = 0; i < N; i++) if (ctx.armShare(i) < arm && y(i) > bot - 0.04 && y(i) < top + 0.04) ids.push(i);
  const mid = ids.filter((i) => Math.abs(y(i) - (top + bot) / 2) < 0.03).map(z), zc = (Math.max(...mid) + Math.min(...mid)) / 2, step = (top - bot) / n;
  const dirs = Array.from({ length: K }, (_, a) => [Math.sin(a / K * TAU), Math.cos(a / K * TAU)]), rows = [], hs = [];
  for (let r = 0; r <= n; r++) {
    const Y = top - step * r, q = ids.filter((i) => Math.abs(y(i) - Y) < 0.014), sup = dirs.map(([s, c]) => { let m = 0; for (const i of q) m = Math.max(m, x(i) * s + (z(i) - zc) * c); return m; }), h = [];
    for (let a = 0; a < K; a++) { let m = 9; for (let b = 0; b < K; b++) { const c = dirs[a][0] * dirs[b][0] + dirs[a][1] * dirs[b][1]; if (c > 0.2) m = Math.min(m, sup[b] / c); } h.push(m); }
    if (r) for (let a = 0; a < K; a++) h[a] = Math.max(h[a], hs[r - 1][a] - slope * step); rows.push({ Y, q }); hs.push(h);
  }
  for (let k = 0; k < 5; k++) { const c = hs.map((h) => h.slice()); for (let r = 0; r <= n; r++) for (let a = 0; a < K; a++) hs[r][a] = Math.max(c[r][a] - 0.003, 0.4 * c[r][a] + 0.15 * (c[r][(a + 1) % K] + c[r][(a + K - 1) % K] + c[Math.max(0, r - 1)][a] + c[Math.min(n, r + 1)][a])); }
  const nb = Math.max(...SI.slice(0, N * 4)) + 1, pos = [], ang = [], idx = []; let W = [];
  const near = (q, X, Z, s) => { let b = q[0], m = 9; for (const i of q) if (x(i) * s >= 0) { const e = (x(i) - X) ** 2 + (z(i) - Z) ** 2; if (e < m) { m = e; b = i; } } return b; };
  for (let r = 0; r <= n; r++) for (let a = 0; a < K; a++) {
    const A = a > K / 2 ? a - K : a, u = A / K * TAU, Y = rows[r].Y, R = hs[r][a] + pad(Y, u, r / n), X = dirs[a][0] * R, Z = zc + dirs[a][1] * R; pos.push(X, H + Y, Z); ang.push(u);
    const k = sm((X + 0.11) / 0.22), v = new Float32Array(nb); for (const [i, w] of [[near(rows[r].q, Math.abs(X), Z, 1), k], [near(rows[r].q, -Math.abs(X), Z, -1), 1 - k]]) for (let e = 0; e < 4; e++) v[SI[i * 4 + e]] += SW[i * 4 + e] / 255 * w; W.push(v);
  }
  for (let it = 0; it < 16; it++) W = W.map((v, c) => { const r = Math.floor(c / K), a = c % K, q = [r * K + (a + 1) % K, r * K + (a + K - 1) % K, Math.max(0, r - 1) * K + a, Math.min(n, r + 1) * K + a]; return v.map((w, b) => 0.4 * w + 0.15 * (W[q[0]][b] + W[q[1]][b] + W[q[2]][b] + W[q[3]][b])); });
  for (let r = 0; r < n; r++) for (let a = 0; a < K; a++) { const b = (a + 1) % K, p = r * K + a, q = r * K + b; idx.push(p, p + K, q + K, p, q + K, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const nor = g.attributes.normal.array;
  for (const L of layers) {
    const val = ang.map((u, i) => L.F(pos[i * 3], pos[i * 3 + 1] - H, pos[i * 3 + 2], u)), out = { pos: [], nor: [], idx: [], si: [], sw: [] }, map = new Map(), lift = L.lift ?? 0;
    const put = (m) => {   // m: [[vertex, weight], ...]
      const e = m.filter((p) => p[1] > 1e-6).sort((p, q) => p[0] - q[0]), key = e.map((p) => p[0] + ':' + p[1].toFixed(5)).join(); let id = map.get(key); if (id != null) return id; id = out.pos.length / 3; map.set(key, id);
      const p = [0, 0, 0], o = [0, 0, 0], w = new Float32Array(nb); for (const [i, s] of e) { for (let c = 0; c < 3; c++) { p[c] += pos[i * 3 + c] * s; o[c] += nor[i * 3 + c] * s; } for (let b = 0; b < nb; b++) w[b] += W[i][b] * s; }
      const top4 = [...w].map((s, b) => [b, s]).sort((a, b) => b[1] - a[1]).slice(0, 4), s = top4.reduce((a, b) => a + b[1], 0);
      for (const d of [lift, lift - 0.0025]) { out.pos.push(p[0] + o[0] * d, p[1] + o[1] * d, p[2] + o[2] * d); const f = d === lift ? 1 : -1; out.nor.push(o[0] * f, o[1] * f, o[2] * f); for (const [b, v] of top4) { out.si.push(b); out.sw.push(v / s); } } return id;
    };
    for (let k = 0; k < idx.length; k += 3) {
      const tri = [idx[k], idx[k + 1], idx[k + 2]]; let poly = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      for (let f = 0; f < val[0].length && poly.length; f++) { const v = tri.map((i) => val[i][f]), at = (w) => w[0] * v[0] + w[1] * v[1] + w[2] * v[2]; if (v[0] >= 0 && v[1] >= 0 && v[2] >= 0) continue; const o = [];
        for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], a = at(p), b = at(q); if (a >= 0) o.push(p); if ((a >= 0) !== (b >= 0)) { const u = a / (a - b); o.push(p.map((s, c) => s + (q[c] - s) * u)); } } poly = o; }
      if (poly.length < 3) continue; const v = poly.map((w) => put(w.map((s, c) => [tri[c], s]))); for (let i = 1; i < v.length - 1; i++) out.idx.push(v[0], v[i], v[i + 1], v[0] + 1, v[i + 1] + 1, v[i] + 1);
    }
    if (out.idx.length) { const made = ctx.rig.addSkinned(out, L.col, { rough: 0.6, outline: 0, ...L.look }); if (made) made.userData.shell = { top: H + top, bot: H + bot, zc }; }
    if (hide && L.hide !== false) for (const i of ids) { const u = Math.atan2(x(i), z(i) - zc); if (y(i) < top - 0.03 && y(i) > bot + 0.03 && Math.min(...L.F(x(i), y(i), z(i), u)) > 0.022) { if (!ctx.covered[i]) (ctx.loose ??= new Uint8Array(ctx.covered.length))[i] = 1; ctx.covered[i] = 1; } }
  }
  return { at(u, Y) { const r = Math.min(n, Math.max(0, Math.round((top - Y) / step))), a = ((Math.round(u / TAU * K) % K) + K) % K, i = (r * K + a) * 3; return [pos[i], pos[i + 1] - H, pos[i + 2]]; }, surf(X, Y) { const r = Math.min(n, Math.max(0, Math.round((top - Y) / step))); let best = 0, e0 = 9; for (let a = 0; a < K; a++) if (dirs[a][1] > 0) { const e = Math.abs(pos[(r * K + a) * 3] - X); if (e < e0) { e0 = e; best = pos[(r * K + a) * 3 + 2]; } } return best; } };
}
