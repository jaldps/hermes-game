// Party dresses every heroine can wear (owner: Characters specialist): common, free, no perk.
import * as THREE from 'three';
import { GOLD, METAL } from './kit.js';
import { box, torus, tube, xf, tint } from '../parts.js';
import { shorts, bodice } from './fem.js';
import { kit, sm, band } from './straps.js';

export const SILVER = 0xe8ecff, noise = (x, y, z) => { const v = Math.sin(x * 917.3 + y * 1371.7 + z * 611.9) * 43758.5; return v - Math.floor(v); };
/** Piecewise edge: rows of [height, inner, outer]. */
export const edges = (rows) => (Y, c) => { let k = 0; while (k < rows.length - 2 && Y > rows[k + 1][0]) k++; const a = rows[k], b = rows[k + 1], t = Math.min(1, Math.max(0, (Y - a[0]) / (b[0] - a[0]))); return a[c] + (b[c] - a[c]) * (0.6 * t + 0.4 * sm(t)); };

/** Extra pieces for dresses on top of the shared kit. */
export function sew(ctx) {
  const t = kit(ctx), { P } = ctx.real, { x, y, z, ab, H, arm } = t, low = (i) => 0.05 - ctx.armShare(i);
  const design = (v) => { let a = 0.8, b = 1.9; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ctx.mapY(m) < H + v) a = m; else b = m; } return a; };   // height above the hips -> design height
  /** Run fn and hand back the cloth it made. */
  const made = (fn) => { const rig = ctx.rig, add = rig.addSkinned, out = []; rig.addSkinned = function (d, c, o) { out.push(d); return add.call(this, d, c, o); }; try { fn(); } finally { rig.addSkinned = add; } return out; };
  const front = (X, Y) => { let m = -9; for (let i = 0; i < P.length / 3; i++) if (Math.abs(x(i) - X) < 0.026 && Math.abs(y(i) - Y) < 0.022 && ctx.armShare(i) < 0.2) m = Math.max(m, z(i)); return m; };
  return {
    ...t, front, low, made, round: (i) => ab(i) + (ab(i) > 0.12 ? Math.max(0, 0.1 - z(i)) : 0),
    cloth: (F, inf, col, o = {}) => ctx.garment(F, inf, col, { outline: 0, relax: 60, sub: 1, coverAt: 0.004, open: 1, dome: [0.137, 0.366 + t.d * 0.24, 0.08], ...o }),
    /** Cloth made by fn that hangs: below the fullest point of the bust it drops straight down instead of following the ribs, in soft folds. */
    hang(fn, fold = 0.01) {
      const S = 0.012, col = new Map(), key = (X, Y) => Math.round(Math.abs(X) / S) * 1000 + Math.round((Y + 1) / S);
      for (let i = 0; i < P.length / 3; i++) if (z(i) > 0 && y(i) > 0.1 && y(i) < 0.6 && ctx.armShare(i) < 0.25) { const k = key(x(i), y(i)); col.set(k, Math.max(col.get(k) ?? -9, z(i))); }
      const skin = (X, Y) => { let m = -9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) m = Math.max(m, col.get(key(Math.abs(X) + a * S, Y + b * S)) ?? -9); return m; };
      const drop = (X, Y) => { const s = skin(X, Y); let m = s; for (let v = Y; v < 0.44; v += S) m = Math.max(m, skin(X, v) - 0.05 * (v - Y)); return s < -1 ? 0 : m - s; };
      const rig = ctx.rig, add = rig.addSkinned; rig.addSkinned = function (d, c, o) {
        const n = d.pos.length / 3, D = new Float32Array(n), nb = Array.from({ length: n }, () => []); for (let i = 0; i < n; i++) { const X = d.pos[i * 3], Y = d.pos[i * 3 + 1] - H, Z = d.pos[i * 3 + 2]; if (Z > 0) { const f = drop(X, Y); D[i] = (f + fold * Math.sin(Math.abs(X) * 95 + 2 * Math.sin(Y * 14)) * sm(f / 0.05)) * sm(Z / 0.05); } }
        for (let k = 0; k < d.idx.length; k += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { nb[d.idx[k + a]].push(d.idx[k + b]); nb[d.idx[k + b]].push(d.idx[k + a]); }
        for (let it = 0; it < 40; it++) { const q = D.slice(); for (let i = 0; i < n; i++) if (nb[i].length) { let s = 0; for (const j of nb[i]) s += q[j]; D[i] = 0.5 * q[i] + 0.5 * s / nb[i].length; } }
        const pos = Array.from(d.pos); for (let i = 0; i < n; i++) pos[i * 3 + 2] += D[i];
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(Array.from(d.idx)); g.computeVertexNormals(); return add.call(this, { ...d, pos, nor: Array.from(g.attributes.normal.array) }, c, o);
      }; try { fn(); } finally { rig.addSkinned = add; }
    },
    /** A length of cloth laid over each shoulder: it follows the back, the shoulder and the bust, and from there falls straight down in folds.
        inner(u)/outer: |x| of its edges, hem(x, side) = height of its lower edge in front (1) and behind (-1). */
    drape(inner, outer, hem, col, { lift = 0.013, fold = 0.012, look = {}, nx = 40, ny = 56 } = {}) {
      const { SI, SW } = ctx.real, ids = []; for (let i = 0; i < P.length / 3; i++) if (ctx.armShare(i) < 0.5 && y(i) > -0.02 && y(i) < t.yn + 0.03 && ab(i) < outer + 0.06) ids.push(i);
      const E = 0.006, rows = 110, cols = []; for (let a = 0; a <= nx; a++) {   // per column: outline of the body seen from the side, as a string laid on it would run
        const X = inner + (outer - inner) * a / nx, q = ids.filter((i) => x(i) > 0 && Math.abs(x(i) - X) < 0.02); let top = -9, zt = 0; for (const i of q) if (y(i) > top) { top = y(i); zt = z(i); } cols.push({ X, q, top, zt }); }
      const soft = (A, n) => { for (let k = 0; k < n; k++) { const c = A.slice(); for (let i = 0; i < A.length; i++) { const p = c[Math.max(0, i - 1)], r = c[Math.min(A.length - 1, i + 1)]; A[i] = 0.5 * c[i] + 0.25 * (p + r); } } return A; };
      const tops = soft(cols.map((c) => c.top), 10), zts = soft(cols.map((c) => c.zt), 10), prof = {};
      for (const s of [1, -1]) { const g = cols.map((c, a) => { const out = []; let m = -9; for (let k = 0; k < rows; k++) { const Y = tops[a] - k * E; let b = -9; for (const i of c.q) if (Math.abs(y(i) - Y) < 0.012) b = Math.max(b, s * z(i)); m = Math.max(m - 0.0004, b, s * zts[a]); out.push(m); } return soft(out, 6); });
        for (let k = 0; k < rows; k++) { const v = soft(g.map((c) => c[k]), 10); v.forEach((z0, a) => { g[a][k] = Math.max(z0, g[a][k] - 0.004); }); } prof[s] = g; }
      const near = new Map(), hold = (X, Y, Z, side) => { let b = ids[0], e0 = 9; for (const i of ids) if (side * x(i) > 0 && ctx.armShare(i) < 0.3) { const e = (x(i) - side * X) ** 2 + (y(i) - Y) ** 2 + (z(i) - Z) ** 2; if (e < e0) { e0 = e; b = i; } } return b; };
      for (const side of [1, -1]) {
        const pos = [], idx = [], si = [], sw = [], W = ny + 1; for (let a = 0; a <= nx; a++) { const X = cols[a].X, u = a / nx, path = [];
          for (const s of [-1, 1]) { const len = Math.max(0.05, tops[a] - hem(X, s)), h = ny / 2; for (let j = 0; j <= h; j++) { if (s > 0 && !j) continue; const v = s < 0 ? 1 - j / h : j / h, w = v ** 1.5, kf = Math.min(rows - 1.001, len * w / E), k0 = Math.floor(kf), g = prof[s][a], zz = g[k0] + (g[k0 + 1] - g[k0]) * (kf - k0), free = sm(v / 0.7);
            const f = fold * free * (0.55 * Math.sin(u * 21 + 1.3 * Math.sin(v * 3)) + 0.45 * Math.sin(u * 37 + 2 + v * 2)); path.push([X + 0.006 * free * Math.sin(v * 9 + a * 0.15) * (u < 0.25 || u > 0.75 ? 1 : 0.4), tops[a] - len * w + lift * (1 - sm(v / 0.25)), s * (zz + lift * sm(v / 0.12) + f + 0.6 * fold * free)]); } }
          for (const p of path) { const b = hold(X, p[1], p[2], side); pos.push(side * p[0], H + p[1], p[2]); for (let e = 0; e < 4; e++) { si.push(SI[b * 4 + e]); sw.push(SW[b * 4 + e] / 255); } } }
        for (let a = 0; a < nx; a++) for (let j = 0; j < ny; j++) { const p = a * W + j, q = p + W; idx.push(...(side > 0 ? [p, p + 1, q, q, p + 1, q + 1] : [p, q, p + 1, q, q + 1, p + 1])); }
        // even out the hold so neighbouring points move together
        for (let k = 0; k < 6; k++) { const c = pos.length / 3, m = Array.from({ length: c }, (_, i) => { const o = new Map(), a = Math.floor(i / W), j = i % W; for (const [da, dj] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = Math.min(nx, Math.max(0, a + da)) * W + Math.min(ny, Math.max(0, j + dj)); for (let e = 0; e < 4; e++) o.set(si[n * 4 + e], (o.get(si[n * 4 + e]) ?? 0) + sw[n * 4 + e]); } return [...o].sort((p, q) => q[1] - p[1]).slice(0, 4); });
          m.forEach((o, i) => { const s = o.reduce((p, q) => p + q[1], 0); for (let e = 0; e < 4; e++) { si[i * 4 + e] = o[e]?.[0] ?? 0; sw[i * 4 + e] = (o[e]?.[1] ?? 0) / s; } }); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const nor = Array.from(g.attributes.normal.array), n = pos.length / 3;
        const all = { pos: pos.slice(), nor: nor.slice(), idx: idx.slice(), si: [...si, ...si], sw: [...sw, ...sw] }; for (let i = 0; i < n * 3; i++) { all.pos.push(pos[i] - nor[i] * 0.003); all.nor.push(-nor[i]); } for (let k = 0; k < idx.length; k += 3) all.idx.push(n + idx[k], n + idx[k + 2], n + idx[k + 1]);
        ctx.rig.addSkinned(all, col, { rough: 0.85, outline: 0, ...look });
      }
    },
    /** Tight mini skirt from height v above the hips; always over opaque briefs that end below its top edge. */
    mini(v, leg, col, o = {}) {
      ctx.garment([(i) => y(i) + 0.16 - 0.92 * Math.max(0, ab(i) - 0.035), (i) => v - 0.02 - y(i), low], 0.008, o.under ?? 0x15131a, { rough: 0.5, outline: 0, coverAt: 0.002, relax: 12, sub: 1 }); const rig = ctx.rig, add = rig.addSkinned; rig.addSkinned = function (d, c, q) { return add.call(this, d, c, { ...q, metal: o.metal ?? 0 }); };
      try { return ctx.tightSkirt(design(v), leg, (k, X, Y, Z) => (typeof col === 'function' ? col(X, Y, Z, k) : col), { rough: o.rough ?? 0.5, n: o.n ?? 24, pad: o.pad ?? 0.016, flare: o.flare }); } finally { rig.addSkinned = add; }
    },
    /** Small stones sitting on finished cloth, one per cell of `gap`. keep: share of cells that get one. */
    stones(cloths, gap, r, col, keep = 1) {
      const pos = [], nor = [], idx = [], si = [], sw = [], seen = new Set(), g = new THREE.OctahedronGeometry(r, 0), gp = g.attributes.position.array, gn = g.attributes.normal.array;
      for (const d of cloths) { const n = d.pos.length / 3, N = d.nor ?? []; for (let i = 0; i < n; i++) {
        const X = d.pos[i * 3], Y = d.pos[i * 3 + 1], Z = d.pos[i * 3 + 2], row = Math.round(Y / gap), key = Math.round(X / gap + (row & 1) * 0.5) + '|' + row + '|' + Math.round(Z / gap);
        const nx = N[i * 3] ?? 0, ny = N[i * 3 + 1] ?? 0, nz = N[i * 3 + 2] ?? 0; if (seen.has(key) || Math.abs(Y / gap - row) > 0.3 || X * nx + Z * nz < 0) continue; seen.add(key); if (noise(row, X, Z) > keep) continue;
        const at = pos.length / 3; for (let k = 0; k < gp.length / 3; k++) { pos.push(X + nx * 0.003 + gp[k * 3], Y + ny * 0.003 + gp[k * 3 + 1], Z + nz * 0.003 + gp[k * 3 + 2]); nor.push(gn[k * 3], gn[k * 3 + 1], gn[k * 3 + 2]); idx.push(at + k); for (let e = 0; e < 4; e++) { si.push(d.si[i * 4 + e]); sw.push(d.sw[i * 4 + e]); } }
      } }
      if (pos.length) ctx.rig.addSkinned({ pos, nor, idx, si, sw }, col, { metal: 0.6, rough: 0.12, emissive: 0.25, outline: 0 });
    },
  };
}
export const deepV = (yv, yn, w) => edges([[yv - 0.08, -0.05, 0.5], [yv, 0, 0.5], [yv + 0.13, w * 0.5, 0.5], [0.31, w * 0.86, 0.5], [0.38, w, 0.3], [0.45, w, 0.18], [yn - 0.02, 0.054, 0.1], [yn + 0.03, 0.05, 0.078]]);

const DRESSES = {
  sequin: {
    name: 'Sequin Night', top: 0x2a2c33, trim: 0x15161b, wear(ctx, t) {   // halter dress cut open to the waist, gold ring at the bottom of the opening, long necklace
      const { x, y, z, ab, yn, arm, round, line, H } = t, e = deepV(0.075, yn, 0.066), glit = (X, Y, Z) => { const v = noise(X, Y, Z); return tint(0x6d7280, 0.72 + v * 0.5); }, M = { rough: 0.3, metal: 0.7 };
      const c = t.made(() => {
        t.mini(0.02, 0.17, glit, { ...M, n: 34 });
        t.cloth([(i) => ab(i) - e(y(i), 1), (i) => e(y(i), 2) - round(i), (i) => y(i) - 0.0, (i) => yn + 0.03 - y(i), (i) => z(i) + 0.05, arm], 0.0125, glit, M);
        t.cloth([(i) => y(i) + 0.03, (i) => 0.13 - y(i), (i) => (z(i) > 0 ? ab(i) - e(y(i), 1) : 1), arm], 0.0122, glit, M);
      });
      t.stones(c, 0.0155, 0.0036, 0xdfe4f2, 0.8); t.nape(0x15161b);
      ctx.rig.add('hips', torus(0.026, 0.006, 24, 10).scale(0.85, 1.25, 1).translate(0.002, H + 0.062, t.front(0, 0.062) + 0.024), GOLD, { ...METAL, outline: 0 });
      for (const s of [1, -1]) line([...band((i) => s * x(i) - 0.056 * (y(i) - 0.45) / (yn + 0.01 - 0.45), 0.003), (i) => y(i) - 0.45, (i) => yn + 0.02 - y(i), z], SILVER, 0.008);
      line([...band((i) => x(i), 0.0035), (i) => 0.455 - y(i), (i) => y(i) - 0.36, z], SILVER, 0.008);
    },
  },
  violetta: {
    name: 'Violetta', top: 0x3f8fd0, trim: 0x3a2a24, wear(ctx, t, c) {   // a length of corduroy laid over the shoulders: rests on the bust and hangs free below it; low pleated mini with a belt
      const { x, y, z, ab, yn, d, H, low } = t, M = { rough: 0.85 }, rib = (k) => (X, Y, Z) => tint(c, k * (0.93 + 0.08 * Math.sin(X * 330))), arm = (i) => (0.42 - ctx.armShare(i)) * 0.12;
      const hemY = 0.185 + d * 0.5, F = [(i) => yn + 0.02 - y(i), (i) => ab(i) - 0.08, (i) => y(i) - hemY - 0.04, (i) => Math.max(yn - 0.005 - y(i), (ab(i) - 0.085) * 0.8), arm, (i) => z(i) + 0.05];
      t.cloth(F, 0.009, tint(c, 0.94), { ...M, dome: undefined });   // lining, same cloth
      t.drape(0.066, 0.215, (X, s) => (s > 0 ? hemY + 0.012 * Math.sin(X * 60) - 0.02 * sm((0.12 - X) / 0.06) : 0.2), rib(1), { look: M });
      t.mini(-0.015, 0.14, (X, Y, Z, k) => (k > 0.76 ? 0x3a2a24 : tint(c, 0.94 + 0.08 * Math.sin(Math.atan2(X, Z) * 24))), { ...M, n: 40, pad: 0.018, under: tint(c, 0.8), flare: (k, a) => (k < 0.24 ? 0.004 : (k - 0.24) * (0.014 + 0.01 * Math.sin(a * 24))) });
      const at = t.front(0, -0.045);
      ctx.rig.add('hips', xf(box(0.05, 0.042, 0.008, 0.004), [0, H - 0.042, at + 0.042]), 0xb89a5a, { ...METAL, outline: 0 }); ctx.rig.add('hips', xf(box(0.032, 0.024, 0.01, 0.003), [0, H - 0.042, at + 0.043]), 0x2a1c18, { rough: 0.5, outline: 0 });
    },
  },
  latex: {
    name: 'Violet Latex', top: 0x9a2fc0, trim: 0x101014, wear(ctx, t, c) {   // high neck, tall oval opening in front laced across with black cord
      const { x, y, z, ab, yn, arm, H } = t, M = { rough: 0.13, metal: 0.1 }, y0 = 0.02, y1 = 0.475, e = (Y) => { const u = (Y - (y0 + y1) / 2) / ((y1 - y0) / 2); return Math.abs(u) >= 1 ? -0.004 - (Math.abs(u) - 1) * 0.1 : 0.068 * Math.sqrt(1 - u * u); };
      const hole = (i) => (z(i) > 0 ? ab(i) - e(y(i)) : 0.1), F = [(i) => y(i) + 0.06, (i) => yn + 0.045 - y(i), arm, (i) => z(i) + 0.05];
      t.mini(-0.03, 0.18, c, { ...M, pad: 0.0135, under: c });
      t.cloth([...F, hole], 0.0125, c, { ...M, relax: 80 });
      t.cloth([hole, (i) => (z(i) > 0 ? 0.013 - hole(i) : -1), (i) => y(i) - y0 + 0.012, (i) => y1 + 0.012 - y(i), arm], 0.0165, 0x101014, { ...M, coverAt: 9 });
      const n = 10, pt = (s, k) => { const Y = y0 + 0.03 + (y1 - y0 - 0.05) * k / n, X = s * (Math.max(0, e(Y)) + 0.007); return [X, H + Y, t.front(X, Y) + 0.022]; };
      for (let k = 0; k < n; k++) for (const s of [1, -1]) { const a = pt(s, k), b = pt(-s, k + 1); ctx.rig.add(k > 4 ? 'chest' : 'spine', tube([a, [0, (a[1] + b[1]) / 2, Math.max(a[2], b[2]) + s * 0.0015], b], 0.0028, 0.0028, 8, 6), 0x101014, { rough: 0.5, outline: 0 }); }
      for (let k = 0; k <= n; k++) for (const s of [1, -1]) ctx.rig.add(k > 4 ? 'chest' : 'spine', torus(0.0055, 0.002, 10, 6).translate(...pt(s, k)), SILVER, { ...METAL, outline: 0 });
      ctx.limbShell('shin', 0.5, 1.0, 0x101014, 0.013, { rough: 0.14 });
    },
  },
  vinyl: {
    name: 'Red Vinyl', top: 0xe01020, trim: 0xe01020, wear(ctx, t, c) {   // ringed collar on one centre strap, covered bust, flared skirt
      const { x, y, z, ab, yn, d, arm, H } = t, M = { rough: 0.12, metal: 0.05 };
      const hi = (i) => (z(i) > 0 ? 0.37 + d * 0.3 + 0.045 * sm((ab(i) - 0.02) / 0.07) - 0.05 * sm((ab(i) - 0.16) / 0.08) : 0.37 + d * 0.3 - 0.05 - 0.14 * sm(-z(i) / 0.08));
      t.cloth([(i) => y(i) - 0.0, (i) => hi(i) - y(i), arm], 0.0125, c, { ...M, relax: 80 });
      const w = (i) => 0.014 + 0.02 * sm((0.44 - y(i)) / 0.08); t.cloth([(i) => w(i) + x(i), (i) => w(i) - x(i), (i) => y(i) - 0.34 - d * 0.3, (i) => yn + 0.03 - y(i), z], (i) => 0.0135 + 0.008 * sm((0.43 - y(i)) / 0.05), c, M);
      const lo = (i) => yn + 0.012 - 0.03 * sm((z(i) - 0.02) / 0.05) * Math.max(0, 1 - ab(i) / 0.045); t.cloth([(i) => y(i) - lo(i), (i) => yn + 0.062 - y(i), (i) => 0.1 - ab(i), arm], 0.013, c, { ...M, dome: undefined });
      ctx.rig.add('neck', torus(0.016, 0.003, 20, 8).translate(0, H + yn + 0.008, t.front(0, yn + 0.012) + 0.026), SILVER, { ...METAL, outline: 0 });
      t.mini(0.035, 0.17, c, { ...M, n: 22, pad: 0.014, under: tint(c, 0.6), flare: (k, a) => k ** 0.8 * (0.026 + 0.02 * Math.sin(a * 13 + 0.6 * Math.sin(a * 3)) + 0.005 * Math.sin(a * 7)) });
      ctx.garment([(i) => y(i) - 0.02, (i) => 0.085 - y(i), t.low], 0.017, tint(c, 0.9), { ...M, outline: 0, relax: 40, coverAt: 9 });
    },
  },
  lame: {
    name: 'Gold Lamé', top: 0xa89a68, trim: SILVER, wear(ctx, t) {   // plunging halter held by a ring over the navel, open sides, tight mini, bright choker
      const { x, y, z, ab, yn, arm, round, line, d, H } = t, M = { rough: 0.3, metal: 0.7 }, lam = (X, Y, Z) => tint(0xe2d6a6, 0.94 + 0.08 * noise(X, Y, Z)), yr = 0.135, cl = [];
      const e = edges([[yr - 0.01, -0.01, 0.014], [0.19 + d * 0.5, 0.008, 0.07], [0.25 + d * 0.7, 0.026, 0.2], [0.3 + d * 0.5, 0.042, 0.5], [0.38, 0.06, 0.3], [0.45, 0.064, 0.17], [yn - 0.02, 0.056, 0.098], [yn + 0.03, 0.052, 0.078]]);
      cl.push(...t.made(() => { t.mini(-0.025, 0.17, lam, { ...M, n: 34, under: 0x8a7f58 });
      t.cloth([(i) => ab(i) - e(y(i), 1), (i) => e(y(i), 2) - round(i), (i) => y(i) - yr + 0.005, (i) => yn + 0.03 - y(i), (i) => z(i) + 0.03, arm], 0.0125, lam, M); }));
      const top = (i) => (z(i) > 0 ? -0.012 + (yr + 0.0) * Math.max(0, 1 - ab(i) / 0.13) ** 1.5 : -0.012); cl.push(...t.made(() => t.cloth([(i) => y(i) + 0.05, (i) => top(i) - y(i), t.low], 0.0125, lam, { ...M, dome: undefined }))); t.stones(cl, 0.016, 0.0034, 0xf6efd0, 0.75);
      line([...band((i) => y(i) - 0.31 - d * 0.5, 0.006), (i) => -0.02 - z(i), arm], 0xa89a68); t.nape(0xa89a68);
      ctx.rig.add('spine', torus(0.018, 0.0045, 24, 10).translate(0, H + yr - 0.004, t.front(0, yr) + 0.02), SILVER, { ...METAL, outline: 0 });
      t.stones(t.made(() => ctx.garment([(i) => y(i) - yn - 0.018, (i) => yn + 0.034 - y(i), (i) => 0.1 - ab(i)], 0.011, SILVER, { ...METAL, outline: 0, coverAt: 9 })), 0.009, 0.003, 0xffffff);
    },
  },
  stones: {
    name: 'Crystal Black', top: 0x15151b, trim: 0x15151b, wear(ctx, t, c) {   // soft V neck on thin straps, stones all over
      const { x, y, z, ab, yn, d, arm, round, line } = t, M = { rough: 0.7 }, yv = 0.285 + d * 0.3;
      const hi = (i) => (z(i) > 0 ? 0.425 - 0.055 * sm((ab(i) - 0.13) / 0.09) : 0.37 - 0.17 * sm(-z(i) / 0.09)), v = (i) => (z(i) > 0 ? ab(i) - 0.075 * Math.max(0, (y(i) - yv) / (0.425 - yv)) ** 0.8 - (y(i) < yv ? -0.05 : 0) : 0.1);
      const cl = t.made(() => { t.mini(0.02, 0.17, c, { ...M, n: 30 }); t.cloth([(i) => y(i) - 0.0, (i) => hi(i) - y(i), v, arm], 0.0125, c, { ...M, relax: 90 }); });
      t.stones(cl, 0.026, 0.0046, 0xf4f6ff, 0.92);
      for (const s of [1, -1]) line([...band((i) => s * x(i) - (0.092 - 0.03 * (y(i) - 0.41) / (yn + 0.02 - 0.41)), 0.005), (i) => y(i) - 0.41, (i) => yn + 0.025 - y(i), z, arm], c); t.nape(c);
    },
  },
};

export const dressSets = (char) => Object.fromEntries(Object.entries(DRESSES).map(([key, D]) => { const id = `${char}_${key}`; return [id, {
  id, char, name: D.name, type: 'robes', price: 0, perkText: 'No perk', mods: {},
  colors: { top: D.top, bottom: D.top, boots: D.top, lowShoe: 1, heel: D.trim, trim: D.trim },
  bow: { wood: D.top, trim: GOLD, grip: D.trim, gem: 0xffffff },
  build(ctx) { const { C } = ctx; if (ctx.real) D.wear(ctx, sew(ctx), C.top); else { bodice(ctx, 1.2, 1.6, C.top, C.trim, { lace: false }); shorts(ctx, C.bottom, 0.15, { top: 1.22 }); } },
}]; }));
