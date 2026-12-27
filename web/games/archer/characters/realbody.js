// Realistic bodies: baked MakeHuman (CC0) meshes + clothing cut from the body surface itself.
// Outfits keep describing clothes in their original DESIGN space (def.body); everything here is retargeted to the baked
// body: bands (torsoShell / limbShell) become fitted garments, free-form pieces are warped by the bone they hang on.
import * as THREE from 'three';
import { jointPositions, BONES } from './rig.js';
import { tint } from './parts.js';

const meta = await (await fetch(new URL('./bodies/bodies.json', import.meta.url))).json();
const buf = await (await fetch(new URL('./bodies/bodies.bin', import.meta.url))).arrayBuffer();
const N = meta.verts, TRI = new Uint16Array(buf, 0, meta.tris * 3);
let o = meta.tris * 6; const SI = new Uint8Array(buf, o, N * 4); o += N * 4; const SW = new Uint8Array(buf, o, N * 4); o += N * 4;
const KIND = new Uint8Array(buf, o, N); o += N; const LIP = new Uint8Array(buf, o, N);
const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
const wOf = (i, set) => { let s = 0; for (let k = 0; k < 4; k++) if (set.has(SI[i * 4 + k])) s += SW[i * 4 + k]; return s / 255; };
const set = (...n) => new Set(n.map((b) => BI[b]));
const ARM = { L: set('upperArmL', 'foreArmL', 'handL'), R: set('upperArmR', 'foreArmR', 'handR') }, HEAD = set('head'), HAND = set('handL', 'handR'), FOOT = set('footL', 'footR');
const armW = new Float32Array(N), headW = new Float32Array(N), handW = new Float32Array(N), footW = new Float32Array(N);
for (let i = 0; i < N; i++) { armW[i] = wOf(i, ARM.L) + wOf(i, ARM.R); headW[i] = wOf(i, HEAD); handW[i] = wOf(i, HAND); footW[i] = wOf(i, FOOT); }
const NB = (() => { const a = Array.from({ length: N }, () => new Set()); for (let t = 0; t < TRI.length; t += 3) for (let k = 0; k < 3; k++) { a[TRI[t + k]].add(TRI[t + (k + 1) % 3]); a[TRI[t + (k + 1) % 3]].add(TRI[t + k]); } return a.map((s) => [...s]); })();

// softened arm weight: gives sleeves and armholes a clean curve instead of following painted weights
const armS = (() => { let a = armW.slice(); for (let k = 0; k < 8; k++) { const b = a.slice(); for (let i = 0; i < N; i++) { let s = 0; for (const j of NB[i]) s += a[j]; b[i] = (a[i] + s / NB[i].length) / 2; } a = b; } return a; })();

// same neighbours, flat (fast to walk)
const NO = new Uint32Array(N + 1), NL = new Uint16Array(NB.reduce((s, a) => s + a.length, 0)); { let k = 0; for (let i = 0; i < N; i++) { NO[i] = k; for (const j of NB[i]) NL[k++] = j; } NO[N] = k; }
const cache = new Map();
/** Positions, normals, joints and measurements of one baked body. */
export function bodyOf(id) {
  if (cache.has(id)) return cache.get(id);
  const C = meta.chars[id]; if (!C) return null;
  const q = new Int16Array(buf, C.off, N * 3), P = new Float32Array(N * 3); for (let i = 0; i < P.length; i++) P[i] = q[i] * 2.6 / 32000;
  return registerBody(id, P, C.J, C.heel);
}
/** Measure a body (same vertex order as the baked ones) and make it available under `id`. Ridgeline registers its custom riders here. */
export function registerBody(id, P, J, heel, its = heel ? 70 : 24) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(TRI, 1)); g.computeVertexNormals();
  const Nn = g.attributes.normal.array;
  // torso cross-sections every 2 cm
  const y0 = J.hips[1] - 0.14, y1 = J.neck[1] + 0.02, rows = [];
  for (let y = y0; y <= y1; y += 0.02) { let rx = 0, zf = -9, zb = 9; for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.3 && Math.abs(P[i * 3 + 1] - y) < 0.016) { rx = Math.max(rx, Math.abs(P[i * 3])); zf = Math.max(zf, P[i * 3 + 2]); zb = Math.min(zb, P[i * 3 + 2]); } rows.push([y, rx, (zf - zb) / 2, (zf + zb) / 2, zf]); }
  const H = { top: 0, hw: 0, zf: -9, zb: 9 };
  for (let i = 0; i < N; i++) if (KIND[i] === 1 && headW[i] > 0.9) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; H.top = Math.max(H.top, y); if (y > J.eyeL[1] + 0.03) { H.hw = Math.max(H.hw, x); H.zf = Math.max(H.zf, z); H.zb = Math.min(H.zb, z); } }
  H.cy = J.eyeL[1]; H.cz = (H.zf + H.zb) / 2; H.hd = (H.zf - H.zb) / 2;
  // cloth surface: volume-preserving (Taubin) low-pass of the body, shared by every garment so layers stack cleanly
  const S = P.slice(), T = new Float32Array(N * 3);
  for (let k = 0; k < its * 2; k++) { const l = k & 1 ? -0.51 : 0.5; for (let i = 0; i < N; i++) { const a = NO[i], b = NO[i + 1], q = i * 3; let sx = 0, sy = 0, sz = 0; for (let e = a; e < b; e++) { const j = NL[e] * 3; sx += S[j]; sy += S[j + 1]; sz += S[j + 2]; } const d = 1 / Math.max(1, b - a); T[q] = S[q] + (sx * d - S[q]) * l; T[q + 1] = S[q + 1] + (sy * d - S[q + 1]) * l; T[q + 2] = S[q + 2] + (sz * d - S[q + 2]) * l; } S.set(T); }
  const D = new Float32Array(N); for (let i = 0; i < N; i++) { const q = i * 3; D[i] = Math.max(-0.03, Math.min(0.03, (S[q] - P[q]) * Nn[q] + (S[q + 1] - P[q + 1]) * Nn[q + 1] + (S[q + 2] - P[q + 2]) * Nn[q + 2])); }
  const r = { P, D, N: Nn, J, rows, H, heel, SI, SW }; cache.set(id, r); return r;
}
const rowAt = (rows, y) => { if (y <= rows[0][0]) return rows[0]; for (let i = 1; i < rows.length; i++) if (y <= rows[i][0]) { const a = rows[i - 1], b = rows[i], t = (y - a[0]) / (b[0] - a[0]); return a.map((v, k) => v + ((b[k] ?? v) - v) * t); } return rows[rows.length - 1]; };
const pw = (xs, ys) => (x) => { let i = 1; while (i < xs.length - 1 && x > xs[i]) i++; return ys[i - 1] + (x - xs[i - 1]) * (ys[i] - ys[i - 1]) / (xs[i] - xs[i - 1]); };

/** Runtime proportions for the rig (joints, hit sizes, grip offset). */
export function realProps(def) {
  const R = bodyOf(def.id), J = Object.fromEntries(BONES.map((b) => [b, R.J[b]]));
  return { ...def.body, J, legLen: J.hips[1], neckY: J.neck[1], neckLen: J.head[1] - J.neck[1], headR: (R.H.top - J.head[1]) / 2, hitR: Math.min(def.body.headR, 0.2), grip: 0.085, real: true, heroine: def.gender === 'f', natural: !!def.naturalArms, armOut: def.naturalArms ? 0.16 : def.gender === 'f' ? 0.05 : 0.2, chestZ: 0.4, front: def.naturalArms ? Math.max(...R.rows.map((r) => r[4])) + 0.05 : def.gender === 'f' ? 0.27 : 0.32 };
}

/** Outfit context on a realistic body. Same API as makeCtx() in body.js. */
export function makeRealCtx(rig, def, colors) {
  const R = bodyOf(def.id), { P, J, H } = R, B = def.body, OJ = jointPositions(B), fem = def.gender === 'f';
  let waist = J.chest[1]; if (fem) { let m = 9; for (const r of R.rows) if (r[0] > J.hips[1] + 0.05 && r[0] < J.upperArmL[1] - 0.2 && r[1] < m) { m = r[1]; waist = r[0]; } }
  const ox = [0, B.torso[0][0], B.legLen, B.waistY], ny = [0, J.hips[1] - 0.115, J.hips[1], waist];
  if (fem) { let m = -9, by = 0; for (const r of R.rows) if (r[0] > waist + 0.08 && r[0] < J.upperArmL[1] && r[4] > m) { m = r[4]; by = r[0]; } ox.push(B.shoulderY - 0.12); ny.push(by); }
  ox.push(B.shoulderY, B.neckY, B.neckY + 1); ny.push(J.upperArmL[1], J.neck[1] + 0.01, J.neck[1] + 1.01);
  const mapY = pw(ox, ny), invY = pw(ny, ox), lo = R.rows[0][0], hi = J.upperArmL[1] - 0.03;
  const oldRow = (y) => rowAt(B.torso.map((r) => [r[0], r[1], r[2], r[3] ?? 0]), y);
  // limb measurements: length ratio + radius ratio
  const seg = {}; for (const s of ['upperArm', 'foreArm', 'thigh', 'shin']) {
    const nx = { upperArm: 'foreArm', foreArm: 'hand', thigh: 'shin', shin: 'foot' }[s], a = J[s + 'L'], b = J[nx + 'L'], L = a[1] - b[1], oL = OJ[s + 'L'][1] - OJ[nx + 'L'][1];
    let r = 0, c = 0; const S = set(s + 'L'); for (let i = 0; i < N; i++) if (wOf(i, S) > 0.9 && Math.abs((a[1] - P[i * 3 + 1]) / L - 0.45) < 0.1) { r += Math.hypot(P[i * 3] - a[0], P[i * 3 + 2] - a[2]); c++; }
    seg[s] = { L, oL, k: (r / Math.max(1, c)) / ((B[s + 'R'][0] + B[s + 'R'][1]) / 2) };
  }
  let nr = 0; for (let i = 0; i < N; i++) if (Math.abs(P[i * 3 + 1] - J.neck[1] - 0.05) < 0.012 && armW[i] < 0.05) nr = Math.max(nr, Math.abs(P[i * 3])); nr = Math.min(nr, fem ? 0.075 : 0.12);
  const oh = [OJ.head[0], OJ.head[1] + B.headR * 0.95, OJ.head[2]], gear = colors.hatOn ? (fem ? 1.34 : 1.16) : fem ? colors.gear ?? 1.12 : 1.06, hs = [gear * H.hw / (B.headR * 0.95), gear * (H.top - H.cy) / (B.headR * 0.98), gear * H.hd / (B.headR * 0.98)];
  const cH = Math.cos(R.heel * Math.PI / 180), sH = Math.sin(R.heel * Math.PI / 180);
  /** design-space point on `bone` -> baked-body point */
  const warp = (bone, p) => {
    let [x, y, z] = p; const s = bone.slice(0, -1), side = bone.slice(-1);
    if (bone === 'head') return [(x - oh[0]) * hs[0], H.cy + (y - oh[1]) * hs[1], H.cz + (z - oh[2]) * hs[2]];
    if (seg[s]) { const a = OJ[bone], b = J[bone], k = seg[s]; return [b[0] + (x - a[0]) * k.k, b[1] + (y - a[1]) * k.L / k.oL, b[2] + (z - a[2]) * k.k]; }
    if (s === 'hand') { const a = OJ[bone], b = J[bone]; return [b[0] + (x - a[0]) * 0.9, b[1] + (y - a[1]) * 0.9, b[2] + (z - a[2]) * 0.9]; }
    if (s === 'foot') { const a = OJ[bone], b = J[bone], X = (x - a[0]) * 0.95, Y = y - a[1], Z = (z - a[2]) * 0.95; return [b[0] + X, b[1] + Y * cH - Z * sH, b[2] + Y * sH + Z * cH]; }
    const Y = mapY(y); if (bone === 'neck') { const k = nr / B.neckR, r = rowAt(R.rows, J.neck[1]); return [x * k, Y, (z - 0) * k + r[3] * 0.6]; }
    const n = rowAt(R.rows, Math.min(hi, Math.max(lo, Y))), w = oldRow(Math.min(B.shoulderY - 0.03, Math.max(B.torso[1][0], y)));
    return [x * n[1] / w[1], Y, n[3] + (z - w[3]) * n[2] / w[2]];
  };
  const unTorso = (x, y, z) => { const Y = invY(y), n = rowAt(R.rows, Math.min(hi, Math.max(lo, y))), w = oldRow(Math.min(B.shoulderY - 0.03, Math.max(B.torso[1][0], Y))); return [x * w[1] / n[1], Y, w[3] + (z - n[3]) * w[2] / n[2]]; };
  const covered = new Uint8Array(N);

  /** Fitted garment: the part of the body surface where field(i) >= 0, pushed out by inf(i), with a finished hem. */
  function garment(field, inf, color, opts = {}) {
    const Fs = (Array.isArray(field) ? field : [field]).map((fn) => { const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = KIND[i] === 1 ? fn(i) : -1; return a; }), f = Fs[0].slice(), off = typeof inf === 'function' ? inf : () => inf;
    for (let k = 1; k < Fs.length; k++) for (let i = 0; i < N; i++) f[i] = Math.min(f[i], Fs[k][i]);
    if (opts.cut !== false) for (let i = 0; i < N; i++) if (f[i] > (opts.coverAt ?? 0.014)) covered[i] = 1;
    const pos = [], nor = [], si = [], sw = [], idx = [], map = new Map(), inner = [], src = ctx.track ? [] : null;   // src: which skin vertices each cloth vertex lies on
    // cloth may only sink below the original skin where that skin is fully removed (every neighbour covered too)
    const inside = (a) => { if (f[a] <= 0.014) return false; for (let e = NO[a]; e < NO[a + 1]; e++) if (f[NL[e]] <= 0.014) return false; return true; };
    const memo = new Map(), one = (a) => { let r = memo.get(a); if (r) return r; const nx = R.N[a * 3], nY = R.N[a * 3 + 1] * (opts.level ? 0.1 : 1), nz = R.N[a * 3 + 2], d0 = opts.cut === false ? 0 : R.D[a], d = d0 > 0 ? d0 : !inside(a) ? 0 : d0 * Math.min(1, Math.max(0, (f[a] - 0.025) / 0.03)), e = off(a) + d; r = [P[a * 3] + nx * e, P[a * 3 + 1] + nY * e, P[a * 3 + 2] + nz * e]; memo.set(a, r); return r; };
    // point of the clipped triangle: v = its 3 vertices, w = barycentric weights, k = field that cut it (-1 = original vertex)
    const put = (v, w, k) => {
      const nzr = w.map((x, c) => (x > 1e-7 ? c : -1)).filter((c) => c >= 0); let key = -1;
      if (nzr.length === 1) key = v[nzr[0]]; else if (nzr.length === 2 && k >= 0) { const a = v[nzr[0]], b = v[nzr[1]]; key = ((k + 1) * N + Math.min(a, b)) * N + Math.max(a, b); }
      if (key >= 0 && map.has(key)) return map.get(key);
      const id = pos.length / 3, p = [0, 0, 0], q = [0, 0, 0], m = new Map(); if (key >= 0) map.set(key, id);
      for (const c of nzr) { const a = v[c], o1 = one(a); for (let e = 0; e < 3; e++) { p[e] += o1[e] * w[c]; q[e] += P[a * 3 + e] * w[c]; } for (let e = 0; e < 4; e++) { const s = SW[a * 4 + e] / 255 * w[c]; if (s) m.set(SI[a * 4 + e], (m.get(SI[a * 4 + e]) ?? 0) + s); } }
      pos.push(p[0], p[1], p[2]); inner.push(q); src?.push(nzr.map((c) => [v[c], w[c]]));
      const e = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), s = e.reduce((a, b) => a + b[1], 0); for (let c = 0; c < 4; c++) { si.push(e[c]?.[0] ?? 0); sw.push((e[c]?.[1] ?? 0) / s); }
      return id;
    };
    const hem = [];
    for (let t = 0; t < TRI.length; t += 3) {
      const a = TRI[t], b = TRI[t + 1], c = TRI[t + 2]; let skip = false, whole = true;
      for (const g of Fs) { const x = g[a] >= 0, y = g[b] >= 0, z = g[c] >= 0; if (!x && !y && !z) { skip = true; break; } if (!(x && y && z)) whole = false; }
      if (skip) continue; const v = [a, b, c]; let poly = [[[1, 0, 0], -1], [[0, 1, 0], -1], [[0, 0, 1], -1]];
      if (!whole) for (let k = 0; k < Fs.length && poly.length; k++) {
        const g = Fs[k], val = (w) => w[0] * g[a] + w[1] * g[b] + w[2] * g[c], out = [];
        for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], x = val(p[0]), y = val(q[0]); if (x >= 0) out.push(p); if ((x >= 0) !== (y >= 0)) { const u = x / (x - y); out.push([p[0].map((s, e) => s + (q[0][e] - s) * u), k]); } }
        poly = out;
      }
      if (poly.length < 3) continue; const ids = poly.map((p) => put(v, p[0], p[1]));
      for (let k = 1; k < ids.length - 1; k++) idx.push(ids[0], ids[k], ids[k + 1]);
      if (!whole) for (let i = 0; i < poly.length; i++) { const j = (i + 1) % poly.length; for (const g of Fs) { const z = (w) => Math.abs(w[0] * g[a] + w[1] * g[b] + w[2] * g[c]); if (z(poly[i][0]) < 1e-6 && z(poly[j][0]) < 1e-6) { hem.push([ids[i], ids[j]]); break; } } }
    }
    if (!pos.length) return;
    const relax = (passes) => {   // stretched cloth: spans small bumps instead of following them (the hem stays put)
      const n = pos.length / 3, nb = Array.from({ length: n }, () => new Set()), fix = new Set(hem.flat());
      for (let t = 0; t < idx.length; t += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { nb[idx[t + a]].add(idx[t + b]); nb[idx[t + b]].add(idx[t + a]); }
      for (let it = 0; it < passes * 2; it++) {   // shrink / inflate pairs keep the volume
        const k = it % 2 ? -0.53 : 0.5, c = pos.slice();
        for (let i = 0; i < n; i++) if (!fix.has(i) && nb[i].size) for (let e = 0; e < 3; e++) { let s = 0; for (const j of nb[i]) s += c[j * 3 + e]; pos[i * 3 + e] = c[i * 3 + e] + k * (s / nb[i].size - c[i * 3 + e]); }
      }
    };
    // near an open edge the cloth keeps lying on the body (pin = rings left alone, then a ramp), so no skin shows beside the gap
    const settle = (passes, pin, ramp) => {
      const raw = pos.slice(); relax(passes); if (!opts.open && !opts.pin) return;
      const ring = new Int16Array(pos.length / 3).fill(99); for (const e of hem) ring[e[0]] = ring[e[1]] = 0;
      for (let k = 1; k < pin + ramp; k++) for (let t = 0; t < idx.length; t += 3) { const v = [idx[t], idx[t + 1], idx[t + 2]]; if (Math.min(ring[v[0]], ring[v[1]], ring[v[2]]) === k - 1) for (const a of v) if (ring[a] > k) ring[a] = k; }
      for (let i = 0; i < ring.length; i++) { const u = Math.max(0, ring[i] - pin) / ramp; if (u < 1) { const w = u * u * (3 - 2 * u); for (let e = 0; e < 3; e++) pos[i * 3 + e] = raw[i * 3 + e] + (pos[i * 3 + e] - raw[i * 3 + e]) * w; } }
    };
    const dome = () => {   // moulded cups, big version: the front of each cup is replaced by the best-fitting smooth curved surface
      const n = pos.length / 3, ss = (u) => { const t = Math.min(1, Math.max(0, u)); return t * t * (3 - 2 * t); };
      for (const sg of [1, -1]) {
        let zm = -9; for (let i = 0; i < n; i++) if (pos[i * 3] * sg > 0.03) zm = Math.max(zm, pos[i * 3 + 2]);
        const cx = sg * opts.dome[0], cy = J.hips[1] + opts.dome[1], R0 = opts.dome[2], X = (i) => (pos[i * 3] - cx) / R0, Y = (i) => (pos[i * 3 + 1] - cy) / R0;
        const f = (a, b) => [1, a, b, a * a, a * b, b * b], A = Array.from({ length: 6 }, () => new Array(7).fill(0)), use = [];
        for (let i = 0; i < n; i++) if (pos[i * 3] * sg > 0 && pos[i * 3 + 2] > zm - 0.09 && Math.hypot(X(i), Y(i)) < 1.25) { use.push(i); const v = f(X(i), Y(i)); for (let a = 0; a < 6; a++) { for (let b = 0; b < 6; b++) A[a][b] += v[a] * v[b]; A[a][6] += v[a] * pos[i * 3 + 2]; } }
        for (let a = 0; a < 6; a++) { let p = a; for (let b = a; b < 6; b++) if (Math.abs(A[b][a]) > Math.abs(A[p][a])) p = b; [A[a], A[p]] = [A[p], A[a]]; for (let b = 0; b < 6; b++) if (b !== a) { const k = A[b][a] / A[a][a]; for (let c = a; c < 7; c++) A[b][c] -= k * A[a][c]; } }
        const q = A.map((v, a) => v[6] / v[a]);
        for (const i of use) { const w = ss((1.25 - Math.hypot(X(i), Y(i))) / 0.4) * ss((pos[i * 3 + 2] - zm + 0.09) / 0.045), z1 = f(X(i), Y(i)).reduce((t, v, a) => t + v * q[a], 0) + 0.002; pos[i * 3 + 2] += (z1 - pos[i * 3 + 2]) * w; }
      }
    };
    if (opts.dome) dome();
    if (opts.even) {   // moulded cups: the front of each cup becomes one smooth dome, whatever is underneath
      const n = pos.length / 3, nb = Array.from({ length: n }, () => new Set()), rim = new Set(hem.flat());
      for (let t = 0; t < idx.length; t += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { nb[idx[t + a]].add(idx[t + b]); nb[idx[t + b]].add(idx[t + a]); }
      for (const sg of [1, -1]) {
        let zm = -9; for (let i = 0; i < n; i++) if (pos[i * 3] * sg > 0.03) zm = Math.max(zm, pos[i * 3 + 2]);
        let cx = 0, cy = 0, k = 0; for (let i = 0; i < n; i++) if (pos[i * 3] * sg > 0.03 && pos[i * 3 + 2] > zm - 0.03) { cx += pos[i * 3]; cy += pos[i * 3 + 1]; k++; } cx /= k; cy = cy / k + (opts.evenY ?? 0);
        const d2 = (i) => ((pos[i * 3] - cx) ** 2 + (pos[i * 3 + 1] - cy) ** 2) / opts.even ** 2, in0 = []; for (let i = 0; i < n; i++) if (!rim.has(i) && pos[i * 3] * sg > 0 && pos[i * 3 + 2] > zm - 1.35 * opts.even && d2(i) < 1) in0.push(i);
        const lift = in0.map((i) => (opts.lift ?? 4.4) * opts.even ** 2 * (1 - d2(i)));
        for (let it = 0; it < 150; it++) for (const i of in0) for (let e = 0; e < 3; e++) { let s = 0; for (const j of nb[i]) s += pos[j * 3 + e]; pos[i * 3 + e] = s / nb[i].size; }
        in0.forEach((i, c) => { pos[i * 3 + 2] += lift[c]; });
      }
    }
    if (opts.relax) settle(opts.relax, 1, 3);
    for (let lv = 0; lv < (opts.sub ?? 0); lv++) {   // finer cloth mesh: every triangle in four, so big curves are not faceted
      const mid = new Map(), half = (a, b) => {
        const key = Math.min(a, b) * 1e6 + Math.max(a, b); if (mid.has(key)) return mid.get(key);
        const id = pos.length / 3, m = new Map(), q = []; mid.set(key, id);
        for (let e = 0; e < 3; e++) { pos.push((pos[a * 3 + e] + pos[b * 3 + e]) / 2); q.push((inner[a][e] + inner[b][e]) / 2); } inner.push(q); src?.push([...src[a], ...src[b]].map(([i, u]) => [i, u / 2]));
        for (const v of [a, b]) for (let e = 0; e < 4; e++) if (sw[v * 4 + e]) m.set(si[v * 4 + e], (m.get(si[v * 4 + e]) ?? 0) + sw[v * 4 + e]);
        const w = [...m].sort((p, r) => r[1] - p[1]).slice(0, 4), t = w.reduce((p, r) => p + r[1], 0); for (let e = 0; e < 4; e++) { si.push(w[e]?.[0] ?? 0); sw.push((w[e]?.[1] ?? 0) / t); }
        return id;
      };
      for (const t of idx.splice(0).reduce((l, v, i) => (i % 3 ? l[l.length - 1].push(v) : l.push([v]), l), [])) { const [a, b, c] = t, d = half(a, b), e = half(b, c), f2 = half(c, a); idx.push(a, d, f2, d, b, e, f2, e, c, d, e, f2); }
      for (const [a, b] of hem.splice(0)) { const m = half(a, b); hem.push([a, m], [m, b]); }
    }
    if (opts.sub && opts.relax) settle(20, 2, 4);
    if (opts.dome) dome();   // again on the fine mesh: the smoothing above can pull small points out of it
    // Fine fabric relief is applied after subdivision so smoothing doesn't erase it.
    if (opts.relief) for (let i = 0; i < pos.length; i += 3) opts.relief(pos, i);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); for (const v of g.attributes.normal.array) nor.push(v);
    const rim = new Map(), rimOf = (i) => { if (!rim.has(i)) { rim.set(i, pos.length / 3); pos.push(...inner[i]); src?.push(src[i]); nor.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); for (let c = 0; c < 4; c++) { si.push(si[i * 4 + c]); sw.push(sw[i * 4 + c]); } } return rim.get(i); };
    if (!opts.surfaceOnly) for (const [a, b] of hem) { const c = rimOf(a), d = rimOf(b); idx.push(a, d, b, a, c, d, a, b, d, a, d, c); }
    let lined = null; if (opts.lining) { lined = inner.map((q) => opts.lining(q[0], q[1], q[2])); for (const [i, r] of rim) lined[r] = lined[i]; }   // measured on the skin, like the cups themselves
    return rig.addSkinned({ pos, nor, idx, si, sw, src, hem, rim, lined }, opts.colorAt ? (x, y, z) => opts.colorAt(x, y, z) : color, opts);
  }
  const y = (i) => P[i * 3 + 1], x = (i) => P[i * 3], z = (i) => P[i * 3 + 2];
  // upper edge of the ultra low shorts: lowest at the front, rising to the hips and the back
  const lowTop = (i) => J.hips[1] - 0.032 + 0.22 * (Math.hypot(x(i), 0.05) - 0.05) + 0.05 * Math.min(1, Math.max(0, (0.04 - z(i)) / 0.12));
  const wrapCol = (color, un) => (typeof color === 'function' ? (X, Y, Z) => color(...un(X, Y, Z)) : color);

  // Use one opaque lining even when both a skirt and its outfit request it.
  let underlayer;
  function onyxBrief(top = -0.012, lift = 0.009, lining = false) {
    if (underlayer) return underlayer;
    const waist = Math.max(-0.055, Math.min(-0.012, top));
    const h = i => y(i) - J.hips[1], hip = i => 0.05 - armW[i];
    const edge = i => {
      const u = Math.min(1, Math.max(0, (h(i) + 0.132) / (waist + 0.132)));
      const f = Math.min(1, Math.max(0, (z(i) + 0.03) / 0.09));
      if (lining) {
        // A continuous opaque gusset. Keep the centre broad enough at the
        // leg joint; the ends flare slightly without wrapping onto the hips.
        const front = 0.023 + 0.015 * u * (2 - u);
        const back = 0.020 + 0.006 * u;
        const width = back + f*f*(3-2*f) * (front - back);
        return Math.min(h(i) + 0.132, width - Math.abs(x(i)));
      }
      const front = 0.021 + 0.042 * u + 0.13 * u ** 4;
      const back = 0.011 + 0.009 * u + 0.17 * u ** 9;
      return Math.min(h(i) + 0.132, back + f*f*(3-2*f) * (front - back) - Math.abs(x(i)));
    };
    const finish = { outline: 0, sub: 1, relax: 14, rough: 0.32, metal: 0.06, coverAt: 0.002 };
    const fields = [edge, i => waist - h(i), hip];
    const panel = garment(fields, lift, colors.skin, lining
      ? { ...finish, rough: .78, metal: 0, relax: 3, cut: false }
      : finish);
    if (!panel) return;
    panel.userData.brief = 'satin';
    if (lining) { panel.userData.seamless = true; return underlayer = panel; }
    // Bind the leg openings and run a continuous band around the hips.
    const trim = new THREE.Color(colors.skin).multiplyScalar(0.42).getHex();
    const binding = { ...finish, rough: 0.53, coverAt: 9, surfaceOnly: true };
    const hem = garment([...fields, i => 0.006 - edge(i)], lift + 0.002, trim, binding);
    const band = garment([i => waist + 0.003 - h(i), i => h(i) - waist + 0.008, hip],
      lift + 0.0025, trim, { ...binding, surfaceOnly: false });
    for (const g of [hem, band]) if (g) g.userData.brief = 'binding';
    underlayer = panel;
    return panel;
  }

  const ctx = {
    hem: (x,z,h) => h,
    onyxBrief,
    skirtBrief(top = -0.03) { return onyxBrief(Math.min(top, -0.028), 0.0035, true); },
    rig, B, J: OJ, C: colors, def, F: def.face ?? {}, real: R, garment, covered, mapY, armShare: (i) => armS[i],
    torsoShell(a, b, color, inf = 0.014, opts = {}) {
      const Y0 = mapY(a), Y1 = mapY(b), fl = opts.flare;
      const dip = opts.neck ? (i) => (z(i) > 0 ? opts.neck * Math.exp(-((x(i) / 0.062) ** 2)) : 0) : () => 0;   // sweetheart neckline
      const up = opts.rise ? (i) => (z(i) > 0 ? opts.rise * Math.exp(-((x(i) / 0.06) ** 2)) : 0) : () => 0;   // hem arched up between the cups
      garment([(i) => y(i) - Y0 - up(i) + (opts.band ? dip(i) : 0), (i) => Y1 + (opts.band ? up(i) : 0) - dip(i) - y(i), (i) => (0.45 - armS[i]) * 0.12, ...(opts.front ? [(i) => z(i) - opts.front] : []), ...(opts.open ? [(i) => (z(i) > 0 ? Math.abs(x(i)) - opts.open : 1)] : [])], (i) => inf * 0.55 + (fl ? fl((y(i) - Y0) / (Y1 - Y0)) : 0), wrapCol(color, unTorso), { ...opts });
    },
    limbShell(sg, from, to, color, inf = 0.014, opts = {}) {
      const M = seg[sg], arm = sg.endsWith('Arm');
      for (const side of opts.side ? [opts.side] : arm ? ['L', 'R'] : ['LR']) {
        const both = side === 'LR', j = J[sg + side[0]], s = side === 'R' ? -1 : 1, oj = OJ[sg + side[0]], y0 = j[1] - to * M.L, y1 = from <= 0 && sg === "upperArm" ? 99 : j[1] - from * M.L;
        const un = (X, Y, Z) => [both && X < 0 ? -oj[0] + (X + j[0]) / M.k : oj[0] + (X - j[0]) / M.k, oj[1] + (Y - j[1]) * M.oL / M.L, oj[2] + (Z - j[2]) / M.k];
        garment([(i) => y(i) - y0, (i) => y1 - y(i), (i) => (arm ? (armS[i] - 0.4) * 0.12 : 0.05 - handW[i] - armW[i]), ...(both ? [] : [(i) => (s * x(i) > 0 ? 1 : -1)])],
          (i) => inf * 0.6 + (arm ? 1 : Math.min(1, Math.max(0, (Math.abs(x(i)) - 0.012) / 0.05))) * (opts.flare ? opts.flare * 0.8 * (j[1] - from * M.L - y(i)) / ((to - from) * M.L) : 0), wrapCol(color, un), { ...opts, flare: undefined });
      }
    },
    /** Halter bikini: lined triangle cups + under-band + neck straps, and a high-cut bottom with a bound waist. */
    bikini(color, trim, o = {}) {
      let a = -1; for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.2 && footW[i] < 0.1) { if (y(i) > waist + 0.08 && y(i) < J.upperArmL[1] - 0.05 && x(i) > 0.03 && (a < 0 || z(i) > z(a))) a = i; }
      let sx = 0, sy = 0, sn = 0; for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.2 && x(i) > 0.02 && y(i) > waist + 0.08 && z(i) > z(a) - 0.05) { sx += x(i); sy += y(i); sn++; }
      const ax = sx / sn, ay = sy / sn, G = 1 + 4 * Math.max(0, z(a) - 0.187), yb = ay - 0.085 * G, yt = Math.min(ay + 0.15 * G, J.upperArmL[1] - 0.02), xt = ax * 0.92, M = { rough: 0.35, ...o }, ab = (i) => Math.abs(x(i)), t = (i) => (y(i) - yb) / (yt - yb);
      garment([(i) => y(i) - yb, (i) => yt - y(i), (i) => z(i) - 0.02, (i) => (ab(i) - 0.006 - (o.gap ?? 0) - (xt - 0.012 - (o.gap ?? 0)) * Math.max(0, t(i))), (i) => (ax + 0.125 * G - (ax + 0.125 * G - xt - 0.006) * t(i)) - ab(i), (i) => (0.4 - armS[i]) * 0.12], 0.009, color, M);
      garment([(i) => y(i) - yb + 0.012, (i) => yb + 0.006 - y(i), (i) => 0.4 - armS[i]], 0.011, color, M);
      const yn = J.neck[1] + 0.035, lx = (i) => xt + (0.05 - xt) * (y(i) - yt) / (yn - yt);   // straps lie on the skin
      garment([(i) => y(i) - yt + 0.012, (i) => yn - y(i), (i) => z(i) + 0.03, (i) => ab(i) - lx(i) + 0.008, (i) => lx(i) + 0.008 - ab(i)], 0.007, color, M);
      onyxBrief();
      const f = rowAt(R.rows, yb), ring = (X, Y, Z, r) => rig.add(Y > waist ? 'chest' : 'hips', new THREE.TorusGeometry(r, 0.005, 8, 20).translate(X, Y, Z), trim, { metal: 0.9, rough: 0.25 });
      let zc = -9; for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.2 && ab(i) < 0.02 && Math.abs(y(i) - yb) < 0.02) zc = Math.max(zc, z(i)); ring(0, yb + 0.004, zc + 0.012, 0.018);
      garment([(i) => y(i) - waist + 0.02 - 0.1 * ab(i), (i) => waist - 0.014 + 0.1 * ab(i) - y(i), (i) => 0.05 - armW[i]], 0.005, trim, { metal: 0.9, rough: 0.25 });   // belly chain
    },
    /** Stick-on strapless top: two separate rounded halves, each from `gap` beside the breastbone to under the arm, nothing between or behind. within: [low, high] keeps them inside a garment worn over them. */
    cups(color, gap, o = {}) {
      const yc = J.hips[1] + (o.y ?? 0.345), h = o.h ?? 0.098, end = o.end ?? 0.31, sc = (gap + end) / 2, w = (end - gap) / 2, s = (i) => Math.abs(x(i)) + (Math.abs(x(i)) > 0.12 ? Math.max(0, 0.1 - z(i)) : 0);
      garment([(i) => (1 - Math.abs((s(i) - sc) / w) ** 4 - Math.abs((y(i) - yc) / h) ** 4) * 0.05, (i) => Math.abs(x(i)) - gap * 0.9, (i) => z(i) - (o.back ?? -0.03), (i) => (0.45 - armS[i]) * 0.12, ...(o.within ? [(i) => y(i) - mapY(o.within[0]), (i) => mapY(o.within[1]) - y(i)] : [])], o.inf ?? 0.011, color, { relax: 45, sub: 1, coverAt: 0.004, even: 0.045, open: 1, ...o });
    },
    /** Two solid rounded-triangle cups, point up towards the neck cord. Returns lining(x, y, z): 1 over the cups, fading to 0 just outside them (skin positions) (for a sheer cloth on top). */
    triCups(color, o = {}) {
      const yc = J.hips[1] + (o.y ?? 0.326), h = o.h ?? 0.08, w = o.w ?? 0.086, sc = o.at ?? 0.144, tip = o.tip ?? 0.105, top = mapY(o.top ?? 1.605) - yc, y0 = mapY(1.398), y1 = mapY(1.414), fade = o.fade ?? 0.018, lap = o.lap ?? 0.005;
      const edge = (X, Y, Z) => {   // about the distance to the outline, positive inside
        const s = Math.abs(X) + (Math.abs(X) > 0.12 ? Math.max(0, 0.1 - Z) : 0), d = Y - yc; if (d < 0) return (1 - (Math.abs((s - sc) / w) ** 3 + (-d / h) ** 3) ** (1 / 3)) * w;
        const t = Math.min(1, d / top); return Math.min(w * (1 - 0.92 * t ** 1.1) - Math.abs(s - sc - (tip - sc) * t), top - d);
      };
      garment([(i) => edge(x(i), y(i), z(i)), (i) => z(i) - (o.back ?? 0.035), (i) => (0.45 - armS[i]) * 0.12, (i) => y(i) - mapY(o.low ?? 1.385), (i) => mapY(o.high ?? 1.615) - y(i)], o.inf ?? 0.006, color, { relax: 45, sub: 1, even: 0.045, open: 1, coverAt: 0, outline: 0, ...o });
      return (X, Y, Z) => { const t = Z < 0 ? 0 : Math.min(1, Math.max(0, 1 + (edge(X, Y, Z) + lap) / fade)); return t * t * (3 - 2 * t) * Math.min(1, Math.max(0, (Y - y0) / (y1 - y0))); };
    },
    /** Fine chain between two stick-on cups: small links hanging in a shallow curve in front of the breastbone. */
    cupChain(color, gap, dy, sag = 0.022) {
      const Y = J.hips[1] + dy, half = gap + 0.012, n = 15; let zf = -9; for (let i = 0; i < N; i++) if (KIND[i] === 1 && Math.abs(Math.abs(x(i)) - half) < 0.03 && Math.abs(y(i) - Y) < 0.025 && armS[i] < 0.2) zf = Math.max(zf, z(i));
      const M = { metal: 0.9, rough: 0.2, outline: 0 }, link = 2 * half / n;
      for (let k = 0; k <= n; k++) { const t = 2 * k / n - 1, g = new THREE.TorusGeometry(link * 0.62, 0.0017, 6, 12); g.scale(1, 0.62, 1).rotateX(k % 2 ? 1.25 : 0.25).rotateZ(Math.atan(2 * t * sag / half)).translate(t * half, Y - sag * (1 - t * t), zf + 0.02 - 0.006 * (1 - t * t)); rig.add('chest', g, color, M); }
      for (const q of [1, -1]) rig.add('chest', new THREE.SphereGeometry(0.0065, 12, 8).translate(q * half, Y, zf + 0.018), color, M);
    },
    /** Shorts cut very low on the hips (higher at the back), with a clean stripe down each side. */
    lowShorts(color, stripe, leg, o = {}) {
      const Y0 = Math.min(J.thighL[1] - leg * seg.thigh.L, J.hips[1] - 0.155), top = lowTop, F = [(i) => y(i) - Y0, (i) => top(i) - y(i), (i) => 0.05 - armW[i]];
      garment(F, 0.006, color, o);
      if (o.belt) {   // belt along the same low line, with a buckle on the front
        garment([(i) => y(i) - top(i) + 0.03, (i) => top(i) + 0.008 - y(i), (i) => 0.05 - armW[i]], 0.015, o.belt, { rough: 0.5, coverAt: 9 });
        const Y = J.hips[1] - 0.043; let zf = -9; for (let i = 0; i < N; i++) if (KIND[i] === 1 && Math.abs(x(i)) < 0.03 && Math.abs(y(i) - Y) < 0.025) zf = Math.max(zf, z(i));
        rig.add('hips', new THREE.TorusGeometry(0.021, 0.005, 8, 4).rotateZ(Math.PI / 4).scale(1.25, 1, 1).translate(0, Y, zf + 0.02), o.buckle, { metal: 0.9, rough: 0.25 });
      }
      if (stripe) garment([...F, (i) => 0.02 - z(i), (i) => z(i) + 0.02, (i) => Math.abs(x(i)) - 0.1], 0.0085, stripe, { ...o, coverAt: 9, outline: 0 });
    },
    /** Thong straps showing above low shorts: out of the waistband at the front, high over each hip, meeting in a T at the back. */
    thongStraps(color, o = {}) {
      const h = o.width ?? 0.0075, u = (i) => Math.hypot(x(i), 0.04) - 0.04, k = (i) => { const t = Math.min(1, Math.max(0, (z(i) + 0.06) / 0.1)); return t * t * (3 - 2 * t); };
      const c = (i) => J.hips[1] + k(i) * (-0.055 + 0.8 * u(i)) + (1 - k(i)) * (0.042 + 0.21 * u(i)), M = { rough: 0.4, coverAt: 9, ...o };
      garment([(i) => y(i) - c(i) + h, (i) => c(i) + h - y(i), (i) => y(i) - lowTop(i) + 0.002, (i) => 0.05 - armW[i]], 0.009, color, M);
      garment([(i) => c(i) + h * 0.5 - y(i), (i) => y(i) - lowTop(i) + 0.002, (i) => (y(i) - J.hips[1]) * 0.55 + 0.004 - x(i), (i) => (y(i) - J.hips[1]) * 0.55 + 0.004 + x(i), (i) => -0.02 - z(i)], 0.009, color, M);
    },
    /** Small navel piercing: a bead, a ring and a hanging drop, carried by the skin around the navel. */
    navelRing(metal, gem) {
      const Y = J.hips[1] + (def.navel ?? 0.166); let b = -1, m = 9; for (let i = 0; i < N; i++) if (KIND[i] === 1 && z(i) > 0.03) { const d = x(i) ** 2 + (y(i) - Y) ** 2; if (d < m) { m = d; b = i; } }
      let zl = z(b); for (let i = 0; i < N; i++) if (KIND[i] === 1 && Math.abs(x(i)) < 0.025 && y(i) < Y && y(i) > Y - 0.065) zl = Math.max(zl, z(i));   // the belly curves out below the navel: the pendant rests on it
      const drop = zl - z(b); const Z = z(b) + 0.003, put = (g, dy, dz, c, op) => { g.translate(0, Y + dy, Z + dz); const n = g.attributes.position.count, si = [], sw = []; for (let i = 0; i < n; i++) for (let e = 0; e < 4; e++) { si.push(SI[b * 4 + e]); sw.push(SW[b * 4 + e] / 255); } rig.addSkinned({ pos: g.attributes.position.array, nor: g.attributes.normal.array, idx: g.index.array, si, sw }, c, { outline: 0, ...op }); };
      const M = { metal: 0.9, rough: 0.2 };
      put(new THREE.SphereGeometry(0.0055, 12, 8), 0, 0.003, metal, M);
      put(new THREE.TorusGeometry(0.0065, 0.0016, 8, 18), -0.01, 0.006 + drop * 0.3, metal, M);
      put(new THREE.CylinderGeometry(0.0012, 0.0012, 0.016, 6), -0.024, 0.007 + drop * 0.7, metal, M);
      put(new THREE.SphereGeometry(0.0065, 12, 10).scale(0.8, 1.35, 0.8), -0.038, 0.008 + drop, gem, { rough: 0.12, emissive: 0.15 });
    },
    brief() { ctx.skirtBrief(); },
    slimBrief(cord) {
      onyxBrief();
      const top = J.hips[1] - 0.012;
      for (const q of [1, -1]) { let b = -1, m = 0; for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.05 && Math.abs(z(i)) < 0.05 && Math.abs(y(i) - top) < 0.012 && x(i) * q > m) { m = x(i) * q; b = i; } if (b >= 0) rig.add('hips', new THREE.SphereGeometry(1, 12, 8).scale(0.004, 0.012, 0.012).translate(x(b) + q * 0.011, top, z(b)), cord, { metal: 0.9, rough: 0.25, outline: 0 }); }
    },
    /** Tight mini skirt: one tube stretched round both thighs, skinned to hips + legs. Returns surface(y01, angle) for trims.
     *  sheer: see-through cloth over the briefs (the skin under it is kept), with a solid band along the bottom edge.
     *  flare(t, angle): extra distance from the body, t = 0 at the top .. 1 at the hem: a loose, pleated skirt that still swings with the legs. */
    tightSkirt(top, leg, color, o = {}) {
      const Y1 = mapY(top), Y0 = Math.min(J.thighL[1] - leg * seg.thigh.L, J.hips[1] - 0.155) - 0.012, n = o.n ?? 18, K = o.sheer || o.flare ? 144 : 72, pad = o.pad ?? 0.028, G = [];
      const ids = []; for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.05 && y(i) > Y0 - 0.03 && y(i) < Y1 + 0.03) ids.push(i);
      for (let r = 0; r <= n; r++) {
        const Y = Y1 + (Y0 - Y1) * r / n, q = ids.filter((i) => Math.abs(y(i) - Y) < 0.016), zs = q.map(z), zc = (Math.max(...zs) + Math.min(...zs)) / 2, h = [];
        // radius along angle a of the convex outline = min over directions b of support(b) / cos(a - b)
        const sup = []; for (let b = 0; b < K; b++) { const t = b / K * 2 * Math.PI, s = Math.sin(t), c = Math.cos(t); let m = 0; for (const i of q) m = Math.max(m, x(i) * s + (z(i) - zc) * c); sup.push(m); }
        for (let a = 0; a < K; a++) { let m = 9; for (let b = 0; b < K; b++) { const c = Math.cos((a - b) / K * 2 * Math.PI); if (c > 0.2) m = Math.min(m, sup[b] / c); } h.push(m); }
        G.push({ Y, zc, h, q });
      }
      for (let it = 0; it < (o.flare ? 14 : 2); it++) { const c = G.map((g) => ({ zc: g.zc, h: g.h.slice() })); for (let r = 1; r < n; r++) { G[r].zc = (c[r - 1].zc + 2 * c[r].zc + c[r + 1].zc) / 4; G[r].h = G[r].h.map((v, a) => Math.max(v, (c[r - 1].h[a] + 2 * v + c[r + 1].h[a]) / 4)); } }
      if (!o.sheer && !o.flare) for (const i of ids) if (y(i) > Y0 + 0.03 && y(i) < Y1 - 0.02) covered[i] = 1;   // skin inside the tube is never visible
      const at = (r, a, e = 0) => { const g = G[r], t = a / K * 2 * Math.PI, d = g.h[a % K] + pad + e + (o.flare ? o.flare(r / n, t) : 0); return [Math.sin(t) * d, g.Y, g.zc + Math.cos(t) * d]; };
      const pos = [], si = [], sw = [], idx = [];
      const near = (q, X, Z, sg) => { let b = q[0], m = 9; for (const i of q) if (x(i) * sg >= 0) { const d = (x(i) - X) ** 2 + (z(i) - Z) ** 2; if (d < m) { m = d; b = i; } } return b; };
      // bone weights per grid point (left / right leg blended across the front), then smoothed so the cloth never creases
      let W = []; for (let r = 0; r <= n; r++) for (let a = 0; a < K; a++) {
        const p = at(r, a), u = Math.min(1, Math.max(0, (p[0] + 0.11) / 0.22)), k = u * u * (3 - 2 * u), v = new Array(BONES.length).fill(0);
        for (const [i, w] of [[near(G[r].q, Math.abs(p[0]), p[2], 1), k], [near(G[r].q, -Math.abs(p[0]), p[2], -1), 1 - k]]) for (let e = 0; e < 4; e++) v[SI[i * 4 + e]] += SW[i * 4 + e] / 255 * w;
        W.push(v);
      }
      for (let it = 0; it < 10 * (K / 72) ** 2; it++) W = W.map((v, c) => { const r = Math.floor(c / K), a = c % K, q = [r * K + (a + 1) % K, r * K + (a + K - 1) % K, Math.max(0, r - 1) * K + a, Math.min(n, r + 1) * K + a]; return v.map((x0, b) => x0 * 0.4 + 0.15 * (W[q[0]][b] + W[q[1]][b] + W[q[2]][b] + W[q[3]][b])); });
      for (let l = 0; l < 2; l++) for (let r = 0; r <= n; r++) for (let a = 0; a < K; a++) {
        const p = at(r, a, l ? -0.008 : 0); pos.push(...p);
        const w = W[r * K + a].map((v, b) => [b, v]).sort((A, B2) => B2[1] - A[1]).slice(0, 4), s = w.reduce((A, B2) => A + B2[1], 0); for (const [b, v] of w) { si.push(b); sw.push(v / s); }
      }
      const V = (l, r, a) => (l * (n + 1) + r) * K + a % K, quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
      for (let r = 0; r < n; r++) for (let a = 0; a < K; a++) { quad(V(0, r, a), V(0, r + 1, a), V(0, r + 1, a + 1), V(0, r, a + 1)); quad(V(1, r, a), V(1, r, a + 1), V(1, r + 1, a + 1), V(1, r + 1, a)); }
      for (let a = 0; a < K; a++) { quad(V(0, n, a), V(1, n, a), V(1, n, a + 1), V(0, n, a + 1)); quad(V(0, 0, a), V(0, 0, a + 1), V(1, 0, a + 1), V(1, 0, a)); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const nor = [...g.attributes.normal.array], put = (ix, col, op) => rig.addSkinned({ pos, nor, idx: ix, si, sw }, col, { rough: o.rough ?? 0.5, ...op }), shade = (X, Y, Z) => color((Y - Y0) / (Y1 - Y0), X, Y, Z);
      if (!o.sheer) put(idx, shade);
      else { const veil = [], band = []; for (let t = 0; t < idx.length; t += 3) (Math.min(...[0, 1, 2].map((e) => Math.floor(idx[t + e] / K) % (n + 1))) >= n - 1 ? band : Math.min(idx[t], idx[t + 1], idx[t + 2]) < (n + 1) * K ? veil : []).push(idx[t], idx[t + 1], idx[t + 2]);   // the silk is one sheet: no lining to shimmer at the sides
        put(veil, shade, { sheer: true, outline: 0 }); put(band, color(0), { ...o.band, outline: 0 }); }
      return (t, ang, e = 0) => at(Math.round((1 - t) * n), ((Math.round(ang / 360 * K) % K) + K) % K, e);
    },
    /** Fitted shorts from
 the top height down to `leg` (0..1) of the thigh, in one piece. */
    shorts(color, leg, top, rough) { const Y0 = Math.min(J.thighL[1] - leg * seg.thigh.L, J.hips[1] - 0.155), Y1 = mapY(top); garment([(i) => y(i) - Y0, (i) => Y1 - y(i), (i) => 0.05 - armW[i]], 0.006, wrapCol(color, unTorso), { rough }); },
    pair(bone, geo, color, opts = {}) { const m = geo.clone().scale(-1, 1, 1), a = m.index?.array; if (a) for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } geo.translate(...OJ[bone + 'L']); m.translate(...OJ[bone + 'R']); ctx.add(bone + 'L', geo, color, opts); ctx.add(bone + 'R', m, color, opts); },
    /** Free-form piece in design space: coloured there, then warped onto the real body. */
    add(bone, geo, color, opts = {}) {
      const p = geo.attributes.position, d = p.array.slice(), fn = typeof color === 'function' ? color : null;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, ...warp(bone, [d[i * 3], d[i * 3 + 1], d[i * 3 + 2]]));
      geo.computeVertexNormals(); let k = 0;
      return rig.add(bone, geo, fn ? () => { const i = k++; return fn(d[i * 3], d[i * 3 + 1], d[i * 3 + 2]); } : color, { ...opts, bind: undefined });
    },
    addLocal(bone, geo, color, opts) { geo.translate(...OJ[bone]); return ctx.add(bone, geo, color, opts); },
    headPos: () => oh.slice(), faceZ: () => oh[2] + B.headR, torsoBind: undefined,
  };
  return ctx;
}

/** Shoes lofted over convex cross-sections of the foot (so no toes show), plus stiletto heels for feet baked on tiptoe. */
export function buildFootwear(ctx) {
  const { real: R, rig, C, covered } = ctx, { P, J } = R, col = C.boots ?? 0x3a2a20; if (C.barefoot) return;
  const fem = R.heel > 0, K = 22, M = 18, pad = fem ? 0.006 : 0.011;
  for (const s of ['L', 'R']) {
    const f = J['foot' + s], sg = Math.sign(f[0]), top = f[1] + (C.lowShoe ? -0.012 : 0.03), pts = [];
    for (let i = 0; i < N; i++) if (KIND[i] === 1 && footW[i] > 0.25 && P[i * 3] * sg > 0 && P[i * 3 + 1] < top + 0.02) { if (P[i * 3 + 1] < top) { pts.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); if (P[i * 3 + 1] < top - 0.012) covered[i] = 1; } }
    let z0 = 9, z1 = -9; for (const p of pts) { z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); }
    const rings = [];
    for (let k = 0; k <= M; k++) {
      const z = z0 + (z1 - z0) * (0.02 + 0.95 * k / M), w = (z1 - z0) / M * 1.1, q = pts.filter((p) => Math.abs(p[2] - z) < w).map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      if (q.length < 4) continue;
      const half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
      const h = [...half(q), ...half([...q].reverse())]; let cx = 0, cy = 0; const xs = h.map((p) => p[0]), ys = h.map((p) => p[1]); cx = (Math.min(...xs) + Math.max(...xs)) / 2; cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      const r = []; for (let a = 0; a < K; a++) { const t = a / K * Math.PI * 2, dx = Math.cos(t), dy = Math.sin(t); let best = 0; for (let e = 0; e < h.length; e++) { const A = h[e], B = h[(e + 1) % h.length], ex = B[0] - A[0], ey = B[1] - A[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const ax = A[0] - cx, ay = A[1] - cy, d = (ax * ey - ay * ex) / den, u = (ax * dy - ay * dx) / den; if (d > best && u >= -0.01 && u <= 1.01) best = d; } r.push(best); }
      rings.push({ z, cx, cy, r });
    }
    for (let it = 0; it < 2; it++) { const c = rings.map((g) => ({ ...g, r: g.r.slice() })); for (let k = 1; k < rings.length - 1; k++) { rings[k].cx = (c[k - 1].cx + 2 * c[k].cx + c[k + 1].cx) / 4; rings[k].cy = (c[k - 1].cy + 2 * c[k].cy + c[k + 1].cy) / 4; for (let a = 0; a < K; a++) rings[k].r[a] = Math.max(c[k].r[a], (c[k - 1].r[a] + c[k + 1].r[a] + c[k].r[(a + 1) % K] + c[k].r[(a + K - 1) % K]) / 4); } }
    const L = rings[rings.length - 1], tip = fem ? 0.045 : 0.018; for (const [u, k] of [[0.35, 0.8], [0.7, 0.5], [0.95, 0.2]]) rings.push({ z: L.z + tip * u, cx: L.cx - sg * 0.004 * u, cy: L.cy * (1 - 0.25 * u), r: L.r.map((v) => v * k) });
    const F = rings[0]; rings.unshift({ z: F.z - 0.008, cx: F.cx, cy: F.cy, r: F.r.map((v) => v * 0.6) });
    const pos = [], idx = []; for (const g of rings) for (let a = 0; a < K; a++) { const t = a / K * Math.PI * 2, d = g.r[a] + pad; pos.push(g.cx + Math.cos(t) * d, Math.max(0.002, g.cy + Math.sin(t) * d), g.z); }
    for (let k = 0; k < rings.length - 1; k++) for (let a = 0; a < K; a++) { const b = (a + 1) % K, A = k * K + a, B = k * K + b; idx.push(A, B, A + K, B, B + K, A + K); }
    for (const [k, e] of [[0, 1], [rings.length - 1, 0]]) { const g = rings[k], c = pos.length / 3; pos.push(g.cx, Math.max(0.004, g.cy), g.z + (e ? -0.004 : 0.004)); for (let a = 0; a < K; a++) { const b = (a + 1) % K; if (e) idx.push(c, k * K + b, k * K + a); else idx.push(c, k * K + a, k * K + b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); rig.add('foot' + s, g, col, { rough: 0.28 });
    if (!fem) continue; const lift = C.platform ?? 0;
    if (lift) {   // platform under the ball of the foot: footprint outline, extruded down to the ground
      const zc = z0 + (z1 - z0) * 0.5, sole = []; for (const g of rings) if (g.z > zc) for (const e of [1, -1]) { const w = (g.r[e > 0 ? 0 : K / 2] + pad) * 1.02; sole.push([g.cx + e * w, g.z]); }
      // smooth closed outline, rounded at the back; walls taper to the ground and the toe curves up
      const l = sole.filter((_, i) => i % 2 === 0), q = sole.filter((_, i) => i % 2).reverse(), zb = l[0][1], back = [(l[0][0] + q[q.length - 1][0]) / 2, zb - 0.012];
      const O = new THREE.CatmullRomCurve3([...l.filter((_, i) => i % 2 === 0), ...q.filter((_, i) => i % 2), back].map((p) => new THREE.Vector3(p[0], 0, p[1])), true, 'centripetal').getSpacedPoints(56).slice(0, 56), n = O.length;
      const c = O.reduce((a, p) => [a[0] + p.x / n, a[1] + p.z / n], [0, 0]), zf = Math.max(...O.map((p) => p.z)), sp = [], si = [];
      const layer = (y, k) => { for (const p of O) { const t = Math.max(0, (p.z - c[1]) / (zf - c[1])), low = Math.min(1, Math.max(0, (0.012 - y) / (lift + 0.012))); sp.push(c[0] + (p.x - c[0]) * k, y + 0.012 * t * t * low, c[1] + (p.z - c[1]) * k); } };
      const Y = [[0.016, 0.97], [0.01, 1.02], [0, 1.03], [-lift * 0.35, 1.01], [-lift * 0.7, 0.98], [-lift + 0.006, 0.95], [-lift, 0.91], [-lift, 0.9]]; for (const [y, k] of Y) layer(y, k);
      const ar = O.reduce((a, p, i) => a + p.x * O[(i + 1) % n].z - O[(i + 1) % n].x * p.z, 0) > 0, tri = (a, b, d) => si.push(...(ar ? [a, b, d] : [a, d, b]));
      for (let k = 0; k < Y.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = k * n + i, B = k * n + j; tri(A, B, A + n); tri(B, B + n, A + n); }
      const cap = sp.length / 3; layer(-lift, 0.9); sp.push(c[0], -lift, c[1]); for (let i = 0; i < n; i++) tri(cap + i, cap + (i + 1) % n, cap + n);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); g.setIndex(si); g.computeVertexNormals(); rig.add('foot' + s, g, C.sole ?? col, { rough: 0.28 });
    }
    const hz = z0 + 0.03; let hy = 9; for (const p of pts) if (p[2] < z0 + 0.06) hy = Math.min(hy, p[1]); const h = hy + 0.012 + lift;
    // stiletto: flares into the shoe at the top, needle thin below
    const prof = [[0, 0], [0.0075, 0], [0.0065, 0.012], [0.0075, 0.45 * h], [0.0105, 0.7 * h], [0.017, 0.88 * h], [0.025, h], [0, h]].map((p) => new THREE.Vector2(p[0], p[1]));
    rig.add('foot' + s, new THREE.LatheGeometry(prof, 14).translate(F.cx, -lift, hz), C.heel ?? tint(col, 0.75), { rough: 0.25, metal: C.heel ? 0.8 : 0 });
  }
}
/** Skin, eyes and lashes; call LAST so skin hidden under clothes is left out. */
export function buildSkin(ctx) {
  const { real: R, rig, C, covered } = ctx, idx = [];
  for (let t = 0; t < TRI.length; t += 3) if (!(covered[TRI[t]] && covered[TRI[t + 1]] && covered[TRI[t + 2]])) idx.push(TRI[t], TRI[t + 1], TRI[t + 2]);
  const fx = new Float32Array(N * 2), sw = new Float32Array(N * 4), out = new Float32Array(N); for (let i = 0; i < N * 4; i++) sw[i] = SW[i] / 255;
  for (let i = 0; i < N; i++) { fx[i * 2] = KIND[i]; fx[i * 2 + 1] = LIP[i] / 255; out[i] = KIND[i] === 1 ? 1 : 0; }
  rig.addSkinned({ pos: R.P.slice(), nor: R.N.slice(), idx, si: SI, sw, src: ctx.track === 'all' ? Array.from({ length: N }, (_, i) => [[i, 1]]) : null }, C.skin, { rough: 0.5, fx, out });
  if (ctx.def.gender === 'f') for (const s of ['L', 'R']) for (let f = 1; f <= 5; f++) { const p = R.J['tip' + f + s]; rig.add('hand' + s, new THREE.SphereGeometry(1, 8, 6).scale(0.006, 0.013, 0.006).translate(...p), C.lips, { rough: 0.15 }); }
}
/** Bind-space corner of the mouth (left side): anchor of the smile in the character shader. */
export function mouthOf(id) { const { P } = bodyOf(id); let c = [0, 0, 0]; for (let i = 0; i < N; i++) if (LIP[i] > 120 && P[i * 3] > c[0]) c = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; return c; }
export const scalp = { N, KIND, LIP, headW, footW, armW, NO, NL, TRI };
