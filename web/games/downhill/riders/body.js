// Rider bodies: a natural, sporty body plus a small shape step per slider, mixed live.
import { bodyOf, registerBody, scalp } from '../../archer/characters/realbody.js';

const meta = await (await fetch(new URL('./riders.json', import.meta.url))).json();
const buf = await (await fetch(new URL('./riders.bin', import.meta.url))).arrayBuffer();
const N = meta.verts, Q = (id) => new Int16Array(buf, meta.chars[id].off, N * 3), K = 2.6 / 32000;
const steps = (list) => list.slice(1).map((id, k) => { const a = Q(list[k]), b = Q(id), d = new Float32Array(N * 3); for (let i = 0; i < d.length; i++) d[i] = (b[i] - a[i]) * K; return d; });
const base = (id) => Float32Array.from(Q(id), (v) => v * K);

export const SLIDERS = {
  f: [['bust', 'Bust'], ['waist', 'Waist'], ['hips', 'Hips'], ['glutes', 'Glutes'], ['thighs', 'Thighs']],
  m: [['muscle', 'Chest'], ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['waist', 'Waist'], ['legs', 'Legs']],
};
/** Sliders at 1 = Vela / Brock from Bowbrawl. */
export const SLIDER_MAX = 1.4;
/** Rivals only go this far along each step; half of it is the body used where no shape is given. */
export const REACH = { f: { bust: 0.6, waist: 0.7, hips: 0.6, glutes: 0.25, thighs: 0.55 }, m: { muscle: 0.4, shoulders: 0.4, arms: 0.4, waist: 0.4, legs: 0.4 } }, STEP = { f: ['bust', 'waist', 'hips', 'glutes', 'thighs'], m: ['muscle', 'shoulders', 'arms', 'waist', 'legs'] };
const SET = {
  f: { P: base('f0'), D: steps(['f0', 'f1', 'f2', 'f3', 'f4', 'f5']), flat: steps(['f5', 'f6'])[0], J: meta.chars.f5.J, JF: meta.chars.f6.J, heel: 30, own: 'vela' },
  m: { P: base('m0'), D: steps(['m0', 'm1', 'm2', 'm3', 'm4', 'm5']), J: meta.chars.m5.J, J1: meta.chars.m1.J, heel: 0, own: 'brock' },
};
export const FACES = { f: ['vela', 'nyx', 'sahra'], m: ['brock', 'kaito', 'bjorn'] };

/** The natural body, same vertices: clothes are cut along ITS lines, so hems stay clean on any figure. */
const refs = {};
export function reference(flat) {
  const id = flat ? 'ref:flat' : 'ref:heel'; if (refs[id]) return refs[id];
  const S = SET.f, P = S.P.slice(); if (flat) for (let i = 0; i < P.length; i++) P[i] += S.flat[i];
  return (refs[id] = registerBody(id, P, flat ? S.JF : S.J, 0, 1));
}
/** The body men's clothes are cut on: a middling one for the riding gear, the outfit's own character for a Bowbrawl set. */
const cuts = {};
export function cutBody(g, char) {
  const id = `rider:cut-${g}-${char ?? 'own'}`; if (cuts[id]) return id; cuts[id] = 1;
  if (!char) makeBody(id, g, {}, 0); else { const R = bodyOf(char), P = R.P.slice(); if (g === 'f') smoothChest(P); const r = registerBody(id, P, R.J, R.heel); if (g === 'f') evenCloth(r); } return id;
}
/** The middle of each side of the chest: the pole of the mesh there (its finest spot), the same vertex on every body. */
const { NO, NL } = scalp;
let tips = null;
export function tipsOf() {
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

/** The cloth allowance is measured against an evened body, which bunches up where the mesh is fine: spread it calmly over the whole cup. */
let wide = null;
function evenCloth(R) {
  wide ??= tipsOf().map((t) => { const ring = new Map([[t, 0]]); let fr = [t]; for (let r = 1; r <= 13; r++) { const nx = []; for (const i of fr) for (let e = NO[i]; e < NO[i + 1]; e++) if (!ring.has(NL[e])) { ring.set(NL[e], r); nx.push(NL[e]); } fr = nx; } return [...ring]; });
  const D = R.D; for (const ring of wide) {
    const rim = ring.filter(([, r]) => r === 9), m = rim.reduce((s, [i]) => s + D[i], 0) / rim.length, list = ring.filter(([, r]) => r < 13); for (const [i, r] of list) if (r < 9) D[i] = m;
    for (let it = 0; it < 120; it++) { const n = list.map(([i]) => { let s = 0; for (let e = NO[i]; e < NO[i + 1]; e++) s += D[NL[e]]; return s / (NO[i + 1] - NO[i]); }); list.forEach(([i, r], k) => { D[i] += (n[k] - D[i]) * 0.5 * Math.min(1, (13 - r) / 3); }); }
  } return R;
}
/** 1 over the middle of each cup, fading to 0 further out, per skin vertex */
let cup = null; export const cupOf = () => { if (!cup) { cup = new Float32Array(N); for (const ring of wide) for (const [i, r] of ring) { const t = Math.min(1, Math.max(0, (9 - r) / 4)); cup[i] = t * t * (3 - 2 * t); } } return cup; };
/** Women's tops hang like real riding shirts. The torso is never bare here, so the shape for that is given to the body under the cloth:
    the cloth spans the chest in one calm curve and falls from there to the hem; the waist stays. */
function sporty(P, J) {
  const y0 = J.hips[1] - 0.06, y1 = J.upperArmL[1] + 0.02, n = 48, h = (y1 - y0) / n, at = (l, y) => { const t = Math.min(n - 0.001, Math.max(0, (y - y0) / h)), k = Math.floor(t); return l[k] + (l[k + 1] - l[k]) * (t - k); };
  const own = []; for (let i = 0; i < N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.3 && P[i * 3 + 1] > y0 - 0.03 && P[i * 3 + 1] < y1 + 0.03) own.push(i);
  const F = [], W = []; for (let k = 0; k <= n; k++) { const y = y0 + k * h; let f = 0.02, w = 0.05; for (const i of own) if (Math.abs(P[i * 3 + 1] - y) < 0.016) { if (Math.abs(P[i * 3]) < 0.13) f = Math.max(f, P[i * 3 + 2]); if (scalp.armW[i] < 0.05) w = Math.max(w, Math.abs(P[i * 3])); } F.push(f); W.push(w); }
  const lo = Math.round(n * 0.25); let pk = lo; for (let k = lo; k <= n * 0.9; k++) if (F[k] > F[pk]) pk = k; const up = Math.min(n, pk + Math.round(0.17 / h)), wa = W.indexOf(Math.min(...W.slice(4, pk))), rib = pk, hip = 2;
  const L = F.map((f, k) => (k > up ? f : F[wa] + (F[up] - F[wa]) * Math.max(0, (k - wa) / (up - wa)))), G = F.map((f, k) => (k > wa ? Math.min(f, L[k]) + Math.max(0, f - L[k]) * 0.9 : f)), top = G[pk], end = Math.max(F[hip], F[wa]) + 0.004;
  const H = G.map((g, k) => (k < pk ? Math.max(g, end + (top - end) * Math.max(0, (k - hip) / (pk - hip)) * 0.55) : g)), V = W.map((w, k) => (k < rib && k > hip ? w + 0.12 * Math.max(0, W[hip] + (W[rib] - W[hip]) * (k - hip) / (rib - hip) - w) : w));
  for (const i of own) {
    const q = i * 3, y = P[q + 1], e = Math.min(1, Math.max(0, (y - y0) / 0.05)) * Math.min(1, Math.max(0, (y1 - y) / 0.05)) * (1 - scalp.armW[i] / 0.3); if (e <= 0) continue;
    const w = at(W, y), x = P[q], z = P[q + 2], c = Math.sqrt(Math.max(0, 1 - (x / (w * 1.02)) ** 2)), l = at(L, y) * c; P[q] += x * (at(V, y) / w - 1) * e;
    if (z > 0) { const a = z > l ? l + (z - l) * 0.9 : z, b = at(H, y) * c, d = a - b, s = 0.012, m = (a + b + Math.sqrt(d * d + s * s)) / 2 - s * 0.35; P[q + 2] += (m - z) * e * Math.min(1, z / 0.03); }
  }
  const soft = own.map((i) => [i, 0.6 * Math.min(1, Math.max(0, (P[i * 3 + 1] - y0) / 0.08)) * Math.min(1, Math.max(0, (y1 - 0.04 - P[i * 3 + 1]) / 0.06)) * (1 - scalp.armW[i] / 0.3) * Math.min(1, Math.max(0, P[i * 3 + 2] / 0.04))]).filter((v) => v[1] > 0);
  for (let it = 0; it < 90; it++) { const nx = soft.map(([i, w]) => { let s = 0; for (let e = NO[i]; e < NO[i + 1]; e++) s += P[NL[e] * 3 + 2]; return (s / (NO[i + 1] - NO[i]) - P[i * 3 + 2]) * w; }); soft.forEach(([i], k) => { P[i * 3 + 2] += nx[k]; }); }   // one calm surface, like cloth
}

/** Riding shorts span the seat in one piece: it gets one even, flatter curve from the waist down to where the legs part. */
function seat(P, J) {
  const top = J.hips[1] + 0.1, low = J.thighL[1] - 0.16, own = []; for (let i = 0; i < N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.05 && P[i * 3 + 1] > low - 0.03 && P[i * 3 + 1] < top + 0.03) own.push(i);
  let fork = 9; for (const i of own) if (Math.abs(P[i * 3]) < 0.006 && P[i * 3 + 1] < fork) fork = P[i * 3 + 1];
  const n = 40, h = (top - low) / n, B = [], at = (y) => { const t = Math.min(n - 0.001, Math.max(0, (y - low) / h)), k = Math.floor(t); return B[k] + (B[k + 1] - B[k]) * (t - k); };
  for (let k = 0; k <= n; k++) { let b = 0.02; for (const i of own) if (Math.abs(P[i * 3 + 1] - low - k * h) < 0.014) b = Math.max(b, -P[i * 3 + 2]); B.push(b); }
  const a = B[0], z = B[n]; for (let k = 0; k <= n; k++) { const l = a + (z - a) * (k / n); B[k] = Math.min(B[k], l + (B[k] - l) * 0.75); }
  const s = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, e = (y) => s((y - low) / 0.05) * s((top - y) / 0.06);
  for (const i of own) {
    const q = i * 3, x = Math.abs(P[q]), y = P[q + 1], b = at(y); if (P[q + 2] > -0.01) continue;
    const fill = s((y - fork + 0.005) / 0.035) * s((0.1 - x) / 0.03), d = Math.max(Math.min(-P[q + 2], b), fill * b * (1 - 1.2 * (x / 0.2) ** 2)); P[q + 2] += (-d - P[q + 2]) * e(y);
  }
  const soft = own.map((i) => [i, 0.6 * e(P[i * 3 + 1]) * s((-P[i * 3 + 2] - 0.02) / 0.04) * s((P[i * 3 + 1] - fork) / 0.03) * s((0.09 - Math.abs(P[i * 3])) / 0.05)]).filter((v) => v[1] > 0);
  for (let it = 0; it < 40; it++) { const nx = soft.map(([i, w]) => { let t = 0; for (let j = NO[i]; j < NO[i + 1]; j++) t += P[NL[j] * 3 + 2]; return (t / (NO[i + 1] - NO[i]) - P[i * 3 + 2]) * w; }); soft.forEach(([i], k) => { P[i * 3 + 2] += nx[k]; }); }
}

/** The heads come from a sculpt with wide open eyes and very full lips. At rest a lid covers the top of the iris:
    the lids turn around the eyeball, the eyes get a little smaller and the lips a little flatter. */
function faceAtRest(P, J, fem) {
  const K = scalp.KIND, s = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, up = (fem ? 9 : 3) * Math.PI / 180, low = (fem ? 5 : 1) * Math.PI / 180, small = fem ? 0.07 : 0;
  for (const e of ['eyeL', 'eyeR']) {
    const c = J[e]; let r = 0; for (let i = 0; i < N; i++) if (K[i] === 2 && P[i * 3] * c[0] > 0) r = Math.max(r, Math.hypot(P[i * 3] - c[0], P[i * 3 + 1] - c[1], P[i * 3 + 2] - c[2]));
    for (let i = 0; i < N; i++) {
      const q = i * 3, x = P[q] - c[0], y = P[q + 1] - c[1], z = P[q + 2] - c[2], d = Math.hypot(x, y, z); if (d > r * 3.2 || P[q] * c[0] < 0) continue;
      if (K[i] !== 2 && z > 0) {
        const a = Math.atan2(y, z), g = a * 180 / Math.PI, near = s((r * 2.1 - d) / (r * 0.95)) * s((r * 1.12 - Math.abs(x)) / (r * 0.4)), t = a > 0 ? -up * s(g / 14) * (1 - s((g - 34) / 36)) : low * s(-g / 14) * (1 - s((-g - 32) / 34)), m = t * near;
        P[q + 1] = c[1] + y * Math.cos(m) + z * Math.sin(m); P[q + 2] = c[2] + z * Math.cos(m) - y * Math.sin(m);
      }
      if (small) { const w = 1 - small * (1 - s((d - r * 1.3) / (r * 1.7))); for (let k = 0; k < 3; k++) P[q + k] = c[k] + (P[q + k] - c[k]) * w; }
    }
  }
  if (!fem) return; const L = scalp.LIP; let mx = 0, my = 0, mz = 0; for (let i = 0; i < N; i++) if (L[i] > 120 && P[i * 3] > mx) { mx = P[i * 3]; my = P[i * 3 + 1]; mz = P[i * 3 + 2]; }
  for (let i = 0; i < N; i++) { const q = i * 3, x = P[q] / (mx * 1.25), y = P[q + 1] - my; if (K[i] !== 1 || P[q + 2] < mz - 0.02 || Math.abs(x) > 1.6 || Math.abs(y) > 0.05) continue; const w = Math.exp(-(x * x)) * (1 - s((Math.abs(y) - 0.012) / 0.03)); P[q + 1] -= y * 0.2 * w; P[q + 2] -= 0.0022 * w * s(L[i] / 200); }
}

/** Build the body for a look and register it under `id`. flat: feet flat on the ground (sports shoes) instead of on tiptoe. */
export function makeBody(id, g, shape, face, flat) {
  const S = SET[g], P = S.P.slice(), J = {};
  const reach = (k) => REACH[g][k] === undefined ? 0 : Math.min(SLIDER_MAX, Math.max(0, shape[k] ?? 0.5 * REACH[g][k])); STEP[g].forEach((k, n) => { const w = reach(k), D = S.D[n]; if (w) for (let i = 0; i < P.length; i++) P[i] += D[i] * w; });
  const low = flat && S.flat; if (low) for (let i = 0; i < P.length; i++) P[i] += S.flat[i];
  // joints only move with the shoulder slider (men) and the flat feet (women)
  const sh = reach('shoulders'); for (const k in S.J) J[k] = low ? S.JF[k].slice() : S.J1 ? S.J[k].map((v, c) => S.J1[k][c] + (v - S.J1[k][c]) * sh) : S.J[k].slice();
  const other = FACES[g][face] ?? S.own;
  if (other !== S.own) {   // another face: the difference between two heads, fading out down the neck
    const a = bodyOf(S.own), b = bodyOf(other), A = a.J.head, B = b.J.head;
    for (let i = 0; i < N; i++) { const w = scalp.headW[i]; if (w > 0.01) for (let c = 0; c < 3; c++) P[i * 3 + c] += w * ((b.P[i * 3 + c] - B[c]) - (a.P[i * 3 + c] - A[c])); }
    for (const e of ['eyeL', 'eyeR']) J[e] = J[e].map((v, c) => v + (b.J[e][c] - B[c]) - (a.J[e][c] - A[c]));
  }
  if (g === 'f') {
    smoothChest(P); const own = P.slice(), t = Math.min(1, Math.max(0, (reach('bust') - 0.6) / 0.3)); if (t < 1) sporty(P, J);
    if (t) for (let i = 0; i < P.length; i++) P[i] += (own[i] - P[i]) * t;   // that drape is made for chests up to 0.6; fuller ones keep their own shape
    smoothChest(P); seat(P, J);
  }
  faceAtRest(P, J, g === 'f'); const r = registerBody(id, P, J, low ? 0 : S.heel, g === 'f' ? 70 : 24); return g === 'f' ? evenCloth(r) : r;
}
