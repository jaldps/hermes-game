// Realistic bodies: baked MakeHuman (CC0) meshes + clothing cut from the body surface itself.
// Hair ties and other loose pieces are described in a DESIGN space (def.body); everything here is retargeted to the baked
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
    // Fine fabric relief is applied after subdivision so smoothing doesn't erase it.
    if (opts.relief) for (let i = 0; i < pos.length; i += 3) opts.relief(pos, i);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); for (const v of g.attributes.normal.array) nor.push(v);
    const rim = new Map(), rimOf = (i) => { if (!rim.has(i)) { rim.set(i, pos.length / 3); pos.push(...inner[i]); src?.push(src[i]); nor.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); for (let c = 0; c < 4; c++) { si.push(si[i * 4 + c]); sw.push(sw[i * 4 + c]); } } return rim.get(i); };
    if (!opts.surfaceOnly) for (const [a, b] of hem) { const c = rimOf(a), d = rimOf(b); idx.push(a, d, b, a, c, d, a, b, d, a, d, c); }
    return rig.addSkinned({ pos, nor, idx, si, sw, src, hem, rim }, opts.colorAt ? (x, y, z) => opts.colorAt(x, y, z) : color, opts);
  }
  const y = (i) => P[i * 3 + 1], x = (i) => P[i * 3], z = (i) => P[i * 3 + 2];
  const wrapCol = (color, un) => (typeof color === 'function' ? (X, Y, Z) => color(...un(X, Y, Z)) : color);

  const ctx = {
    hem: (x,z,h) => h,
    rig, B, J: OJ, C: colors, def, F: def.face ?? {}, real: R, garment, covered, mapY, armShare: (i) => armS[i],
    limbShell(sg, from, to, color, inf = 0.014, opts = {}) {
      const M = seg[sg], arm = sg.endsWith('Arm');
      for (const side of opts.side ? [opts.side] : arm ? ['L', 'R'] : ['LR']) {
        const both = side === 'LR', j = J[sg + side[0]], s = side === 'R' ? -1 : 1, oj = OJ[sg + side[0]], y0 = j[1] - to * M.L, y1 = from <= 0 && sg === "upperArm" ? 99 : j[1] - from * M.L;
        const un = (X, Y, Z) => [both && X < 0 ? -oj[0] + (X + j[0]) / M.k : oj[0] + (X - j[0]) / M.k, oj[1] + (Y - j[1]) * M.oL / M.L, oj[2] + (Z - j[2]) / M.k];
        garment([(i) => y(i) - y0, (i) => y1 - y(i), (i) => (arm ? (armS[i] - 0.4) * 0.12 : 0.05 - handW[i] - armW[i]), ...(both ? [] : [(i) => (s * x(i) > 0 ? 1 : -1)])],
          (i) => inf * 0.6 + (arm ? 1 : Math.min(1, Math.max(0, (Math.abs(x(i)) - 0.012) / 0.05))) * (opts.flare ? opts.flare * 0.8 * (j[1] - from * M.L - y(i)) / ((to - from) * M.L) : 0), wrapCol(color, un), { ...opts, flare: undefined });
      }
    },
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

/** Shoes lofted over convex cross-sections of the foot (so no toes show). The soles are added by the wardrobe. */
export function buildFootwear(ctx) {
  const { real: R, rig, C, covered } = ctx, { P, J } = R, col = C.boots ?? 0x3a2a20; if (C.barefoot) return;
  const K = 22, M = 18, pad = 0.011;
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
    const L = rings[rings.length - 1], tip = 0.018; for (const [u, k] of [[0.35, 0.8], [0.7, 0.5], [0.95, 0.2]]) rings.push({ z: L.z + tip * u, cx: L.cx - sg * 0.004 * u, cy: L.cy * (1 - 0.25 * u), r: L.r.map((v) => v * k) });
    const F = rings[0]; rings.unshift({ z: F.z - 0.008, cx: F.cx, cy: F.cy, r: F.r.map((v) => v * 0.6) });
    const pos = [], idx = []; for (const g of rings) for (let a = 0; a < K; a++) { const t = a / K * Math.PI * 2, d = g.r[a] + pad; pos.push(g.cx + Math.cos(t) * d, Math.max(0.002, g.cy + Math.sin(t) * d), g.z); }
    for (let k = 0; k < rings.length - 1; k++) for (let a = 0; a < K; a++) { const b = (a + 1) % K, A = k * K + a, B = k * K + b; idx.push(A, B, A + K, B, B + K, A + K); }
    for (const [k, e] of [[0, 1], [rings.length - 1, 0]]) { const g = rings[k], c = pos.length / 3; pos.push(g.cx, Math.max(0.004, g.cy), g.z + (e ? -0.004 : 0.004)); for (let a = 0; a < K; a++) { const b = (a + 1) % K; if (e) idx.push(c, k * K + b, k * K + a); else idx.push(c, k * K + a, k * K + b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); rig.add('foot' + s, g, col, { rough: 0.28 });
  }
}
/** Skin, eyes and lashes; call LAST so skin hidden under clothes is left out. */
export function buildSkin(ctx) {
  const { real: R, rig, C, covered } = ctx, idx = [];
  for (let t = 0; t < TRI.length; t += 3) if (!(covered[TRI[t]] && covered[TRI[t + 1]] && covered[TRI[t + 2]])) idx.push(TRI[t], TRI[t + 1], TRI[t + 2]);
  const fx = new Float32Array(N * 2), sw = new Float32Array(N * 4), out = new Float32Array(N); for (let i = 0; i < N * 4; i++) sw[i] = SW[i] / 255;
  for (let i = 0; i < N; i++) { fx[i * 2] = KIND[i]; fx[i * 2 + 1] = LIP[i] / 255; out[i] = KIND[i] === 1 ? 1 : 0; }
  rig.addSkinned({ pos: R.P.slice(), nor: R.N.slice(), idx, si: SI, sw, src: ctx.track === 'all' ? Array.from({ length: N }, (_, i) => [[i, 1]]) : null }, C.skin, { rough: 0.5, fx, out });
}
/** Bind-space corner of the mouth (left side): anchor of the smile in the character shader. */
export function mouthOf(id) { const { P } = bodyOf(id); let c = [0, 0, 0]; for (let i = 0; i < N; i++) if (LIP[i] > 120 && P[i * 3] > c[0]) c = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; return c; }
export const scalp = { N, KIND, LIP, headW, footW, armW, NO, NL, TRI };
