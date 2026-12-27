// Body sliders. The hero is built exactly as designed, clothes included; a slider then moves every vertex of the finished
// model (skin, cloth, hair, jewellery) by what the skin under it moves. So an outfit keeps its cut and its coverage at any size,
// and a hero left at its own values is not touched at all.
// The steps per area are the ones baked for Ridgeline's riders (same mesh, same vertex order): see tools/body/Bake.java.
import * as THREE from 'three';
import { bodyOf, scalp } from './realbody.js'; import { chest } from '../../fashionlife/bust.js';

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
/** Highest value of one slider: bust and glutes go 30 % further than the others. */
export const maxOf = (k) => (k === 'bust' || k === 'glutes' ? 1.82 : SLIDER_MAX);
/** Where each hero's own body sits on the sliders (1 = Vela / Brock). */
const OWN = {
  vela: { bust: 1, waist: 1, hips: 1, glutes: 1, thighs: 1, arms: 0.5 },
  nyx: { bust: 0.7, waist: 0.6, hips: 0.85, glutes: 0.7, thighs: 0.85, arms: 0.5 },
  sahra: { bust: 0.45, waist: 0.6, hips: 0.75, glutes: 0.1, thighs: 0.75, arms: 0.5 },
  brock: { chest: 1, arms: 1, legs: 1 }, kaito: { chest: 0.4, arms: 0.3, legs: 0.3 }, bjorn: { chest: 0.9, arms: 1, legs: 0.7 },
};
/** Lowest value of a slider: the tops are cut for each heroine's own bust and stop sitting well below half of it. */
const free = new Set(), busts = new Map(), rounds = new Map(), _o = [0, 0, 0, 0, 0, 0];   // busts: a form of its own for a fuller bust, see fashionlife/bust.js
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
// Vela, Nyx and Sahra use native morph targets. Give their enlarged
// silhouettes the C profile before fitting garments to the moved body.
const bustWeights = new WeakMap();
function widenBust(P, step, amount) {
  if (!(amount > 0)) return;
  let weights = bustWeights.get(step);
  if (!weights) {
    weights = new Float32Array(N);
    let peak = 0;
    for (let i = 0; i < N; i++) {
      if (KIND[i] !== 1 || armW[i] >= .4) continue;
      const j = i * 3;
      weights[i] = Math.hypot(step[j], step[j+1], step[j+2]);
      peak = Math.max(peak, weights[i]);
    }
    if (!peak) return;
    for (let i = 0; i < N; i++) weights[i] = ss(.025, .5, weights[i] / peak);
    bustWeights.set(step, weights);
  }
  for (let i = 0; i < N; i++) {
    if (!weights[i]) continue;
    const j = i * 3, x = P[j], y = P[j+1], z = P[j+2];
    const weight = weights[i]
      * ss(.015, .13, z) * ss(1.22, 1.41, y) * (1 - ss(1.68, 1.82, y));
    const k = amount * weight;
    P[j] += Math.sign(x) * .055 * k * ss(.01, .22, Math.abs(x));
    P[j+1] += .012 * k * Math.tanh((y - 1.54) / .095);
    P[j+2] += .013 * k;
  }
}

/** How far every skin vertex moves for these values; null = the hero's own body. */
function moveOf(def, shape) {
  const own = OWN[def.id], D = stepsOf(def), made = busts.get(def.id), on = made ? made.on(shape.bust, own.bust) : 0, form = on > 0 ? made : null; let out = form ? new Float32Array(N * 3) : null;
  for (const k in own) { const w = (Math.min(maxOf(k), Math.max(minOf(def.id, k), shape[k])) - own[k]) * (form && k === 'bust' ? 1 - on : 1); if (Math.abs(w) < 1e-4) continue; out ??= new Float32Array(N * 3); const d = D[k]; for (let i = 0; i < out.length; i++) out[i] += d[i] * w; }
  if (out) rounds.get(def.id)?.(out, bodyOf(def.id).P, shape);
  if (out && def.gender === 'f' && !busts.has(def.id)) {   // cloth over the bust stays one calm surface: compare the evened chests, not the raw ones
    const { P } = bodyOf(def.id), to = P.map((v, i) => v + out[i]); smoothChest(to);
    widenBust(to, D.bust, ss(own.bust, maxOf('bust'), shape.bust));
    if (!evened.has(def.id)) { const q = P.slice(); smoothChest(q); evened.set(def.id, q); } const from = evened.get(def.id); for (let i = 0; i < out.length; i++) out[i] = to[i] - from[i];
  }
  if (out) { const { P, J } = bodyOf(def.id), top = J.thighL[1]; for (let i = 0; i < N; i++) { const q = i * 3, x = P[q], a = Math.abs(x), b = (x + out[q]) * Math.sign(x), m = Math.min(a, 0.012); if (KIND[i] === 1 && armW[i] < 0.5 && P[q + 1] < top && b < m) out[q] = (m - a) * Math.sign(x); } }   // the thighs meet in the middle, they do not cross
  if (form) { const { P } = bodyOf(def.id), b = Math.min(maxOf('bust'), shape.bust), S = evenBody(def.id), all = out.slice(); for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.5 && form(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], b, own.bust, false, _o, shape.drop, S[i * 3], S[i * 3 + 1], S[i * 3 + 2])) for (let e = 0; e < 3; e++) all[i * 3 + e] += _o[e]; all.rest = out; all.form = form; all.b = b; all.drop = shape.drop; all.own = own.bust; return all; }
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

/** Points in a pinch look the wrong way: they take the direction of the sheet around them. Every garment has an outer and an inner sheet. */
function agree(L, ch, m, o, kd, N, zone) {
  const n = N.length / 3, sheet = (L.sheet ??= (() => { const l = new Int16Array(n); (ch.parts ?? []).forEach((p, i) => { const a = p.userData.at, f = p.userData.fit?.f; if (!f || !a || (a[0] ? ch.veil : ch.mesh) !== m) return; l.fill(i * 2 + 1, a[1], a[1] + f.n); l.fill(i * 2 + 2, a[1] + f.n, a[1] + p.attributes.position.count); }); return l; })()), Q = (L.all ??= nearby(o.p, o.n, kd, -2)), to = [], mixed = (L.mixed ??= new Uint8Array(n));   // mixed: lace drawn from both sides at once has no one direction, it stays as it is
  Q.v.forEach((v, i) => { if (!sheet[v] || !zone(v)) return; let x = 0, y = 0, z = 0, t = 0; for (let k = Q.at[i]; k < Q.at[i + 1]; k++) { const u = Q.l[k]; if (sheet[u] !== sheet[v]) continue; const q = Q.w[k] ** 0.25; t += q; x += N[u * 3] * q; y += N[u * 3 + 1] * q; z += N[u * 3 + 2] * q; } const l = Math.hypot(x, y, z) || 1; if (l < 0.6 * t) { mixed[v] = 1; return; } if (N[v * 3] * x + N[v * 3 + 1] * y + N[v * 3 + 2] * z < 0.35 * l) to.push([v, x / l, y / l, z / l]); });
  for (const [v, x, y, z] of to) { N[v * 3] = x; N[v * 3 + 1] = y; N[v * 3 + 2] = z; }
}
/** Where a garment is folded over itself in a pinch (its faces look the wrong way and leave a hole), its points spread out evenly again. N: the smooth normals, zone: which points take part. */
function untangle(L, I, p0, A, N, zone) {
  const G = (L.knit ??= (() => {
    const n = p0.length / 3, own = new Int32Array(n), at = new Map(), T = [], to = new Map(), sides = new Map(); for (let v = 0; v < n; v++) { own[v] = v; if (!zone(v)) { own[v] = -1; continue; } const k = `${Math.round(p0[v * 3] * 1e5)},${Math.round(p0[v * 3 + 1] * 1e5)},${Math.round(p0[v * 3 + 2] * 1e5)}`; own[v] = at.get(k) ?? (at.set(k, v), v); }
    for (let t = 0; t < I.length; t += 3) { const q = [own[I[t]], own[I[t + 1]], own[I[t + 2]]]; if (q[0] < 0 || q[1] < 0 || q[2] < 0) continue; T.push(t); for (let e = 0; e < 3; e++) { const a = q[e], b = q[(e + 1) % 3]; if (a === b) continue; for (const [x, y] of [[a, b], [b, a]]) (to.get(x) ?? to.set(x, new Set()).get(x)).add(y); const k = Math.min(a, b) * n + Math.max(a, b); sides.set(k, (sides.get(k) ?? 0) + 1); } }
    const rim = new Set(); for (const [k, c] of sides) if (c === 1) { rim.add(Math.floor(k / n)); rim.add(k % n); } return { own, T, to, rim };
  })());
  const { own, T, to, rim } = G; let any = 0;
  for (let round = 0; round < 3; round++) {
    let bad = new Set(); for (const t of T) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = A[b] - A[a], uy = A[b + 1] - A[a + 1], uz = A[b + 2] - A[a + 2], vx = A[c] - A[a], vy = A[c + 1] - A[a + 1], vz = A[c + 2] - A[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; if (x * (N[a] + N[b] + N[c]) + y * (N[a + 1] + N[b + 1] + N[c + 1]) + z * (N[a + 2] + N[b + 2] + N[c + 2]) < 0) for (const v of [a, b, c]) bad.add(own[v / 3]); }
    if (!bad.size) break; any = 1; for (let r = 0; r < 2; r++) for (const v of [...bad]) for (const u of to.get(v) ?? []) bad.add(u); const l = [...bad].filter((v) => !rim.has(v) && to.has(v));
    for (let r = 0; r < 30; r++) for (const v of l) { const q = to.get(v); for (let e = 0; e < 3; e++) { let s = 0; for (const u of q) s += A[u * 3 + e]; A[v * 3 + e] = s / q.size; } }
    for (const t of T) for (let k = t; k < t + 3; k++) { const v = I[k], u = own[v]; if (u !== v) for (let e = 0; e < 3; e++) A[v * 3 + e] = A[u * 3 + e]; }
  }
  return any;
}
/** Laces, cords and buttons keep their thickness: evening out would shrink such a tube (it faces all ways at once) to a thread. */
function cordsKept(I, p, nr, S) {
  const n = p.length / 3, up = new Int32Array(n).map((_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; const at = new Map(); for (let i = 0; i < n; i++) { const k = `${Math.round(p[i * 3] * 2e3)},${Math.round(p[i * 3 + 1] * 2e3)},${Math.round(p[i * 3 + 2] * 2e3)}`, j = at.get(k); if (j === undefined) at.set(k, i); else up[top(i)] = top(j); }   // panels sewn together are one piece
  for (let t = 0; t < I.length; t += 3) { const a = top(I[t]), b = top(I[t + 1]); up[b] = a; up[top(I[t + 2])] = a; }
  const vol = new Float32Array(n), area = new Float32Array(n), O = [0, 1.6, 0.1]; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [0, 1, 2].map((q) => O.map((o, e) => p[I[t + q] * 3 + e] - o)), k = top(I[t]), x = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), z = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); vol[k] += (a[0] * x + a[1] * y + a[2] * z) / 6; area[k] += Math.hypot(x, y, z) / 2; }
  const inw = new Float32Array(n), all = new Float32Array(n), num = new Float32Array(n), N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = top(i), x = p[i * 3] - S[i * 3], y = p[i * 3 + 1] - S[i * 3 + 1], z = p[i * 3 + 2] - S[i * 3 + 2]; inw[k] += x * nr[i * 3] + y * nr[i * 3 + 1] + z * nr[i * 3 + 2]; all[k] += Math.hypot(x, y, z); num[k]++; for (let e = 0; e < 3; e++) N[k * 3 + e] += nr[i * 3 + e]; }
  const R = S.slice(), cord = new Uint8Array(n); for (let i = 0; i < n; i++) { const k = top(i); if (all[k] > 0 && inw[k] > 0.5 * all[k] && Math.hypot(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]) < 0.35 * num[k] && Math.abs(vol[k]) < 0.004 * area[k]) { cord[i] = 1; for (let e = 0; e < 3; e++) R[i * 3 + e] = p[i * 3 + e]; } } R.cord = cord; return R;
}
/** The two breasts of a drawn heroine as smooth balls: the distance from the middle of each to its skin in every direction, as one quadratic function without corners. */
const BALL = (x, y, z) => [1, x, y, z, x * y, y * z, x * z, x * x - z * z, y * y - z * z];
function ballsOf(def, P) {
  const D = stepsOf(def).bust, far = new Float32Array(N); let top = 0; for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.4) top = Math.max(top, far[i] = Math.hypot(D[i * 3], D[i * 3 + 1], D[i * 3 + 2])); for (let i = 0; i < N; i++) far[i] /= top;
  let on = far; for (let r = 0; r < 2; r++) on = on.map((f, i) => { for (let e = NO[i]; e < NO[i + 1]; e++) f = Math.max(f, 0.85 * on[NL[e]]); return KIND[i] === 1 && armW[i] < 0.4 ? f : 0; }); on = on.map((f) => ss(0.1, 0.35, f));   // the ring where the breast meets the chest belongs to it
  const side = [1, -1].map((s) => {
    const C = [0, 0, 0]; let t = 0; for (let i = 0; i < N; i++) if (far[i] > 0.3 && P[i * 3] * s > 0) { t += far[i]; for (let e = 0; e < 3; e++) C[e] += P[i * 3 + e] * far[i]; } for (let e = 0; e < 3; e++) C[e] /= t; C[2] -= 0.02;
    const fit = (stiff) => {   // stiff: how strongly the shape is held to a plain ball
      const M = Array.from({ length: 9 }, (_, k) => { const r = new Float64Array(10); r[k] = k > 3 ? stiff : k ? 0.4 : 0; return r; });
      for (let i = 0; i < N; i++) if (far[i] > 0.3 && P[i * 3] * s > 0) { const x = P[i * 3] - C[0], y = P[i * 3 + 1] - C[1], z = P[i * 3 + 2] - C[2], l = Math.hypot(x, y, z), b = BALL(x / l, y / l, z / l), w = far[i]; for (let p = 0; p < 9; p++) { for (let q = 0; q < 9; q++) M[p][q] += w * b[p] * b[q]; M[p][9] += w * b[p] * l; } }
      for (let k = 0; k < 9; k++) { let p = k; for (let j = k; j < 9; j++) if (Math.abs(M[j][k]) > Math.abs(M[p][k])) p = j; [M[k], M[p]] = [M[p], M[k]]; for (let j = 0; j < 9; j++) if (j !== k) { const f = M[j][k] / M[k][k]; for (let q = k; q < 10; q++) M[j][q] -= f * M[k][q]; } }
      return M.map((r, k) => r[9] / r[k]);
    }, by = (q) => (x, y, z) => BALL(x, y, z).reduce((a, b, k) => a + b * q[k], 0), round = (R) => { const u = (a, b) => { const l = Math.hypot(a, b, 1); return 1 / R(a / l, b / l, 1 / l) * l; }, h = 0.05; for (let a = -1; a <= 1; a += 0.25) for (let b = -1; b <= 1; b += 0.25) { const m = u(a, b), l = 1 + a * a + b * b; for (const [p, r] of [[h, 0], [0, h], [h * 0.7, h * 0.7], [h * 0.7, -h * 0.7]]) if ((u(a + p, b + r) + u(a - p, b - r) - 2 * m) / (h * h) < 0.45 * u(0, 0) / l ** 1.5) return false; } return true; };   // round: no flat and no hollow place anywhere on the front
    let R; for (const k of [0.4, 2, 6, 20, 60, 200, 1e4]) { R = by(fit(k)); if (round(R)) break; } return { C, R };
  }), to = new Float32Array(N * 3);   // to: how far each skin point goes to lie on its ball
  for (let i = 0; i < N; i++) { const f = on[i]; if (!f) continue; const s = P[i * 3] < 0 ? -1 : 1, b = side[s > 0 ? 0 : 1], d = [0, 1, 2].map((e) => P[i * 3 + e] - b.C[e]), l = Math.hypot(...d) || 1, k = b.R(d[0] / l, d[1] / l, d[2] / l) / l - 1; for (let e = 0; e < 3; e++) to[i * 3 + e] = d[e] * k * f; if (s * (P[i * 3] + to[i * 3]) < 0.002) to[i * 3] = s * 0.002 - P[i * 3]; }
  return { on, side, to };
}
/** The outer sheet of every fitted garment near the bust as one net: v points, at/l their neighbours, twin points that share a place, rim its edges, back the inner sheet and the point each of its points lies behind. */
function mesh1(ch, m, p, I) {
  const n = p.length / 3, outer = new Uint8Array(n), back = [], place = new Map(), own = new Int32Array(n), to = new Map(), sides = new Map(), twin = [];
  for (const q of ch.parts) { const a = q.userData.at, f = q.userData.fit?.f; if (!a || (a[0] ? ch.veil : ch.mesh) !== m || !f && (q.userData.tag.phase !== 'outfit' || q.userData.brief || !q.userData.src)) continue; const c = f?.n ?? q.attributes.position.count, w = f ? f.pos[3] : null; place.clear(); for (let i = a[1]; i < a[1] + c; i++) { if (p[i * 3 + 1] < 1.2 || p[i * 3 + 1] > 1.9) continue; outer[i] = 1; if (f) back.push([i + f.n, i]); const j = (i - a[1]) * 3, k = w ? ((w[j] + 32768) * 65536 + w[j + 1] + 32768) * 65536 + w[j + 2] + 32768 : `${a[1]},${Math.round(p[i * 3] * 1e5)},${Math.round(p[i * 3 + 1] * 1e5)},${Math.round(p[i * 3 + 2] * 1e5)}`, u = place.get(k); own[i] = u ?? i; if (u === undefined) place.set(k, i); else twin.push([i, u]); } }
  for (let t = 0; t < I.length; t += 3) { if (!outer[I[t]] || !outer[I[t + 1]] || !outer[I[t + 2]]) continue; for (let e = 0; e < 3; e++) { const a = own[I[t + e]], b = own[I[t + (e + 1) % 3]]; if (a === b) continue; (to.get(a) ?? to.set(a, new Set()).get(a)).add(b); (to.get(b) ?? to.set(b, new Set()).get(b)).add(a); const k = Math.min(a, b) * n + Math.max(a, b); sides.set(k, (sides.get(k) ?? 0) + 1); } }
  const rim = new Uint8Array(n), edge = new Map(); for (const [k, c] of sides) if (c === 1) { const a = Math.floor(k / n), b = k % n; rim[a] = rim[b] = 1; for (const [x, y] of [[a, b], [b, a]]) (edge.get(x) ?? edge.set(x, []).get(x)).push(y); } for (const [v, u] of twin) rim[v] = rim[u];
  const thin = [], parts = [], got = new Set(); for (const s of to.keys()) {   // small closed pieces: laces, bows, buttons
    if (got.has(s)) continue; const c = [s]; got.add(s); for (let i = 0; i < c.length; i++) for (const u of to.get(c[i])) if (!got.has(u)) { got.add(u); c.push(u); } const set = new Set(c); parts.push(set);
  }
  const area = new Map(), of = new Map(); parts.forEach((q, i) => { for (const u of q) of.set(u, i); area.set(i, [0, 0, 0, 0]); }); for (let t = 0; t < I.length; t += 3) { const i = outer[I[t]] && outer[I[t + 1]] && outer[I[t + 2]] ? of.get(own[I[t]]) : undefined; if (i === undefined) continue; const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], u = [0, 1, 2].map((e) => p[b + e] - p[a + e]), w = [0, 1, 2].map((e) => p[c + e] - p[a + e]), x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], s = area.get(i); for (let e = 0; e < 3; e++) s[e] += x[e] / 2; s[3] += Math.hypot(...x) / 2; }
  const small = (i) => { const s = area.get(i); return s[3] < 0.08 && Math.hypot(s[0], s[1], s[2]) < 0.35 * s[3]; }; for (const [v, u] of back) { const i = of.get(own[u]); if (i !== undefined && small(i)) thin.push(v, u); }
  const v = [...to.keys()], at = [0], l = []; for (const i of v) { l.push(...to.get(i)); at.push(l.length); } return { v, at, l, twin, rim, edge, outer, back, thin };
}
/** Panels of a garment that lie under another of its panels, 0..1 per point: they are kept a little deeper, or their edges would show through on a larger bust. */
function beneath(L, o, kd) {
  const { net } = L, n = o.p.length / 3, Q = (L.all ??= nearby(o.p, o.n, kd, -2)), row = new Map(Q.v.map((v, i) => [v, i])), h = new Float32Array(n), P = o.p, N = o.n;
  net.v.forEach((v, i) => { const r = row.get(v); if (r === undefined || !net.outer[v]) return; const x = N[v * 3], y = N[v * 3 + 1], z = N[v * 3 + 2]; let best = 0;
    for (let k = Q.at[r]; k < Q.at[r + 1]; k++) { const u = Q.l[k]; if (!net.outer[u] || N[u * 3] * x + N[u * 3 + 1] * y + N[u * 3 + 2] * z < 0.5) continue; const a = P[u * 3] - P[v * 3], b = P[u * 3 + 1] - P[v * 3 + 1], c = P[u * 3 + 2] - P[v * 3 + 2], up = a * x + b * y + c * z; if (up < 0.0008 || up > 0.015 || a * a + b * b + c * c > 3.5 * up * up) continue; let near = false; for (let t = net.at[i]; t < net.at[i + 1]; t++) if (net.l[t] === u) near = true; if (!near) { best = 1; break; } }
    h[v] = best; });
  settle(net, h, 1, () => 0.7, 4); for (const [v, u] of net.back) h[v] = h[u]; return h;
}
/** Points of a net move towards the middle of their neighbours, w: how much (below 0: away from it). */
function settle(net, a, k, w, times, sharp = false) {   // points move towards the middle of their neighbours, w: how much; sharp: only where the net bends hard, a smooth round is left alone
  const act = [], f = []; net.v.forEach((v, i) => { const x = w(v); if (x) { act.push(i); f.push(x); } }); const d = new Float32Array(act.length * k), to = new Float32Array(sharp ? act.length : 0);
  for (let r = 0; r < times; r++) { for (let j = 0; j < act.length; j++) { const p = net.at[act[j]], q = net.at[act[j] + 1]; for (let e = 0; e < k; e++) { let s = 0; for (let t = p; t < q; t++) s += a[net.l[t] * k + e]; d[j * k + e] = s / (q - p); } } for (let j = 0; j < act.length; j++) { const v = net.v[act[j]] * k; if (sharp) { const g = f[j]; const p = net.at[act[j]], q = net.at[act[j] + 1]; let s = 0; for (let t = p; t < q; t++) { const u = net.l[t] * 3; s += Math.hypot(a[u] - a[v], a[u + 1] - a[v + 1], a[u + 2] - a[v + 2]); } to[j] = g * ss(0.1, 0.35, Math.hypot(d[j * 3] - a[v], d[j * 3 + 1] - a[v + 1], d[j * 3 + 2] - a[v + 2]) / (s / (q - p) + 1e-6)); } }
    for (let j = 0; j < act.length; j++) { const v = net.v[act[j]] * k, g = sharp ? to[j] : f[j]; if (g) for (let e = 0; e < k; e++) a[v + e] += (d[j * k + e] - a[v + e]) * g; } }
  for (const [v, u] of net.twin) for (let e = 0; e < k; e++) a[v * k + e] = a[u * k + e];
}
/** Fitted cloth shares its light with its own side only, outer or inner, however it was folded when it was cut; nets and other cloth with what faces the same way. */
function sheets(L, Q, nr) {
  const side = (v) => !L.sewn[v] || L.even.cord[v] || L.lift[v] > 0.02 ? 0 : L.net.outer[v] ? 1 : 2, l = [], w = [], at = [0];
  Q.v.forEach((v, i) => { const s = side(v); for (let k = Q.at[i]; k < Q.at[i + 1]; k++) { const u = Q.l[k], q = side(u); if (s && q ? s === q : nr[v * 3] * nr[u * 3] + nr[v * 3 + 1] * nr[u * 3 + 1] + nr[v * 3 + 2] * nr[u * 3 + 2] >= 0.3) { l.push(u); w.push(Q.w[k]); } } at.push(l.length); });
  return { v: Q.v, at, l, w };
}
/** Pleats that a garment was cut with fold over themselves on a fuller bust and their dark inside shows: there the cloth is spanned anew from the smooth cloth around them. mid: between the breasts, where cloth always faces forward. */
function unfold(net, I, A, zone, mid = () => false) {
  const n = A.length / 3, T = (net.tri ??= (() => { const own = new Int32Array(n).map((_, i) => i), l = []; for (const [v, u] of net.twin) own[v] = u; for (let t = 0; t < I.length; t += 3) { const q = [own[I[t]], own[I[t + 1]], own[I[t + 2]]]; if (net.outer[I[t]] && net.outer[I[t + 1]] && net.outer[I[t + 2]] && q[0] !== q[1] && q[1] !== q[2] && q[0] !== q[2]) l.push(...q); } return Int32Array.from(l); })()), row = (net.row ??= new Map(net.v.map((v, i) => [v, i])));
  const act = new Uint8Array(n); for (const v of net.v) if (zone(v)) act[v] = 1; const by = (net.by ??= (() => { let s = new Set(net.v.filter((v) => net.rim[v])); for (let q = 0; q < 3; q++) for (const v of [...s]) { const i = row.get(v); for (let k = net.at[i]; k < net.at[i + 1]; k++) s.add(net.l[k]); } return s; })()); for (const v of by) act[v] = 0;   // edges and what lies along them stay as they were cut
  const l = []; for (let t = 0; t < T.length; t += 3) if (act[T[t]] || act[T[t + 1]] || act[T[t + 2]]) l.push(t);
  for (let r = 0; r < 6; r++) {
    const c = new Float32Array(n * 3), F = new Float32Array(l.length * 3); l.forEach((t, i) => { const a = T[t] * 3, b = T[t + 1] * 3, d = T[t + 2] * 3, ux = A[b] - A[a], uy = A[b + 1] - A[a + 1], uz = A[b + 2] - A[a + 2], vx = A[d] - A[a], vy = A[d + 1] - A[a + 1], vz = A[d + 2] - A[a + 2]; F[i * 3] = uy * vz - uz * vy; F[i * 3 + 1] = uz * vx - ux * vz; F[i * 3 + 2] = ux * vy - uy * vx; for (const v of [a, b, d]) for (let e = 0; e < 3; e++) c[v + e] += F[i * 3 + e]; });
    settle(net, c, 3, (v) => act[v] ? 0.7 : 0, 30);
    let bad = new Set(); l.forEach((t, i) => { const a = T[t] * 3, b = T[t + 1] * 3, d = T[t + 2] * 3; if (F[i * 3] * (c[a] + c[b] + c[d]) + F[i * 3 + 1] * (c[a + 1] + c[b + 1] + c[d + 1]) + F[i * 3 + 2] * (c[a + 2] + c[b + 2] + c[d + 2]) < 0 || F[i * 3 + 2] < 0 && mid(T[t]) && mid(T[t + 1]) && mid(T[t + 2])) { bad.add(a / 3); bad.add(b / 3); bad.add(d / 3); } });
    if (!bad.size) break; for (let q = 0; q < 2 + (r >> 1); q++) for (const v of [...bad]) { const i = row.get(v); for (let k = net.at[i]; k < net.at[i + 1]; k++) bad.add(net.l[k]); }
    settle(net, A, 3, (v) => bad.has(v) && act[v] ? 0.9 : 0, 60);
  }
}
/** Clothes made for another body, on a woman whose bust has no form of its own: over the chest they follow those balls, not the flat faces of her skin, and are lit as one surface. */
function calm(ch, m, j, o, A, B, balls) {
  const g = m.geometry, n = A.length / 3, kd = g.attributes.aFx.array, L = link(ch.def.id, `${ch.def.id}/${ch.outfit?.id}@${ch.cut}/${j}`, o.p, g.attributes.skinIndex.array, g.attributes.skinWeight.array, g.userData.src), mine = new Uint8Array(n), on = new Float32Array(n);
  for (const p of ch.parts) { const a = p.userData.at; if (p.userData.fit && a && (a[0] ? ch.veil : ch.mesh) === m) mine.fill(1, a[1], a[1] + p.attributes.position.count); }
  const under = new Uint8Array(N); for (let v = 0; v < n; v++) { let f = 0; for (let k = v * M; k < v * M + M; k++) if (L.W[k]) { f += L.W[k] * balls.on[L.I[k]]; if (mine[v] && m === ch.mesh) under[L.I[k]] = 1; } on[v] = f; }
  const net = (L.net ??= mesh1(ch, m, o.p, g.index.array)), soft = (a, k, w, times) => settle(net, a, k, w, times);
  soft(on, 1, () => 0.6, 8);   // the breast passes into the rest of a garment without a step
  const deep = under.map((u, i) => { if (!u) return 0; for (let e = NO[i]; e < NO[i + 1]; e++) if (!under[NL[e]]) return 0; return 1; });   // skin with cloth all around it steps back under it
  const S = (L.drift ??= (() => { const s = cordsKept(g.index.array, A, B, evenPlaces(g.index.array, A, (v) => kd[v * 2] === 1, on)), d = s.map((x, i) => x - A[i]); d.cord = s.cord; return d; })()).map((x, i) => x + A[i]); S.cord = L.drift.cord;   // the same for every size
  for (const v of net.thin) S.cord[v] = 1;
  const I = g.index.array, wide = new Float32Array(n); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3]; if (!on[a] && !on[b]) continue; const d = Math.hypot(A[a * 3] - A[b * 3], A[a * 3 + 1] - A[b * 3 + 1], A[a * 3 + 2] - A[b * 3 + 2]); if (d > wide[a]) wide[a] = d; if (d > wide[b]) wide[b] = d; }   // wide: large faces need more air, their middle lies deeper than their corners
  for (let v = 0; v < n; v++) if (mine[v] && on[v]) { const d = [0, 1, 2].map((e) => S[v * 3 + e] - A[v * 3 + e]), l = Math.hypot(...d), k = l > 0.012 ? 0.012 / l : 1; for (let e = 0; e < 3; e++) S[v * 3 + e] = A[v * 3 + e] + d[e] * k; }
  const from = A.slice();
  L.sunk ??= beneath(L, o, kd);
  const nets = (L.nets ??= (() => { const l = new Float32Array(n); for (const p of ch.parts) if (p.userData.fit?.cut?.[0] === 4 && p.userData.at && (p.userData.at[0] ? ch.veil : ch.mesh) === m) l.fill(0.012, p.userData.at[1], p.userData.at[1] + p.attributes.position.count); return l; })());   // a net is worn over what lies under it
  { const out = g.attributes.aOut; if (out) { for (let v = 0; v < n; v++) if (on[v] > 0.05 && kd[v * 2] === 1) out.array[v] = 0; out.needsUpdate = true; } }   // no drawn contour in the cleavage
  const cy = balls.side[0].C[1], held = (v) => kd[v * 2] === 1 || mine[v] ? 0 : (1 - ss(0.03, 0.075, Math.abs(from[v * 3]))) * (1 - ss(cy - 0.06, cy - 0.01, from[v * 3 + 1]));   // held: in the middle, under the breasts, cloth cut from her own body keeps its place
  for (let v = 0; v < n; v++) {
    const f = on[v] * (1 - held(v)); if (!f) continue;
    if (!mine[v]) { for (let k = v * M; k < v * M + M; k++) if (L.W[k]) { const i = L.I[k]; for (let e = 0; e < 3; e++) A[v * 3 + e] += L.W[k] * balls.to[i * 3 + e]; if (kd[v * 2] === 1 && deep[i]) { const b = balls.side[A[v * 3] > 0 ? 0 : 1]; for (let e = 0; e < 3; e++) { const d = (b.C[e] - A[v * 3 + e]) * 0.18 * Math.min(1, 3 * f); A[v * 3 + e] += e < 2 ? d : Math.min(0, d); } } } if (kd[v * 2] !== 1) { const b = balls.side[A[v * 3] < 0 ? 1 : 0], d = [0, 1, 2].map((e) => A[v * 3 + e] - b.C[e]), l = Math.hypot(...d) || 1, h = l - b.R(d[0] / l, d[1] / l, d[2] / l), q = 0.88 * (h - 0.012) * f * (1 - ss(0.03, 0.08, Math.abs(h))); for (let e = 0; e < 3; e++) A[v * 3 + e] -= d[e] / l * q; } continue; }   // skin, and clothes cut from her own body, go with the skin
    const s = S[v * 3] < 0 ? -1 : 1, b = balls.side[s > 0 ? 0 : 1], x = S[v * 3] - b.C[0], y = S[v * 3 + 1] - b.C[1], z = S[v * 3 + 2] - b.C[2], l = Math.hypot(x, y, z) || 1, r = b.R(x / l, y / l, z / l), t = r + 0.013 + nets[v] - 0.005 * L.sunk[v] + Math.min(0.015, Math.max(0, wide[v] - 0.03) ** 2 / (3 * r)) + (S.cord[v] ? 0.3 : 0.08) * Math.min(0.02, Math.max(-0.02, l - r - 0.013)), k = t / l;
    const to = [s * Math.max(0.003, s * (b.C[0] + x * k)), b.C[1] + y * k, b.C[2] + z * k]; for (let e = 0; e < 3; e++) A[v * 3 + e] += (to[e] - A[v * 3 + e]) * f;
  }
  {   // necklines stay as wide and as deep as they were cut: what their edges give way is evened out along the edge
    const D = new Map(); for (let v = 0; v < n; v++) if (on[v] && kd[v * 2] !== 1 && !S.cord[v] && (net.rim[v] || !mine[v])) { const f = Math.min(1, 2 * on[v]) * (mine[v] ? (1 - ss(0.045, 0.085, Math.abs(from[v * 3]))) * ss(cy - 0.02, cy + 0.03, from[v * 3 + 1]) : 1 - ss(0.06, 0.12, Math.abs(from[v * 3]))), low = f * (1 - ss(0.05, 0.09, Math.abs(from[v * 3]))) * (1 - ss(cy - 0.07, cy - 0.02, from[v * 3 + 1])), d = [0, 1, 2].map((e) => (A[v * 3 + e] - from[v * 3 + e]) * (mine[v] ? e < 2 ? 1 - f : 1 : e ? 1 - low : 1 - f)); if (net.rim[v]) D.set(v, d); else for (let e = 0; e < 3; e++) A[v * 3 + e] = from[v * 3 + e] + d[e]; }
    const next = []; for (const v of D.keys()) { const l = (net.edge.get(v) ?? []).filter((u) => D.has(u)); if (l.length === 2) next.push([v, l[0], l[1]]); }
    const Q = (L.all ??= nearby(o.p, o.n, kd, -2)), row = (L.row ??= new Map(Q.v.map((v, i) => [v, i]))), ends = [...D].filter(([v]) => mine[v] && row.has(v));   // edges that lay on one another, or on other cloth, stay there
    for (let r = 0; r < 8; r++) { const to = ends.map(([v, d]) => { const s = [0, 0, 0]; let t = 0; const i = row.get(v); for (let k = Q.at[i]; k < Q.at[i + 1]; k++) { const u = Q.l[k]; if (!net.outer[u] || S.cord[u]) continue; const q = D.get(u) ?? (net.rim[u] ? null : [0, 1, 2].map((e) => A[u * 3 + e] - from[u * 3 + e])); if (!q) continue; t += Q.w[k]; for (let e = 0; e < 3; e++) s[e] += Q.w[k] * q[e]; } return t ? s.map((x) => x / t) : d; }); ends.forEach(([v], i) => { ends[i][1] = to[i]; D.set(v, to[i]); }); }
    for (const [v, d] of D) for (let e = 0; e < 3; e++) A[v * 3 + e] = from[v * 3 + e] + d[e]; for (let r = 0; r < 12; r++) { const to = next.map(([v, a, b]) => [0, 1, 2].map((e) => A[v * 3 + e] * 0.5 + (A[a * 3 + e] + A[b * 3 + e]) * 0.25)); next.forEach(([v], i) => { const f = 1 - ss(0.1, 0.14, Math.abs(from[v * 3])); for (let e = 0; e < 3; e++) A[v * 3 + e] += (to[i][e] - A[v * 3 + e]) * f; }); }
    for (const [v, u] of net.twin) if (D.has(u)) for (let e = 0; e < 3; e++) A[v * 3 + e] = A[u * 3 + e];
  }
  for (const p of ch.parts) {   // buttons and beads move as they are
    const a = p.userData.at, c = p.attributes.position.count; if (!a || (a[0] ? ch.veil : ch.mesh) !== m || p.userData.fit || p.userData.src || p.userData.tag.phase !== 'outfit' || c > 200) continue; const d = [0, 0, 0]; let t = 0; for (let v = a[1]; v < a[1] + c; v++) t += on[v]; if (!t) continue;
    for (let v = a[1]; v < a[1] + c; v++) for (let e = 0; e < 3; e++) d[e] += (A[v * 3 + e] - from[v * 3 + e]) / c; for (let v = a[1]; v < a[1] + c; v++) for (let e = 0; e < 3; e++) A[v * 3 + e] = from[v * 3 + e] + d[e];
  }
  const slack = on.map((f, v) => S.cord[v] || net.rim[v] || !mine[v] && (A[v * 3 + 1] > cy - 0.03 || Math.abs(from[v * 3]) < 0.1) ? 0 : Math.max(Math.min(1, 5 * f * (1 - f)), f * (1 - ss(0.015, 0.055, Math.abs(A[v * 3])))) * 0.7); soft(A, 3, (v) => slack[v], 90);   // between the breasts and where they end the cloth spans freely
  const front = (v) => { const b = balls.side[A[v * 3] < 0 ? 1 : 0], x = A[v * 3] - b.C[0], y = A[v * 3 + 1] - b.C[1], z = A[v * 3 + 2] - b.C[2]; return z > 0.45 * Math.hypot(x, y, z); }; unfold(net, I, A, (v) => on[v] > 0.3 && mine[v] && !S.cord[v] && !net.rim[v] && !nets[v] && (!net.thin.length || Math.abs(from[v * 3]) > 0.05 && front(v)), net.thin.length ? undefined : (v) => Math.abs(from[v * 3]) < 0.05 && from[v * 3 + 1] > cy - 0.06 && from[v * 3 + 2] > 0.05);   // a laced opening keeps its turned edges
  {   // skin in the cleavage never comes through the cloth that spans it
    const q = 0.014, cells = new Map(), key = (x, y) => Math.floor(x / q) * 4096 + Math.floor(y / q); for (const v of net.v) if (mine[v] && on[v] && !nets[v] && !S.cord[v] && Math.abs(A[v * 3]) < 0.12 && A[v * 3 + 2] > 0.02) { const k = key(A[v * 3], A[v * 3 + 1]), z = cells.get(k); if (z === undefined || A[v * 3 + 2] < z) cells.set(k, A[v * 3 + 2]); }
    if (cells.size) for (let v = 0; v < n; v++) if (on[v] && kd[v * 2] === 1 && Math.abs(A[v * 3]) < 0.09) { let z = 9, s = 0; for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) { const c = cells.get(key(A[v * 3] + a * q, A[v * 3 + 1] + b * q)); if (c === undefined) continue; z = Math.min(z, c); if (a < 0) s |= 1; if (a > 0) s |= 2; if (b < 0) s |= 4; if (b > 0) s |= 8; } if (s === 15) A[v * 3 + 2] = Math.min(A[v * 3 + 2], z - 0.03); }
  }
  if (S.cord.includes(1)) {   // a lace goes along with the cloth it lies on, a little further out, and keeps its shape
    const Q = (L.all ??= nearby(o.p, o.n, kd, -2)), D = new Map(), l = []; Q.v.forEach((v, i) => { if (S.cord[v] && mine[v]) l.push([v, i]); });
    for (const [v, i] of l) { const d = [0, 0, 0]; let t = 1e-9; for (let k = Q.at[i], j = 1 + ((Q.at[i + 1] - k) / 60 | 0); k < Q.at[i + 1]; k += j) { const u = Q.l[k]; if (S.cord[u] || !mine[u]) continue; t += Q.w[k]; for (let e = 0; e < 3; e++) d[e] += Q.w[k] * (A[u * 3 + e] - from[u * 3 + e]); } D.set(v, [...d, t]); }
    for (let r = 0; r < 4; r++) { const to = l.map(([v, i]) => { const d = [0, 0, 0, 0]; for (let k = Q.at[i], j = 1 + ((Q.at[i + 1] - k) / 24 | 0); k < Q.at[i + 1]; k += j) { const q = D.get(Q.l[k]); if (q) for (let e = 0; e < 4; e++) d[e] += Q.w[k] * q[e]; } return d.map((x) => x / (d[3] || 1)); }); l.forEach(([v], i) => D.set(v, to[i])); }
    for (const [v, d] of D) if (d[3]) for (let e = 0; e < 3; e++) A[v * 3 + e] = from[v * 3 + e] + d[e] + (e === 2 ? 0.006 * on[v] : 0);
  }
  { const c = normals(g, A); for (const [v, u] of net.back) if (on[u] > 0.02 && !S.cord[u]) { const f = ss(0.02, 0.4, on[u]); for (let e = 0; e < 3; e++) A[v * 3 + e] += (A[u * 3 + e] - (net.rim[u] ? 0 : 0.0025) * c[u * 3 + e] - A[v * 3 + e]) * f; } }
  const c = normals(g, A); for (let v = 0; v < n; v++) if (on[v] && kd[v * 2] === 1) { let l = 0; const a = [0, 1, 2].map((e) => { const x = B[v * 3 + e] * (1 - on[v]) + c[v * 3 + e] * on[v]; l += x * x; return x; }); l = Math.sqrt(l) || 1; for (let e = 0; e < 3; e++) B[v * 3 + e] = a[e] / l; }
  const Q = (L.near ??= nearby(o.p, o.n, kd));
  Q.v.forEach((v, i) => { const f = on[v]; if (!f) return; let x = 0, y = 0, z = 0; for (let k = Q.at[i]; k < Q.at[i + 1]; k++) { const u = Q.l[k] * 3, q = Q.w[k]; x += c[u] * q; y += c[u + 1] * q; z += c[u + 2] * q; } const l = Math.hypot(x, y, z) || 1, a = [x / l, y / l, z / l].map((s, e) => B[v * 3 + e] + (s - B[v * 3 + e]) * f), r = Math.hypot(...a) || 1; for (let e = 0; e < 3; e++) B[v * 3 + e] = a[e] / r; });
  {   // fitted cloth is lit along its own sheet, whatever it was folded like when it was cut
    const c2 = normals(g, A); soft(c2, 3, (v) => on[v] ? 0.7 : 0, 24); const set = (v, u, s) => { const f = Math.min(1, 3 * on[u]); if (!f || S.cord[u]) return; const a = [0, 1, 2].map((e) => B[v * 3 + e] * (1 - f) + s * c2[u * 3 + e] * f), l = Math.hypot(...a) || 1; for (let e = 0; e < 3; e++) B[v * 3 + e] = a[e] / l; };
    for (const [v, u] of net.back) { set(u, u, 1); set(v, u, -1); }
  }
  const cap = (v) => { const b = balls.side[A[v * 3] < 0 ? 1 : 0], x = A[v * 3] - b.C[0], y = A[v * 3 + 1] - b.C[1], z = A[v * 3 + 2] - b.C[2]; return z > 0.72 * Math.hypot(x, y, z); }, zone = (v) => on[v] > 0.5 && mine[v] && !S.cord[v] && cap(v);   // only on the front of each breast: elsewhere folds are meant
  agree(L, ch, m, o, kd, B, zone); agree(L, ch, m, o, kd, B, zone); untangle(L, I, o.p, A, B, (v) => zone(v) && !L.mixed[v]);
}
/** Cloth points of the chest with the points of the same layer around them. */
function nearby(p, nr, kd, turn = 0.3, R = 0.022) {
  const v = [], cell = new Map(), key = (x, y, z) => (Math.floor(x / R) + 50) * 1e6 + (Math.floor(y / R) + 50) * 1e3 + Math.floor(z / R) + 50;
  for (let i = 0; i < p.length / 3; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (kd[i * 2] === 1 || y < 1.36 || y > 1.88 || z < -0.08 || Math.abs(x) > 0.3) continue; v.push(i); const k = key(x, y, z), l = cell.get(k); if (l) l.push(i); else cell.set(k, [i]); }
  const at = [0], l = [], w = []; for (const i of v) {
    const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const j of cell.get(key(x + a * R, y + b * R, z + c * R)) ?? []) {
      const d = ((p[j * 3] - x) ** 2 + (p[j * 3 + 1] - y) ** 2 + (p[j * 3 + 2] - z) ** 2) / (R * R); if (d >= 1 || nr[i * 3] * nr[j * 3] + nr[i * 3 + 1] * nr[j * 3 + 1] + nr[i * 3 + 2] * nr[j * 3 + 2] < turn) continue; l.push(j); w.push((1 - d) ** 2);
    } at.push(l.length);
  }
  return { v, at, l, w };
}
/** smooth normals of an indexed mesh, one per position (vertices that share a place share it) */
function normals(geo, pos) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(geo.index); g.computeVertexNormals(); return g.attributes.normal.array; }

/** The plain chest has a fold under the bust where skin and cloth double back. This gives every point its place on the same mesh with that fold smoothed out, so */
/** neighbours follow one another evenly when a large bust is formed: without it the fold stays as a crease and a corner. Small or narrow parts (buttons, cords) keep their place. */
function evenPlaces(I, p, isSkin = () => true, part = null, sewn = null) {
  const n = p.length / 3, at = new Map(), own = new Int32Array(n), sides = new Map(), near = (v) => { const y = p[v * 3 + 1], r = (a, b, t) => Math.min(1, Math.max(0, (t - a) / (b - a))); return r(0.225, 0.2, Math.abs(p[v * 3])) * r(1.34, 1.38, y) * r(1.82, 1.76, y) * r(-0.04, 0.01, p[v * 3 + 2]); };
  const S = Float32Array.from(p), w = new Float32Array(n); for (let v = 0; v < n; v++) w[v] = part ? part[v] : near(v); for (let v = 0; v < n; v++) { own[v] = v; if (!w[v]) continue; const k = `${Math.round(p[v * 3] * 4e3)},${Math.round(p[v * 3 + 1] * 4e3)},${Math.round(p[v * 3 + 2] * 4e3)},${isSkin(v)}`; own[v] = at.get(k) ?? (at.set(k, v), v); }
  const up = new Int32Array(n).map((_, i) => i), root = (v) => { while (up[v] !== v) v = up[v] = up[up[v]]; return v; }, area = new Float32Array(n), box = new Map();
  for (let t = 0; t < I.length; t += 3) { const q = [own[I[t]], own[I[t + 1]], own[I[t + 2]]]; up[root(q[1])] = root(q[0]); up[root(q[2])] = root(q[0]); if (!w[q[0]] && !w[q[1]] && !w[q[2]]) continue; for (let e = 0; e < 3; e++) { const a = q[e], b = q[(e + 1) % 3]; if (a === b) continue; const k = Math.min(a, b) * n + Math.max(a, b); sides.set(k, (sides.get(k) ?? 0) + 1); } }
  for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], u = [0, 1, 2].map((e) => p[b + e] - p[a + e]), x = [0, 1, 2].map((e) => p[c + e] - p[a + e]); area[root(own[I[t]])] += Math.hypot(u[1] * x[2] - u[2] * x[1], u[2] * x[0] - u[0] * x[2], u[0] * x[1] - u[1] * x[0]) / 2; }
  for (let v = 0; v < n; v++) { const r = root(own[v]), b = box.get(r) ?? box.set(r, [9, 9, 9, -9, -9, -9]).get(r); for (let e = 0; e < 3; e++) { b[e] = Math.min(b[e], p[v * 3 + e]); b[e + 3] = Math.max(b[e + 3], p[v * 3 + e]); } }
  const big = new Map([...box].map(([r, b]) => { const l = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]); return [r, l > 0.12 && area[r] / l > 0.05]; })), rim = new Uint8Array(n), A = [], B = [], G = [], sum = new Float32Array(n);
  for (const [k, c] of sides) if (c === 1) rim[Math.floor(k / n)] = rim[k % n] = 1;
  for (const [k, c] of sides) { const a = Math.floor(k / n), b = k % n, g = 1 / (0.002 + Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2])); for (const [f, t] of [[a, b], [b, a]]) if ((!rim[f] || c === 1) && w[f] && big.get(root(f))) { A.push(f); B.push(t); G.push(g); sum[f] += g; } }
  const rounds = sewn ? 90 : 24;   // sewn: the fine meshes of fitted garments need more of them, but not their edges, or a neckline would draw tight
  const to = new Float32Array(n * 3); for (let r = 0; r < rounds; r++) { to.fill(0); for (let i = 0; i < A.length; i++) { const a = A[i] * 3, b = B[i] * 3, g = G[i]; to[a] += S[b] * g; to[a + 1] += S[b + 1] * g; to[a + 2] += S[b + 2] * g; } for (let v = 0; v < n; v++) if (sum[v] && (r < 24 || sewn[v] && !rim[v])) for (let e = 0; e < 3; e++) S[v * 3 + e] += 0.62 * w[v] * (to[v * 3 + e] / sum[v] - S[v * 3 + e]); }
  for (let v = 0; v < n; v++) if (own[v] !== v) for (let e = 0; e < 3; e++) S[v * 3 + e] = S[own[v] * 3 + e]; return S;
}
const evenBodies = new Map(), evenBody = (id) => evenBodies.get(id) ?? (evenBodies.set(id, evenPlaces(scalp.TRI, bodyOf(id).P)), evenBodies.get(id));

/** Do the slow part (finding the skin under every vertex) ahead of the first slider move. */
export function warmShape(ch) { if (OWN[ch.def.id]) [ch.mesh, ch.veil].filter(Boolean).forEach((m, j) => { const g = m.geometry; link(ch.def.id, `${ch.def.id}/${ch.outfit?.id}@${ch.cut}/${j}`, (ch._own?.m[j].p ?? g.attributes.position.array), g.attributes.skinIndex.array, g.attributes.skinWeight.array, g.userData.src); }); }

/** Even out one value per point over the front of the bust, so breast and belly meet in a round and not in a corner. Points on the same spot count as one. */
function spread(g, p, a) {
  const s = (g.userData.spread ??= (() => { const at = new Map(), id = new Int32Array(a.length).fill(-1), T = g.index.array, k = g.attributes.aFx.array; let n = 0; for (let v = 0; v < a.length; v++) { const y = p[v * 3 + 1], z = p[v * 3 + 2]; if (y < 1.3 || y > 1.8 || z < 0 || Math.abs(p[v * 3]) > 0.24) continue; const q = [k[v * 2], Math.round(p[v * 3] * 2e4), Math.round(y * 2e4), Math.round(z * 2e4)].join(), i = at.get(q); if (i === undefined) at.set(q, id[v] = n++); else id[v] = i; } const e = []; for (let t = 0; t < T.length; t += 3) for (let c = 0; c < 3; c++) { const x = id[T[t + c]], y = id[T[t + (c + 1) % 3]]; if (x >= 0 && y >= 0 && x !== y) e.push(x, y); } return { id, n, e: Int32Array.from(e) }; })()), x = new Float32Array(s.n), y = new Float32Array(s.n), m = new Uint16Array(s.n);
  for (let v = 0; v < a.length; v++) if (s.id[v] >= 0) x[s.id[v]] = Math.max(x[s.id[v]], a[v]); for (let i = 0; i < s.e.length; i++) m[s.e[i]]++;
  for (let r = 0; r < 26; r++) { y.fill(0); for (let i = 0; i < s.e.length; i += 2) { y[s.e[i]] += x[s.e[i + 1]]; y[s.e[i + 1]] += x[s.e[i]]; } for (let i = 0; i < s.n; i++) if (m[i]) x[i] += (Math.max(y[i] / m[i], x[i] * 0.9) - x[i]) * 0.6; }
  for (let v = 0; v < a.length; v++) if (s.id[v] >= 0) a[v] = x[s.id[v]] * ss(1.34, 1.46, p[v * 3 + 1]);
}
/** Give a built character the figure saved for its hero (or the one passed in). Safe to call on every slider move. */
// Weld UV duplicates before fairing, otherwise a texture seam can open as the
// underside turns. A forward/backward pair removes kinks without shrinking it.

/** A top that ends on the breast lies on it down to its edge: there the cloth keeps its height and is laid onto the nearest skin, so it curves in with it instead of standing off like a shell. */
function hugHem(ch, m, L, o, A, skin, move, F0, F1, kd) {
  const n = A.length / 3, Q = 0.01, R = 24;
  const H = (L.hug ??= (() => {   // how near a point lies to the lower edge of the top, 0..1
    const w = new Float32Array(n), low = new Float32Array(2 * R + 1).fill(9), mine = [];
    for (const p of ch.parts ?? []) { const a = p.userData.at, t = p.userData.tag; if (!a || (a[0] ? ch.veil : ch.mesh) !== m || t?.phase !== 'outfit' || p.userData.brief || p.userData.fit?.cut?.[0] === 4) continue; const l = []; let y0 = 9; for (let v = a[1]; v < a[1] + p.attributes.position.count; v++) if (kd[v * 2] !== 1 && !L.even.cord[v] && o.p[v * 3 + 2] > -0.05 && L.W[v * M] && !L.low[v]) { l.push(v); if (o.p[v * 3 + 2] > 0.08 && Math.abs(o.p[v * 3]) < 0.12) y0 = Math.min(y0, o.p[v * 3 + 1]); } if (y0 > 1.44 && y0 < 9) mine.push(...l); }
    for (const v of mine) if (o.p[v * 3 + 2] > 0.02) { const i = R + Math.round(o.p[v * 3] / Q); if (i >= 0 && i <= 2 * R) low[i] = Math.min(low[i], o.p[v * 3 + 1]); }
    for (let i = 0; i <= 2 * R; i++) if (low[i] > 8) { let d = 1; while (d < R && !(low[i - d] < 8) && !(low[i + d] < 8)) d++; low[i] = Math.min(low[i - d] ?? 9, low[i + d] ?? 9); }
    const edge = low.map((_, i) => { let s = 0, t = 0; for (let d = -2; d <= 2; d++) if (low[i + d] < 8) { s += low[i + d]; t++; } return t ? s / t : 9; });
    for (const v of mine) { const f = Math.min(2 * R - 1e-3, Math.max(0, R + o.p[v * 3] / Q)), i = Math.floor(f), e = edge[i] + (edge[i + 1] - edge[i]) * (f - i); if (e < 8 && e > 1.47) w[v] = (1 - ss(0.02, 0.085, o.p[v * 3 + 1] - e)) * ss(-0.05, 0.01, o.p[v * 3 + 2]) * ss(0.015, 0.09, Math.abs(o.p[v * 3])); } return w;   // in the middle it spans from one side to the other
  })());
  if (!H.some((h) => h)) return;
  const D = (L.off ??= (() => {   // how far a point lay off the plain skin
    const d = new Float32Array(n); for (let v = 0; v < n; v++) if (H[v]) { const a = [0, 0, 0]; let s = 0; for (let k = v * M; k < v * M + M; k++) for (let e = 0; e < 3; e++) a[e] += F0[L.I[k] * 3 + e] * L.W[k]; const l = Math.hypot(...a) || 1; for (let e = 0; e < 3; e++) { let q = 0; for (let k = v * M; k < v * M + M; k++) q += skin[L.I[k] * 3 + e] * L.W[k]; s += (o.p[v * 3 + e] - q) * a[e] / l; } d[v] = Math.min(0.013, Math.max(0.0035, 0.0035 + 0.8 * (s - 0.009))); } return d;
  })());
  const G = (chestOf[ch.def.id] ??= (() => { const at = new Map(), T = scalp.TRI, ok = (i) => KIND[i] === 1 && armW[i] < 0.5 && skin[i * 3 + 2] > -0.06 && skin[i * 3 + 1] > 1.38 && skin[i * 3 + 1] < 1.85; for (let t = 0; t < T.length; t += 3) if (ok(T[t]) && ok(T[t + 1]) && ok(T[t + 2])) for (let j = 0; j < 3; j++) { const l = at.get(T[t + j]); if (l) l.push(t); else at.set(T[t + j], [t]); } return [...at]; })());
  const B = new Float32Array(skin.length), T = scalp.TRI; for (const [i] of G) for (let e = i * 3; e < i * 3 + 3; e++) B[e] = skin[e] + move[e];
  const to = new Float32Array(n * 3), done = new Map(), c = [0, 0, 0];
  const lay = (cand, x, y, z) => {
      const near = [[9, null], [9, null], [9, null], [9, null]]; for (const g of cand) { const i = g[0] * 3, d = (B[i] - x) ** 2 + (B[i + 1] - y) ** 2 + (B[i + 2] - z) ** 2; if (d < near[3][0]) { near[3] = [d, g]; near.sort((p, q) => p[0] - q[0]); } }
      let best = 9, r = [x, y, z, 0, 0, 1]; const seen = new Set();
      for (const [, g] of near) if (g) for (const t of g[1]) { if (seen.has(t)) continue; seen.add(t); const a = T[t] * 3, b = T[t + 1] * 3, d = T[t + 2] * 3; closest(B, a, b, d, x, y, z, c); let px = 0, py = 0, pz = 0; for (const [i, w] of [[a, c[0]], [b, c[1]], [d, c[2]]]) { px += B[i] * w; py += B[i + 1] * w; pz += B[i + 2] * w; }
        const h = (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2; if (h >= best) continue; best = h; let qx = 0, qy = 0, qz = 0, nx = 0, ny = 0, nz = 0; for (const [i, w] of [[a, c[0]], [b, c[1]], [d, c[2]]]) { const s = (px - B[i]) * F1[i] + (py - B[i + 1]) * F1[i + 1] + (pz - B[i + 2]) * F1[i + 2]; qx += w * (px - s * F1[i]); qy += w * (py - s * F1[i + 1]); qz += w * (pz - s * F1[i + 2]); nx += w * F1[i]; ny += w * F1[i + 1]; nz += w * F1[i + 2]; }
        const l = Math.hypot(nx, ny, nz) || 1; r = [px + 0.7 * (qx - px), py + 0.7 * (qy - py), pz + 0.7 * (qz - pz), nx / l, ny / l, nz / l]; }   // on the round of the skin, not on its flat faces
      return r;
  };
  for (let v = 0; v < n; v++) if (H[v]) {
    const x = A[v * 3], y = A[v * 3 + 1], z = A[v * 3 + 2], key = Math.round(x * 1e5) + ',' + Math.round(y * 1e5) + ',' + Math.round(z * 1e5); let r = done.get(key);
    if (!r) {
      const cand = []; for (const g of G) { const i = g[0] * 3, d = (B[i] - x) ** 2 + (B[i + 1] - y) ** 2 + (B[i + 2] - z) ** 2; if (d < 0.0081 && B[i] * x > -1e-4) cand.push(g); }
      for (let turn = 0, y1 = y; turn < 4; turn++) { r = lay(cand, x, y1, z); const d = r[1] + D[v] * r[4] - y; if (Math.abs(d) < 0.002) break; y1 -= d; }   // an edge does not ride up when it is laid on
      done.set(key, r);
    }
    for (let e = 0; e < 3; e++) to[v * 3 + e] = r[e] + D[v] * r[e + 3];
  }
  for (let v = 0; v < n; v++) if (H[v]) for (let e = 0; e < 3; e++) A[v * 3 + e] += (to[v * 3 + e] - A[v * 3 + e]) * H[v];
}
const chestOf = {};
/** Shares of the corners a, b, c for the point of their triangle that lies nearest to x, y, z. */
function closest(P, a, b, c, x, y, z, out) {
  const ab = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], ac = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], dot = (u, i) => u[0] * (x - P[i]) + u[1] * (y - P[i + 1]) + u[2] * (z - P[i + 2]), set = (u, v, w) => { out[0] = u; out[1] = v; out[2] = w; };
  const d1 = dot(ab, a), d2 = dot(ac, a); if (d1 <= 0 && d2 <= 0) return set(1, 0, 0); const d3 = dot(ab, b), d4 = dot(ac, b); if (d3 >= 0 && d4 <= d3) return set(0, 1, 0);
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const t = d1 / (d1 - d3 || 1); return set(1 - t, t, 0); } const d5 = dot(ab, c), d6 = dot(ac, c); if (d6 >= 0 && d5 <= d6) return set(0, 0, 1);
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const t = d2 / (d2 - d6 || 1); return set(1 - t, 0, t); } const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const t = (d4 - d3) / (d4 - d3 + d5 - d6 || 1); return set(0, 1 - t, t); }
  const k = 1 / (va + vb + vc || 1); set(1 - (vb + vc) * k, vb * k, vc * k);
}
function roundSkin(geo, rest, A, keep, fullness) {
  const kd=geo.attributes.aFx.array, idx=geo.index.array;
  const same=new Map(), ids=new Map(), twin=[], edges=new Map();
  for(let v=0;v<keep.length;v++) {
    const k=v*3;
    if (kd[v*2]!==1 || keep[v]>=.999 || rest[k+2]<.01) continue;
    const key=Math.round(rest[k]*1e5)+'/'+Math.round(rest[k+1]*1e5)+'/'+Math.round(rest[k+2]*1e5);
    if(!same.has(key)) same.set(key,v);
    const a=same.get(key); ids.set(v,a);
    if(v!==a) twin.push([v,a]);
  }
  for(let t=0;t<idx.length;t+=3) {
    if (!ids.has(idx[t]) && !ids.has(idx[t+1]) && !ids.has(idx[t+2])) continue;
    for(let j=0;j<3;j++){
      const a=ids.get(idx[t+j]); if(a==null) continue;
      if(!edges.has(a)) edges.set(a,new Set());
      for(let e=1;e<=2;e++){
        const b=idx[t+(j+e)%3];
        edges.get(a).add(ids.get(b)??b);
      }
    }
  }
  const v=[], at=[0], l=[];
  for(const [a,list] of edges){ v.push(a); l.push(...list); at.push(l.length); }
  const sides=new Map(), cut=new Set();   // the edge where skin ends under a top stays: evened out it would shrink away from the cloth
  for(let t=0;t<idx.length;t+=3) for(let j=0;j<3;j++){
    const a=ids.get(idx[t+j]), b=ids.get(idx[t+(j+1)%3]); if(a==null || b==null) continue;
    const k=Math.min(a,b)*keep.length+Math.max(a,b); sides.set(k,(sides.get(k)??0)+1);
  }
  for(const [k,c] of sides) if(c===1){ cut.add(Math.floor(k/keep.length)); cut.add(k%keep.length); }
  const net={v,at,l,twin};
  const weight=i=>cut.has(i) ? 0 : fullness*ss(.015,.5,1-keep[i])*ss(.016,.055,Math.abs(rest[3*i]));
  settle(net,A,3,i=>.45*weight(i),5);
  for(let j=0;j<8;j++){
    settle(net,A,3,i=>.57*weight(i),1);
    settle(net,A,3,i=>-.5*weight(i),1);
  }
}

export function applyShape(ch, shape = shapeOf(ch.def.id)) {
  const def = ch.def; if (!OWN[def.id] || !bodyOf(def.id)) return; const move = moveOf(def, shape), meshes = [ch.mesh, ch.veil].filter(Boolean); const soft = def.gender === 'f' && !def.real && !!ch.round; if (!move && !ch._own && !soft) return;
  ch._own ??= { armOut: ch.B.armOut, front: ch.B.front, m: meshes.map((m) => { const g = m.geometry, p = g.attributes.position.array.slice(); return { p, n: g.attributes.normal.array.slice(), c: normals(g, p.slice()) }; }) };
  const skin = bodyOf(def.id).P, F0 = move && restFacing(def.id), F1 = move && facing(skin.map((v, i) => v + move[i]));
  const balls = soft && ballsOf(def, move ? skin.map((v, i) => v + move[i]) : skin);
  meshes.forEach((m, j) => {
    let bustAt = null; const g = m.geometry, o = ch._own.m[j], pos = g.attributes.position, nor = g.attributes.normal, A = pos.array, B = nor.array;
    if (!move) { A.set(o.p); B.set(o.n); } else {
      const L = link(def.id, `${def.id}/${ch.outfit?.id}@${ch.cut}/${j}`, o.p, g.attributes.skinIndex.array, g.attributes.skinWeight.array, g.userData.src), n = A.length / 3, form = move.form, base = move.rest ?? move, keep = form ? new Float32Array(n).fill(1) : null;
      const rounded = form && move.b > move.own + .2 ? new Float32Array(A.length) : null;
      for (let v = 0; v < n; v++) for (let e = 0; e < 3; e++) { let s = 0; for (let k = v * M; k < v * M + M; k++) s += base[L.I[k] * 3 + e] * L.W[k]; A[v * 3 + e] = o.p[v * 3 + e] + s; }
      const plain = form && A.slice(), level = form && new Float32Array(n), firm = form && new Float32Array(n), least = form && new Float32Array(n);   // plain: without the bust; level, firm: where the form wants each point, see land() in fashionlife/bust.js
      if (form) {   // lift: sheer cloth and nets are always worn over what lies under them; low: trousers and skirts end below, the bust hangs over their waistband
        const S = (L.even ??= (() => { L.net ??= mesh1(ch, m, o.p, g.index.array); const sewn = (L.sewn = new Uint8Array(n)); for (const [v, u] of L.net.back) sewn[v] = sewn[u] = 1; const s = cordsKept(g.index.array, o.p, o.n, evenPlaces(g.index.array, o.p, (v) => g.attributes.aFx.array[v * 2] === 1, null, sewn)); for (const v of L.net.thin) { s.cord[v] = 1; for (let e = 0; e < 3; e++) s[v * 3 + e] = o.p[v * 3 + e]; } return s; })()), lift = (L.lift ??= (() => { const l = new Float32Array(n); if (m === ch.veil) return l.fill(0.014); for (const p of ch.parts ?? []) if (p.userData.fit?.cut?.[0] === 4 && p.userData.at) l.fill(0.032, p.userData.at[1], p.userData.at[1] + p.attributes.position.count); return l; })()), _sunk = (L.sunk ??= beneath(L, o, g.attributes.aFx.array)), hem = (L.hem ??= (() => { const h = new Uint8Array(n); for (const [v, u] of L.net.back) if (o.n[u * 3] * o.p[u * 3] + o.n[u * 3 + 2] * (o.p[u * 3 + 2] + 0.02) < 0) h[u] = h[v] = 1; return h; })()), low = (L.low ??= (() => { const l = new Uint8Array(n); for (const p of ch.parts ?? []) { const a = p.userData.at; if (!a || meshes[a[0]] !== m || p.userData.tag?.phase !== 'outfit') continue; const c = p.attributes.position.count; let t = -9; for (let v = a[1]; v < a[1] + c; v++) t = Math.max(t, o.p[v * 3 + 1]); if (t < 1.52) l.fill(1, a[1], a[1] + c); } return l; })()), dm = (L.dm ??= (() => { const N = nearby(o.p, o.n, g.attributes.aFx.array, -2), d = new Float32Array(n).fill(NaN); N.v.forEach((v, i) => { let s = 0, t = 0; for (let k = N.at[i]; k < N.at[i + 1]; k++) { const u = N.l[k] * 3, z = form.depth(o.p[u], o.p[u + 1], o.p[u + 2]); s += z * N.w[k]; t += N.w[k]; } d[v] = s / t; }); return d; })()), si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, kd = g.attributes.aFx.array; for (let v = 0; v < n; v++) { if (!L.W[v * M] || low[v]) continue; let a = 0; for (let e = 0; e < 4; e++) if (ARM.has(si[v * 4 + e])) a += sw[v * 4 + e]; if (a > 0.95) continue; const w = form(o.p[v * 3], o.p[v * 3 + 1], o.p[v * 3 + 2], move.b, move.own, kd[v * 2] !== 1, _o, move.drop, S[v * 3], S[v * 3 + 1], S[v * 3 + 2], dm[v], lift[v] - 0.004 * L.hem[v] - 0.006 * L.sunk[v], L.sewn[v] && !S.cord[v] && !L.hem[v] ? 0.15 : 1, rounded, v * 3, ch.fittedTop && !S.cord[v]); level[v] = _o[3]; least[v] = _o[5]; firm[v] = _o[4] * (1 - a); if (!_o[0] && !_o[1] && !_o[2]) continue; for (let e = 0; e < 3; e++) A[v * 3 + e] += _o[e] * (1 - a); keep[v] = 1 - w * (1 - a); } }
      if (form) { const kd = g.attributes.aFx.array, S = evenBody(def.id), s = [0, 0, 0]; for (let v = 0; v < n; v++) if (kd[v * 2] === 1 && L.T[v] && keep[v] < 1) { for (let e = 0; e < 3; e++) { let a = 0, b = 0; for (let k = v * M; k < v * M + M; k++) { const i = L.I[k] * 3 + e; a += base[i] * L.W[k]; b += (S[i] - skin[i]) * L.W[k]; } A[v * 3 + e] = o.p[v * 3 + e] + a; s[e] = o.p[v * 3 + e] + b; } form(o.p[v * 3], o.p[v * 3 + 1], o.p[v * 3 + 2], move.b, move.own, false, _o, move.drop, s[0], s[1], s[2], NaN, 0, 1, rounded, v * 3); level[v] = _o[3]; firm[v] = _o[4]; for (let e = 0; e < 3; e++) A[v * 3 + e] += _o[e]; } }   // skin goes where the whole body has it: along a cut under a top it would be drawn away from the cloth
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
      if (form && L.net.v.length) { settle(L.net, level, 1, (v) => L.sewn[v] && !L.even.cord[v] && !L.low[v] && firm[v] > 0 ? 0.7 : 0, 40); for (let v = 0; v < n; v++) level[v] = Math.max(level[v], least[v]); }   // no ripple: the distance to the skin changes slowly along the cloth
      const land = (which) => { const q = [0, 0, 0], kd = g.attributes.aFx.array; for (let v = 0; v < n; v++) if (firm[v] > 0 && which(v)) { const k = v * 3; for (let e = 0; e < 3; e++) q[e] = A[k + e] - plain[k + e] + o.p[k + e]; form.land(q, move.b, move.own, move.drop, level[v], firm[v], kd[v * 2] !== 1, ch.fittedTop); for (let e = 0; e < 3; e++) A[k + e] = q[e] + plain[k + e] - o.p[k + e]; } };
      if (form && L.net.v.length) {   // creases and corners go, the size stays: in and out again by turns
        const { net } = L, f = (v) => net.rim[v] || !L.sewn[v] || L.even.cord[v] || L.low[v] || !(keep[v] < 1) ? 0 : ss(0, 0.06, 1 - keep[v]); settle(net, A, 3, (v) => 0.7 * f(v), 50, true); for (let r = 0; r < 24; r++) { settle(net, A, 3, (v) => 0.6 * f(v), 1); settle(net, A, 3, (v) => -0.62 * f(v), 1); }
        { const l = (L.rims ??= net.v.filter((v) => net.rim[v] && L.sewn[v] && !L.even.cord[v] && !L.low[v] && net.edge.get(v)?.length === 2).map((v) => [v, ...net.edge.get(v)])), on = l.filter(([v]) => level[v]), to = new Float32Array(on.length * 3);   // edges run evenly over the new form
          for (let r = 0; r < 24; r++) { const t = r % 2 ? -0.62 : 0.6; on.forEach(([v, a, b], i) => { for (let e = 0; e < 3; e++) to[i * 3 + e] = (A[a * 3 + e] + A[b * 3 + e]) / 2; }); on.forEach(([v], i) => { for (let e = 0; e < 3; e++) A[v * 3 + e] += (to[i * 3 + e] - A[v * 3 + e]) * t; }); } for (const [v, u] of net.twin) if (level[v] && net.rim[v]) for (let e = 0; e < 3; e++) A[v * 3 + e] = A[u * 3 + e]; }
        land((v) => L.sewn[v] && L.net.outer[v] && !L.even.cord[v] && !L.low[v]);
        const c = normals(g, A), q = [0, 0, 0]; for (const [v, u] of net.back) { const f = L.even.cord[u] || L.low[u] ? 0 : ss(0, 0.08, 1 - keep[u]); if (f && firm[u] > 0.5) { for (let e = 0; e < 3; e++) q[e] = A[u * 3 + e] - plain[u * 3 + e] + o.p[u * 3 + e]; const w = form.up(q, move.b, move.own, move.drop, ch.fittedTop); for (let e = 0; e < 3; e++) c[u * 3 + e] = w[e]; } if (f) for (let e = 0; e < 3; e++) A[v * 3 + e] += (A[u * 3 + e] - (net.rim[u] ? 0 : 0.0025) * c[u * 3 + e] - A[v * 3 + e]) * f; }
      }
      if (form) { const kd = g.attributes.aFx.array, q = [0, 0, 0]; for (let v = 0; v < n; v++) if (kd[v * 2] !== 1 && !L.low[v] && (keep[v] < 1 || firm[v] > 0 || level[v])) {   // in the fold under the bust a top never lies deeper than it did: what is worn under it stays under it
        const k = v * 3, was = form.chest(o.p[k], o.p[k + 1], o.p[k + 2]); if (was < 0) continue; for (let e = 0; e < 3; e++) q[e] = A[k + e] - plain[k + e] + o.p[k + e]; const need = Math.min(was, 0.018) + 0.003 * ss(0, 0.3, Math.max(firm[v], 1 - keep[v])) - form.chest(...q); if (need <= 0) continue; const e = 0.001, c = form.chest(...q), dx = form.chest(q[0] + e, q[1], q[2]) - c, dz = form.chest(q[0], q[1], q[2] + e) - c, l = Math.hypot(dx, dz) || 1; A[k] += dx / l * Math.min(need, 0.04); A[k + 2] += dz / l * Math.min(need, 0.04); } }
      if (form && def.real) hugHem(ch, m, L, o, A, skin, move, F0, F1, g.attributes.aFx.array);
      if (rounded && m === ch.mesh) { roundSkin(g,o.p,A,keep,ss(.2,.68,move.b-move.own)); land((v) => g.attributes.aFx.array[v * 2] === 1 && L.T[v]); }
      const c = normals(g, A);
      if (form) {   // over the chest the cloth is lit by its new round alone, shared with its neighbours: panels that meet edge to edge show no straight line there
        const N = (L.near ??= sheets(L, nearby(o.p, o.n, g.attributes.aFx.array, -2), o.n)), D = new Float32Array(N.v.length * 3);
        N.v.forEach((v, i) => { let x = 0, y = 0, z = 0, t = 0; for (let k = N.at[i]; k < N.at[i + 1]; k++) { const u = N.l[k] * 3, q = N.w[k]; x += c[u] * q; y += c[u + 1] * q; z += c[u + 2] * q; } t = Math.hypot(x, y, z) || 1; D[i * 3] = x / t; D[i * 3 + 1] = y / t; D[i * 3 + 2] = z / t; });
        N.v.forEach((v, i) => { const f = ss(0, 0.25, 1 - keep[v]); for (let e = 0; e < 3; e++) { const q = v * 3 + e; c[q] += (D[i * 3 + e] + o.c[q] - o.n[q] - c[q]) * f; } });
      }
      for (let v = 0; v < A.length; v += 3) { const x = o.n[v] + c[v] - o.c[v], y = o.n[v + 1] + c[v + 1] - o.c[v + 1], z = o.n[v + 2] + c[v + 2] - o.c[v + 2], l = Math.hypot(x, y, z) || 1; B[v] = x / l; B[v + 1] = y / l; B[v + 2] = z / l; }
      if (form) { const zone = (v) => !L.even.cord[v] && g.attributes.aFx.array[v * 2] !== 1 && !L.low[v] && keep[v] < 0.2 && Math.abs(o.p[v * 3 + 1] - 1.61) < 0.075 && Math.abs(Math.abs(o.p[v * 3]) - 0.11) < 0.055 && o.p[v * 3 + 2] > 0.12; for (let k = 0; k < 2; k++) agree(L, ch, m, o, g.attributes.aFx.array, B, zone); untangle(L, g.index.array, o.p, A, B, (v) => zone(v) && !L.mixed[v]); }
      if (rounded) { const kd = g.attributes.aFx.array, q = [0, 0, 0]; for (let v = 0; v < n; v++) if (firm[v] > 0 && kd[v * 2] !== 1 && L.sewn[v] && !L.even.cord[v] && !L.low[v]) {   // where cloth spans the middle its points crowd together: it is lit by the form itself there
        const k = v * 3, f = firm[v] * (1 - ss(0.02, 0.06, Math.abs(A[k]))) * ss(0, 0.3, 1 - keep[v]); if (f <= 0) continue; for (let e = 0; e < 3; e++) q[e] = A[k + e] - plain[k + e] + o.p[k + e]; const u = form.up(q, move.b, move.own, move.drop, ch.fittedTop), s = u[0] * B[k] + u[1] * B[k + 1] + u[2] * B[k + 2] < 0 ? -1 : 1; let l = 0; for (let e = 0; e < 3; e++) { B[k + e] += (s * u[e] - B[k + e]) * f; l += B[k + e] ** 2; } l = Math.sqrt(l) || 1; for (let e = 0; e < 3; e++) B[k + e] /= l; } }
      if (rounded) for (let k = 0; k < B.length; k += 3) {
        if (!rounded[k] && !rounded[k+1] && !rounded[k+2]) continue;
        const rest = 1 - Math.min(1, Math.hypot(rounded[k], rounded[k+1], rounded[k+2]));
        const x = rest*B[k]+rounded[k], y = rest*B[k+1]+rounded[k+1], z = rest*B[k+2]+rounded[k+2];
        const length = Math.hypot(x, y, z) || 1;
        B[k] = x/length; B[k+1] = y/length; B[k+2] = z/length;
      }
      if (form) { bustAt = new Float32Array(n); for (let v = 0; v < n; v++) if (keep[v] < 1 || firm[v] > 0) { const k = v * 3; bustAt[v] = Math.max(0, form.chest(A[k] - plain[k] + o.p[k], A[k + 1] - plain[k + 1] + o.p[k + 1], A[k + 2] - plain[k + 2] + o.p[k + 2]) - 0.02); } }
      if (L.seams) for (const l of L.seams) {   // and are lit as one surface: no straight line where two panels meet
        const f = l[0] * 3, m = l.filter((v) => o.n[v * 3] * o.n[f] + o.n[v * 3 + 1] * o.n[f + 1] + o.n[v * 3 + 2] * o.n[f + 2] > 0.8); if (m.length < 2) continue; let x = 0, y = 0, z = 0; for (const v of m) { x += B[v * 3]; y += B[v * 3 + 1]; z += B[v * 3 + 2]; }
        const q = Math.hypot(x, y, z) || 1; for (const v of m) { B[v * 3] = x / q; B[v * 3 + 1] = y / q; B[v * 3 + 2] = z / q; }
      }
    }
    if (m.geometry.attributes.aBust || busts.has(def.id)) { const at = (m.geometry.attributes.aBust ??= new THREE.BufferAttribute(new Float32Array(A.length / 3), 1)); at.array.fill(0); if (bustAt) at.array.set(bustAt); at.needsUpdate = true; }   // how far each point stands off the ribs: a pregnant belly grows under the bust, which rests on it (story/people.js)
    if (soft) calm(ch, m, j, o, A, B, balls);
    if (soft) { const at = (g.attributes.aBust ??= new THREE.BufferAttribute(new Float32Array(A.length / 3), 1)); for (let v = 0; v < at.array.length; v++) { const y = A[v * 3 + 1], z = A[v * 3 + 2]; at.array[v] = y > 1.32 && y < 1.9 && z > 0 ? Math.max(0, chest(A[v * 3], y, z) - 0.02 - 0.035 * (1 - ss(1.42, 1.5, y))) * ss(1.34, 1.4, y) : 0; } spread(g, o.p, at.array); at.needsUpdate = true; }
    pos.needsUpdate = nor.needsUpdate = true;
  });
  // the arms hang clear of wider hips, and the bow string passes in front of a fuller chest
  let hip = 0, front = 0, was = 0; const { P, J } = bodyOf(def.id);
  if (move) for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.3) { const y = P[i * 3 + 1]; if (y > J.handL[1] - 0.14 && y < J.hips[1] + 0.06) hip = Math.max(hip, Math.abs(P[i * 3] + move[i * 3])); if (y > J.chest[1] && y < J.neck[1]) { front = Math.max(front, P[i * 3 + 2] + move[i * 3 + 2]); was = Math.max(was, P[i * 3 + 2]); } }
  let hip0 = 0; if (move) for (let i = 0; i < N; i++) if (KIND[i] === 1 && armW[i] < 0.3) { const y = P[i * 3 + 1]; if (y > J.handL[1] - 0.14 && y < J.hips[1] + 0.06) hip0 = Math.max(hip0, Math.abs(P[i * 3])); }
  ch.B.armOut = ch._own.armOut + Math.max(0, hip - hip0) / 0.6; ch.B.front = ch._own.front + (front - was);
}
