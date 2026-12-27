// Body sliders. The hero is built exactly as designed, clothes included; a slider then moves every vertex of the finished
// model (skin, cloth, hair, jewellery) by what the skin under it moves. So an outfit keeps its cut and its coverage at any size,
// and a hero left at its own values is not touched at all.
// The steps per area are the ones baked for Ridgeline's riders (same mesh, same vertex order): see tools/body/Bake.java.
import * as THREE from 'three';
import { bodyOf, scalp } from './realbody.js';

const DIR = '../../downhill/riders/';
const meta = await (await fetch(new URL(DIR + 'riders.json', import.meta.url))).json();
const buf = await (await fetch(new URL(DIR + 'riders.bin', import.meta.url))).arrayBuffer();
const { N, KIND, armW, headW } = scalp, K = 2.6 / 32000;
const step = (a, b) => { const p = new Int16Array(buf, meta.chars[a].off, N * 3), q = new Int16Array(buf, meta.chars[b].off, N * 3), d = new Float32Array(N * 3); for (let i = 0; i < d.length; i++) d[i] = (q[i] - p[i]) * K; return d; };
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const SLIDERS = {
  f: [['bust', 'Bust'], ['waist', 'Waist'], ['hips', 'Hips'], ['glutes', 'Glutes'], ['thighs', 'Thighs'], ['arms', 'Arms']],
  m: [['chest', 'Chest'], ['arms', 'Arms'], ['legs', 'Legs']],
};
export const SLIDER_MAX = 1.4;
/** Where each hero's own body sits on the sliders (1 = Vela / Brock). */
const OWN = {
  vela: { bust: 1, waist: 1, hips: 1, glutes: 1, thighs: 1, arms: 0.5 },
  nyx: { bust: 0.7, waist: 0.6, hips: 0.85, glutes: 0.7, thighs: 0.85, arms: 0.5 },
  sahra: { bust: 0.45, waist: 0.6, hips: 0.75, glutes: 0.1, thighs: 0.75, arms: 0.5 },
  brock: { chest: 1, arms: 1, legs: 1 }, kaito: { chest: 0.4, arms: 0.3, legs: 0.3 }, bjorn: { chest: 0.9, arms: 1, legs: 0.7 },
};
/** Lowest value of a slider: the tops are cut for each heroine's own bust and stop sitting well below half of it. */
const free = new Set(), busts = new Map(), rounds = new Map(), _o = [0, 0, 0];   // busts: a form of its own for a fuller bust, see fashionlife/bust.js
/** Another body made on this mesh (Fashion Life's realistic women): its own values and the step of every slider. */
export function registerShape(id, own, D, bust = null, round = null) { OWN[id] = own; if (round) rounds.set(id, round); if (bust) busts.set(id, bust); else busts.delete(id); free.add(id); steps.set(id, D); evened.delete(id); rest.delete(id); for (const k of [...links.keys()]) if (k.startsWith(id + '/')) links.delete(k); }
export const minOf = (id, k) => (free.has(id) ? 0 : k === 'bust' ? Math.round(OWN[id].bust * 10) / 20 : 0);
/** How much fuller than her own the chosen bust is, 0..1 in small steps. Outfits marked `fits` are cut for it (ctx.grow). */
export const growOf = (id) => { const o = OWN[id]?.bust; return o === undefined ? 0 : Math.round(Math.min(1, Math.max(0, (shapeOf(id).bust - o) / (SLIDER_MAX - o))) * 20) / 20; };
let saved = {};
/** The profile's own object: { heroId: { slider: value } }, only for heroes that were changed. */
export const useShapes = (o) => { saved = o; };
export const ownShape = (id) => ({ ...OWN[id] });
/** More sliders for the three heroines, made where they are needed (fashionlife/real.js): list of [key, label], step(key, id) and an own rounding. At 0 nobody changes. */
const extra = new Map();
export function moreSliders(ids, list, make, round) { for (const [k, n] of list) { if (!SLIDERS.f.some((q) => q[0] === k)) SLIDERS.f.push([k, n]); for (const id of ids) OWN[id][k] = 0; extra.set(k, make); } for (const id of ids) { steps.delete(id); rounds.set(id, round); } }
export const shapeOf = (id) => ({ ...OWN[id], ...(saved[id] ?? {}) });

/** Women's arms have no baked step: the arm gets rounder around its own middle line, from the shoulder down to the wrist. */
function armStep(id) {
  const { P, J } = bodyOf(id), d = new Float32Array(N * 3), y1 = J.upperArmL[1], y0 = J.handL[1], n = 24, h = (y1 - y0) / n;
  const mid = [1, -1].map((s) => { const l = Array.from({ length: n + 1 }, () => [0, 0, 0]); for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] > 0.9 && P[i * 3] * s > 0) { const k = Math.round((P[i * 3 + 1] - y0) / h); if (k >= 0 && k <= n) { l[k][0] += P[i * 3]; l[k][1] += P[i * 3 + 2]; l[k][2]++; } } const c = l.map((v) => (v[2] > 5 ? [v[0] / v[2], v[1] / v[2]] : null)); for (let k = 1; k <= n; k++) c[k] ??= c[k - 1]; for (let k = n; k--;) c[k] ??= c[k + 1]; return c; });
  for (let i = 0; i < N; i++) {
    if (KIND[i] !== 1 || armW[i] < 0.02) continue; const q = i * 3, y = P[q + 1], t = Math.min(n - 0.001, Math.max(0, (y - y0) / h)), k = Math.floor(t), c = mid[P[q] > 0 ? 0 : 1], u = t - k;
    const w = armW[i] * 0.5 * ss(y0 + 0.01, y0 + 0.14, y) * (1 - 0.7 * ss(y1 - 0.06, y1 + 0.07, y)); d[q] = (P[q] - c[k][0] - (c[k + 1][0] - c[k][0]) * u) * w; d[q + 2] = (P[q + 2] - c[k][1] - (c[k + 1][1] - c[k][1]) * u) * w;
  } return d;
}
// ---- the middle of the chest, evened out as for Ridgeline's riders (riders/body.js) ----
const { NO, NL } = scalp;
/** The middle of each side of the chest: the pole of the mesh there (its finest spot), the same vertex on every body. */
let tips = null;
function tipsOf() {
  if (tips) return tips; const { P, J } = bodyOf('vela');
  return (tips = [1, -1].map((s) => { let m = 9, b = 0; for (let i = 0; i < N; i++) { const q = i * 3; if (scalp.KIND[i] !== 1 || scalp.armW[i] > 0.2 || P[q] * s < 0.04 || P[q + 2] < 0.1 || P[q + 1] < J.chest[1] - 0.12 || P[q + 1] > J.upperArmL[1]) continue; let l = 0; for (let e = NO[i]; e < NO[i + 1]; e++) { const j = NL[e] * 3; l += Math.hypot(P[j] - P[q], P[j + 1] - P[q + 1], P[j + 2] - P[q + 2]); } l /= NO[i + 1] - NO[i]; if (l < m) { m = l; b = i; } } return b; }));
}
/** Around it the chest is one plain smooth curve, whatever the size: the inner rings are laid as the least bent surface that continues the outer ones.
    The mesh never changes, so this is a fixed set of weights: [inner vertices, outer vertices, weights]. */
let fill = null; const RINGS = 5;
function fillOf() {
  if (fill) return fill;
  return (fill = tipsOf().map((t) => {
    const ring = new Map([[t, 0]]); let fr = [t]; for (let r = 1; r <= RINGS + 2; r++) { const nx = []; for (const i of fr) for (let e = NO[i]; e < NO[i + 1]; e++) if (!ring.has(NL[e])) { ring.set(NL[e], r); nx.push(NL[e]); } fr = nx; }
    const all = [...ring.keys()], inn = all.filter((i) => ring.get(i) < RINGS), out = all.filter((i) => ring.get(i) >= RINGS), n = inn.length, w = n + out.length, col = new Map([...inn, ...out].map((i, k) => [i, k])), M = inn.map(() => new Float64Array(w));
    for (const j of all) { if (ring.get(j) > RINGS) continue; const c = NO[j + 1] - NO[j], row = [[col.get(j), 1]]; for (let e = NO[j]; e < NO[j + 1]; e++) row.push([col.get(NL[e]), -1 / c]); for (const [p, x] of row) if (p < n) for (const [q, y] of row) M[p][q] += x * y; }
    for (let k = 0; k < n; k++) { let p = k; for (let j = k; j < n; j++) if (Math.abs(M[j][k]) > Math.abs(M[p][k])) p = j; [M[k], M[p]] = [M[p], M[k]]; const d = M[k][k]; for (let q = k; q < w; q++) M[k][q] /= d; for (let j = 0; j < n; j++) if (j !== k && M[j][k]) { const m = M[j][k]; for (let q = k; q < w; q++) M[j][q] -= m * M[k][q]; } }
    return [inn, out, M.map((r) => r.slice(n).map((v) => -v)), ring];
  }));
}
function smoothChest(P) {
  for (const f of fillOf()) {
    const [inn, out, W, ring] = f; inn.forEach((i, k) => { for (let c = 0; c < 3; c++) { let s = 0; for (let j = 0; j < out.length; j++) s += W[k][j] * P[out[j] * 3 + c]; P[i * 3 + c] = s; } });
    // the mesh closes in a point there: heights come from one quadratic surface through the rings around it
    const tri = (f.tri ??= scalp.TRI.reduce((l, _, t, T) => { if (t % 3 === 0 && ring.has(T[t]) && ring.has(T[t + 1]) && ring.has(T[t + 2])) l.push(t); return l; }, [])), n = [0, 0, 0], v = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
    for (const t of tri) { const a = v(scalp.TRI[t]), b = v(scalp.TRI[t + 1]), c = v(scalp.TRI[t + 2]), e = b.map((x, k) => x - a[k]), g = c.map((x, k) => x - a[k]); n[0] += e[1] * g[2] - e[2] * g[1]; n[1] += e[2] * g[0] - e[0] * g[2]; n[2] += e[0] * g[1] - e[1] * g[0]; }
    const l = Math.hypot(...n), z = n.map((x) => x / l), h = Math.hypot(z[0], z[2]), x = [z[2] / h, 0, -z[0] / h], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], o = v(inn[0]);
    const loc = (i) => { const p = v(i).map((q, k) => (q - o[k]) * 20); return [x, y, z].map((d) => p[0] * d[0] + p[1] * d[1] + p[2] * d[2]); }, base = ([p, q]) => [1, p, q, p * p, p * q, q * q], A = Array.from({ length: 6 }, () => new Array(7).fill(0));
    for (const [i, r] of ring) if (r >= RINGS - 1) { const p = loc(i), w = base(p); for (let k = 0; k < 6; k++) { for (let j = 0; j < 6; j++) A[k][j] += w[k] * w[j]; A[k][6] += w[k] * p[2]; } }
    for (let k = 0; k < 6; k++) { let p = k; for (let j = k; j < 6; j++) if (Math.abs(A[j][k]) > Math.abs(A[p][k])) p = j; [A[k], A[p]] = [A[p], A[k]]; for (let j = 0; j < 6; j++) if (j !== k) { const m = A[j][k] / A[k][k]; for (let q = k; q < 7; q++) A[j][q] -= m * A[k][q]; } }
    const q = A.map((r, k) => r[6] / r[k]), all = [...ring.keys()], move = all.map((i) => { const p = loc(i), t = Math.min(1, (RINGS + 2 - ring.get(i)) / 4), u = t * t * (3 - 2 * t); return ((base(p).reduce((s, w, k) => s + w * q[k], 0) - p[2]) / 20) * u; });
    all.forEach((i, k) => { for (let c = 0; c < 3; c++) P[i * 3 + c] += z[c] * move[k]; });
  }
}

const steps = new Map();
function stepsOf(def) {
  if (steps.has(def.id)) return steps.get(def.id); let r;
  if (def.gender === 'f') r = { bust: step('f0', 'f1'), waist: step('f1', 'f2'), hips: step('f2', 'f3'), glutes: step('f3', 'f4'), thighs: step('f4', 'f5'), arms: armStep(def.id) };
  else {   // men: muscle covers the whole body, so it is shared out between the three areas; each also takes its own step
    const all = step('m0', 'm1'), arm = step('m2', 'm3'), leg = step('m4', 'm5'), { P, J } = bodyOf(def.id); r = { chest: new Float32Array(N * 3), arms: new Float32Array(N * 3), legs: new Float32Array(N * 3) };
    for (let i = 0; i < N; i++) { const a = armW[i], b = (1 - a) * (1 - ss(J.thighL[1] - 0.1, J.hips[1] + 0.06, P[i * 3 + 1])), c = Math.max(0, 1 - a - b), h = 1 - headW[i]; for (let e = 0; e < 3; e++) { const q = i * 3 + e, s = (all[q] + arm[q] + leg[q]) * h; r.arms[q] = s * a; r.legs[q] = s * b; r.chest[q] = s * c; } }
  }
  for (const [k, f] of extra) if (k in OWN[def.id]) r[k] = f(k, def.id, r); steps.set(def.id, r); return r;
}
const evened = new Map();
/** How far every skin vertex moves for these values; null = the hero's own body. */
function moveOf(def, shape) {
  const own = OWN[def.id], D = stepsOf(def), form = shape.bust > own.bust + 1e-4 ? busts.get(def.id) : null; let out = form ? new Float32Array(N * 3) : null;
  for (const k in own) { if (form && k === 'bust') continue; const w = Math.min(SLIDER_MAX, Math.max(minOf(def.id, k), shape[k])) - own[k]; if (Math.abs(w) < 1e-4) continue; out ??= new Float32Array(N * 3); const d = D[k]; for (let i = 0; i < out.length; i++) out[i] += d[i] * w; }
  if (out) rounds.get(def.id)?.(out, bodyOf(def.id).P, shape);
  if (out && def.gender === 'f' && !busts.has(def.id)) {   // cloth over the bust stays one calm surface: compare the evened chests, not the raw ones
    const { P } = bodyOf(def.id), to = P.map((v, i) => v + out[i]); smoothChest(to); if (!evened.has(def.id)) { const q = P.slice(); smoothChest(q); evened.set(def.id, q); } const from = evened.get(def.id); for (let i = 0; i < out.length; i++) out[i] = to[i] - from[i];
  }
  if (out) { const { P, J } = bodyOf(def.id), top = J.thighL[1]; for (let i = 0; i < N; i++) { const q = i * 3, x = P[q], a = Math.abs(x), b = (x + out[q]) * Math.sign(x), m = Math.min(a, 0.012); if (KIND[i] === 1 && armW[i] < 0.5 && P[q + 1] < top && b < m) out[q] = (m - a) * Math.sign(x); } }   // the thighs meet in the middle, they do not cross
  if (form) { const { P } = bodyOf(def.id), b = Math.min(SLIDER_MAX, shape.bust), S = evenBody(def.id), all = out.slice(); for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.5 && form(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], b, own.bust, false, _o, shape.drop, S[i * 3], S[i * 3 + 1], S[i * 3 + 2])) for (let e = 0; e < 3; e++) all[i * 3 + e] += _o[e]; all.rest = out; all.form = form; all.b = b; all.drop = shape.drop; all.own = own.bust; return all; }
  return out;
}

/** For each vertex of a finished mesh: the skin vertices around it and their weights. Arms only follow arms, and a leg its own side. */
const C = 0.03, grids = new Map(), links = new Map(), M = 6;
function gridOf(id) {
  if (grids.has(id)) return grids.get(id); const { P } = bodyOf(id), g = new Map();
  for (let i = 0; i < N; i++) if (KIND[i] === 1) { const k = (Math.floor(P[i * 3] / C) + 200) * 1e6 + (Math.floor(P[i * 3 + 1] / C) + 200) * 1e3 + Math.floor(P[i * 3 + 2] / C) + 200; const l = g.get(k); if (l) l.push(i); else g.set(k, [i]); }
  grids.set(id, g); return g;
}
const ARM = new Set([6, 7, 8, 9, 10, 11]);   // rig.js BONES: upper arm, forearm, hand
function link(id, key, pos, si, sw, under) {
  const had = links.get(key); if (had && had.n === pos.length) return had;
  const cut = key.slice(0, key.lastIndexOf('@')), part = key.slice(key.lastIndexOf('/')); for (const k of links.keys()) if (k.startsWith(cut + '@') && k.endsWith(part)) links.delete(k);   // only the latest cut of an outfit is kept
  const { P, J } = bodyOf(id), g = gridOf(id), n = pos.length / 3, I = new Uint16Array(n * M), W = new Float32Array(n * M), T = new Uint8Array(n), seen = new Map(), best = new Int32Array(M), far = new Float32Array(M);
  for (const [at, src] of under ?? []) for (let s = 0; s < src.length; s++) {   // cloth: exactly the skin it was cut on
    const m = new Map(), v = at + s; for (const [i, w] of src[s]) m.set(i, (m.get(i) ?? 0) + w); const l = [...m].sort((a, b) => b[1] - a[1]).slice(0, M), t = l.reduce((a, b) => a + b[1], 0); T[v] = 1; l.forEach(([i, w], e) => { I[v * M + e] = i; W[v * M + e] = w / t; });
  }
  for (let v = 0; v < n; v++) {
    if (T[v] || (pos[v * 3 + 1] > J.neck[1] + 0.08 && !ARM.has(si[v * 4]))) continue;   // head and hair on it: nothing moves there
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; let a = 0; for (let e = 0; e < 4; e++) if (ARM.has(si[v * 4 + e])) a += sw[v * 4 + e];
    const cls = a > 0.8 ? 1 : a < 0.2 ? 0 : 2, sk = Math.round(x * 5e3) + '|' + Math.round(y * 5e3) + '|' + Math.round(z * 5e3) + '|' + cls, twin = seen.get(sk);
    if (twin !== undefined) { for (let e = 0; e < M; e++) { I[v * M + e] = I[twin * M + e]; W[v * M + e] = W[twin * M + e]; } continue; } seen.set(sk, v);
    const cx = Math.floor(x / C), cy = Math.floor(y / C), cz = Math.floor(z / C); let c = 0; far.fill(1e9);
    for (let r = 0; r < 9; r++) {
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
        if (Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) !== r) continue; const l = g.get((cx + i + 200) * 1e6 + (cy + j + 200) * 1e3 + cz + k + 200); if (!l) continue;
        for (const s of l) {
          if (cls === 1 ? armW[s] < 0.5 : cls === 0 && armW[s] > 0.5) continue; const px = P[s * 3]; if (px * x < 0 && Math.abs(px) > 0.012 && y < J.thighL[1]) continue;
          const d = (px - x) ** 2 + (P[s * 3 + 1] - y) ** 2 + (P[s * 3 + 2] - z) ** 2; if (d >= far[M - 1]) continue; let e = M - 1; while (e && far[e - 1] > d) { far[e] = far[e - 1]; best[e] = best[e - 1]; e--; } far[e] = d; best[e] = s; c = Math.min(M, c + 1);
        }
      }
      if (c && r * C > Math.sqrt(far[Math.min(c, M) - 1])) break;
    }
    let t = 0; for (let e = 0; e < c; e++) { const w = 1 / (far[e] + 1e-9) ** 1.5; I[v * M + e] = best[e]; W[v * M + e] = w; t += w; } for (let e = 0; e < c; e++) W[v * M + e] /= t;
  }
  const r = { n: pos.length, I, W, T }; links.set(key, r); return r;
}
/** which way the skin faces, evened out a little */
const skinIndex = new THREE.BufferAttribute(scalp.TRI, 1);
function facing(P) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(skinIndex); g.computeVertexNormals(); let a = g.attributes.normal.array;
  for (let k = 0; k < 4; k++) { const b = a.slice(); for (let i = 0; i < N; i++) for (let e = NO[i]; e < NO[i + 1]; e++) { const j = NL[e] * 3; b[i * 3] += a[j]; b[i * 3 + 1] += a[j + 1]; b[i * 3 + 2] += a[j + 2]; } for (let i = 0; i < b.length; i += 3) { const l = Math.hypot(b[i], b[i + 1], b[i + 2]) || 1; b[i] /= l; b[i + 1] /= l; b[i + 2] /= l; } a = b; }
  return a;
}
const rest = new Map(), restFacing = (id) => { if (!rest.has(id)) rest.set(id, facing(bodyOf(id).P)); return rest.get(id); };

/** smooth normals of an indexed mesh, one per position (vertices that share a place share it) */
function normals(geo, pos) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(geo.index); g.computeVertexNormals(); return g.attributes.normal.array; }

/** The plain chest has a fold under the bust where skin and cloth double back. This gives every point its place on the same mesh with that fold smoothed out, so */
/** neighbours follow one another evenly when a large bust is formed: without it the fold stays as a crease and a corner. Small or narrow parts (buttons, cords) keep their place. */
function evenPlaces(I, p, isSkin = () => true) {
  const n = p.length / 3, at = new Map(), own = new Int32Array(n), sides = new Map(), near = (v) => { const y = p[v * 3 + 1], r = (a, b, t) => Math.min(1, Math.max(0, (t - a) / (b - a))); return r(0.225, 0.2, Math.abs(p[v * 3])) * r(1.34, 1.38, y) * r(1.82, 1.76, y) * r(-0.04, 0.01, p[v * 3 + 2]); };
  const S = Float32Array.from(p), w = new Float32Array(n); for (let v = 0; v < n; v++) w[v] = near(v); for (let v = 0; v < n; v++) { own[v] = v; if (!w[v]) continue; const k = `${Math.round(p[v * 3] * 4e3)},${Math.round(p[v * 3 + 1] * 4e3)},${Math.round(p[v * 3 + 2] * 4e3)},${isSkin(v)}`; own[v] = at.get(k) ?? (at.set(k, v), v); }
  const up = new Int32Array(n).map((_, i) => i), root = (v) => { while (up[v] !== v) v = up[v] = up[up[v]]; return v; }, area = new Float32Array(n), box = new Map();
  for (let t = 0; t < I.length; t += 3) { const q = [own[I[t]], own[I[t + 1]], own[I[t + 2]]]; up[root(q[1])] = root(q[0]); up[root(q[2])] = root(q[0]); if (!w[q[0]] && !w[q[1]] && !w[q[2]]) continue; for (let e = 0; e < 3; e++) { const a = q[e], b = q[(e + 1) % 3]; if (a === b) continue; const k = Math.min(a, b) * n + Math.max(a, b); sides.set(k, (sides.get(k) ?? 0) + 1); } }
  for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], u = [0, 1, 2].map((e) => p[b + e] - p[a + e]), x = [0, 1, 2].map((e) => p[c + e] - p[a + e]); area[root(own[I[t]])] += Math.hypot(u[1] * x[2] - u[2] * x[1], u[2] * x[0] - u[0] * x[2], u[0] * x[1] - u[1] * x[0]) / 2; }
  for (let v = 0; v < n; v++) { const r = root(own[v]), b = box.get(r) ?? box.set(r, [9, 9, 9, -9, -9, -9]).get(r); for (let e = 0; e < 3; e++) { b[e] = Math.min(b[e], p[v * 3 + e]); b[e + 3] = Math.max(b[e + 3], p[v * 3 + e]); } }
  const big = new Map([...box].map(([r, b]) => { const l = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]); return [r, l > 0.12 && area[r] / l > 0.05]; })), rim = new Uint8Array(n), A = [], B = [], G = [], sum = new Float32Array(n);
  for (const [k, c] of sides) if (c === 1) rim[Math.floor(k / n)] = rim[k % n] = 1;
  for (const [k, c] of sides) { const a = Math.floor(k / n), b = k % n, g = 1 / (0.002 + Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2])); for (const [f, t] of [[a, b], [b, a]]) if ((!rim[f] || c === 1) && w[f] && big.get(root(f))) { A.push(f); B.push(t); G.push(g); sum[f] += g; } }
  const to = new Float32Array(n * 3); for (let r = 0; r < 24; r++) { to.fill(0); for (let i = 0; i < A.length; i++) { const a = A[i] * 3, b = B[i] * 3, g = G[i]; to[a] += S[b] * g; to[a + 1] += S[b + 1] * g; to[a + 2] += S[b + 2] * g; } for (let v = 0; v < n; v++) if (sum[v]) for (let e = 0; e < 3; e++) S[v * 3 + e] += 0.62 * w[v] * (to[v * 3 + e] / sum[v] - S[v * 3 + e]); }
  for (let v = 0; v < n; v++) if (own[v] !== v) for (let e = 0; e < 3; e++) S[v * 3 + e] = S[own[v] * 3 + e]; return S;
}
const evenBodies = new Map(), evenBody = (id) => evenBodies.get(id) ?? (evenBodies.set(id, evenPlaces(scalp.TRI, bodyOf(id).P)), evenBodies.get(id));

/** Do the slow part (finding the skin under every vertex) ahead of the first slider move. */
export function warmShape(ch) { if (OWN[ch.def.id]) [ch.mesh, ch.veil].filter(Boolean).forEach((m, j) => { const g = m.geometry; link(ch.def.id, `${ch.def.id}/${ch.outfit?.id}@${ch.cut}/${j}`, (ch._own?.m[j].p ?? g.attributes.position.array), g.attributes.skinIndex.array, g.attributes.skinWeight.array, g.userData.src); }); }

/** Give a built character the figure saved for its hero (or the one passed in). Safe to call on every slider move. */
export function applyShape(ch, shape = shapeOf(ch.def.id)) {
  const def = ch.def; if (!OWN[def.id] || !bodyOf(def.id)) return; const move = moveOf(def, shape), meshes = [ch.mesh, ch.veil].filter(Boolean); if (!move && !ch._own) return;
  ch._own ??= { armOut: ch.B.armOut, front: ch.B.front, m: meshes.map((m) => { const g = m.geometry, p = g.attributes.position.array.slice(); return { p, n: g.attributes.normal.array.slice(), c: normals(g, p.slice()) }; }) };
  const skin = bodyOf(def.id).P, F0 = move && restFacing(def.id), F1 = move && facing(skin.map((v, i) => v + move[i]));
  meshes.forEach((m, j) => {
    const g = m.geometry, o = ch._own.m[j], pos = g.attributes.position, nor = g.attributes.normal, A = pos.array, B = nor.array;
    if (!move) { A.set(o.p); B.set(o.n); } else {
      const L = link(def.id, `${def.id}/${ch.outfit?.id}@${ch.cut}/${j}`, o.p, g.attributes.skinIndex.array, g.attributes.skinWeight.array, g.userData.src), n = A.length / 3, form = move.form, base = move.rest ?? move, keep = form ? new Float32Array(n).fill(1) : null;
      for (let v = 0; v < n; v++) for (let e = 0; e < 3; e++) { let s = 0; for (let k = v * M; k < v * M + M; k++) s += base[L.I[k] * 3 + e] * L.W[k]; A[v * 3 + e] = o.p[v * 3 + e] + s; }
      if (form) { const S = (L.even ??= evenPlaces(g.index.array, o.p, (v) => g.attributes.aFx.array[v * 2] === 1)), si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, kd = g.attributes.aFx.array; for (let v = 0; v < n; v++) { if (!L.W[v * M]) continue; let a = 0; for (let e = 0; e < 4; e++) if (ARM.has(si[v * 4 + e])) a += sw[v * 4 + e]; if (a > 0.95) continue; const w = form(o.p[v * 3], o.p[v * 3 + 1], o.p[v * 3 + 2], move.b, move.own, kd[v * 2] !== 1, _o, move.drop, S[v * 3], S[v * 3 + 1], S[v * 3 + 2]); if (!w) continue; for (let e = 0; e < 3; e++) A[v * 3 + e] += _o[e] * (1 - a); keep[v] = 1 - w * (1 - a); } }
      for (let v = 0; v < n; v++) if (L.T[v]) {   // cloth stands off the skin: that distance turns with the surface
        let ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0, x = o.p[v * 3], y = o.p[v * 3 + 1], z = o.p[v * 3 + 2]; for (let k = v * M; k < v * M + M; k++) { const w = L.W[k]; if (!w) continue; const q = L.I[k] * 3; x -= skin[q] * w; y -= skin[q + 1] * w; z -= skin[q + 2] * w; ax += F0[q] * w; ay += F0[q + 1] * w; az += F0[q + 2] * w; bx += F1[q] * w; by += F1[q + 1] * w; bz += F1[q + 2] * w; }
        const la = Math.hypot(ax, ay, az) || 1, lb = Math.hypot(bx, by, bz) || 1; ax /= la; ay /= la; az /= la; bx /= lb; by /= lb; bz /= lb; const c = ax * bx + ay * by + az * bz; if (c > 0.99999 || c < -0.5) continue;
        const kx = ay * bz - az * by, ky = az * bx - ax * bz, kz = ax * by - ay * bx, d = (kx * x + ky * y + kz * z) / (1 + c);
        const f = keep ? keep[v] : 1; A[v * 3] += (x * (c - 1) + ky * z - kz * y + kx * d) * f; A[v * 3 + 1] += (y * (c - 1) + kz * x - kx * z + ky * d) * f; A[v * 3 + 2] += (z * (c - 1) + kx * y - ky * x + kz * d) * f;
      }
      if (def.gender === 'f') {   // a skirt spans the gap between the legs: its two halves keep their order and share the depth in the middle, they never cross
        const kd = g.attributes.aFx.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, top = bodyOf(def.id).J.thighL[1] + 0.05; L.gap ??= (() => { const l = [], at = new Map(); for (let v = 0; v < n; v++) { const x = o.p[v * 3], y = o.p[v * 3 + 1]; if (kd[v * 2] === 1 || y > top || Math.abs(x) > 0.075) continue; let a = 0; for (let e = 0; e < 4; e++) if (ARM.has(si[v * 4 + e])) a += sw[v * 4 + e]; if (a > 0.3) continue; l.push(v); const k = Math.round(y / 0.02) + '|' + (o.p[v * 3 + 2] > 0 ? 1 : 0); if (Math.abs(x) > 0.045) { const q = at.get(k); if (q) q.push(v); else at.set(k, [v]); } } const T = g.index.array, on = (v) => kd[v * 2] !== 1 && o.p[v * 3 + 1] < top - 0.16; L.skirt = 0; for (let t = 0; t < T.length; t += 3) if (on(T[t]) && on(T[t + 1]) && on(T[t + 2])) { const a = o.p[T[t] * 3], b = o.p[T[t + 1] * 3], c = o.p[T[t + 2] * 3]; if (Math.min(a, b, c) < -1e-4 && Math.max(a, b, c) > 1e-4) L.skirt++; } return [l, at]; })();   // trousers have no cloth from one leg to the other
        const mean = new Map(); for (const [k, l] of L.gap[1]) { let s = 0, m = [0, 0]; for (const v of l) { s += A[v * 3 + 2] - o.p[v * 3 + 2]; m[o.p[v * 3] > 0 ? 1 : 0]++; } if (m[0] && m[1]) mean.set(k, s / l.length); }
        if (L.skirt > 12) for (const v of L.gap[0]) { const x = o.p[v * 3], y = o.p[v * 3 + 1], a = Math.abs(x), row = Math.round(y / 0.02), side = '|' + (o.p[v * 3 + 2] > 0 ? 1 : 0); let d = 0, t = 0; for (let r = -7; r <= 7; r++) { const p = mean.get(row + r + side); if (p === undefined) continue; const q = Math.exp(-(((row + r - y / 0.02) / 2) ** 2)) + 1e-6; d += p * q; t += q; } if (!t) continue; d /= t; const f = (1 - ss(0.015, 0.075, a)) * (1 - ss(top - 0.15, top, y)) * ss(0, 0.6, t), s = Math.sign(x) || 1, b = A[v * 3] * s; A[v * 3] = s * Math.max(b + (a - b) * f, a * 0.6 * (y < top - 0.12 ? 1 : 0) - (y < top - 0.12 ? 0 : 9)); const z = o.p[v * 3 + 2], dz = A[v * 3 + 2] - z, far = z > 0 ? Math.max(dz, d) : Math.min(dz, d), to = d + (far - d) * ss(top - 0.2, top - 0.1, y); A[v * 3 + 2] += (to - dz) * f; }
      }
      if (def.real) for (let v = 0; v < n; v++) {   // a point in the middle of a skin edge follows the round of the new shape, not the straight line between its ends
        const k = v * M; if (!L.T[v] || L.W[k + 2] || Math.abs(L.W[k] - 0.5) > 1e-3) continue; const a = L.I[k] * 3, b = L.I[k + 1] * 3; let a0 = 0, b0 = 0, a1 = 0, b1 = 0; for (let e = 0; e < 3; e++) { const h = (skin[b + e] - skin[a + e]) / 2, q = h + (move[b + e] - move[a + e]) / 2; a0 += h * F0[a + e]; b0 -= h * F0[b + e]; a1 += q * F1[a + e]; b1 -= q * F1[b + e]; }
        for (let e = 0; e < 3; e++) A[v * 3 + e] -= 0.36 * (keep ? keep[v] : 1) * (a1 * F1[a + e] + b1 * F1[b + e] - a0 * F0[a + e] - b0 * F0[b + e]);
      }
      if (def.real) {   // the two edges of a seam lie on the same spot and stay together
        L.seams ??= (() => { const at = new Map(), kd = g.attributes.aFx.array; for (let v = 0; v < n; v++) if (L.T[v] && kd[v * 2] !== 1) { const k = Math.round(o.p[v * 3] * 2e3) + '|' + Math.round(o.p[v * 3 + 1] * 2e3) + '|' + Math.round(o.p[v * 3 + 2] * 2e3), l = at.get(k); if (l) l.push(v); else at.set(k, [v]); } return [...at.values()].filter((l) => l.length > 1); })();
        for (const l of L.seams) for (let e = 0; e < 3; e++) { let s = 0; for (const v of l) s += A[v * 3 + e] - o.p[v * 3 + e]; s /= l.length; for (const v of l) A[v * 3 + e] = o.p[v * 3 + e] + s; }
      }
      const c = normals(g, A); for (let v = 0; v < A.length; v += 3) { const x = o.n[v] + c[v] - o.c[v], y = o.n[v + 1] + c[v + 1] - o.c[v + 1], z = o.n[v + 2] + c[v + 2] - o.c[v + 2], l = Math.hypot(x, y, z) || 1; B[v] = x / l; B[v + 1] = y / l; B[v + 2] = z / l; }
    }
    pos.needsUpdate = nor.needsUpdate = true;
  });
  // the arms hang clear of wider hips, and the bow string passes in front of a fuller chest
  let hip = 0, front = 0, was = 0; const { P, J } = bodyOf(def.id);
  if (move) for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.3) { const y = P[i * 3 + 1]; if (y > J.handL[1] - 0.14 && y < J.hips[1] + 0.06) hip = Math.max(hip, Math.abs(P[i * 3] + move[i * 3])); if (y > J.chest[1] && y < J.neck[1]) { front = Math.max(front, P[i * 3 + 2] + move[i * 3 + 2]); was = Math.max(was, P[i * 3 + 2]); } }
  let hip0 = 0; if (move) for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.3) { const y = P[i * 3 + 1]; if (y > J.handL[1] - 0.14 && y < J.hips[1] + 0.06) hip0 = Math.max(hip0, Math.abs(P[i * 3])); }
  ch.B.armOut = ch._own.armOut + Math.max(0, hip - hip0) / 0.6; ch.B.front = ch._own.front + (front - was);
}
