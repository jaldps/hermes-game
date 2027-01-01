// Rider bodies: a natural, sporty body, the figure steps baked for it and the sculpting that takes the sliders far past them, for women and men alike.
import { bodyOf, registerBody, scalp } from './base/realbody.js';
import { amounts, shapeOf } from './shape.js';
import { figure, features } from './sculpt.js';

const meta = await (await fetch(new URL('./riders.json', import.meta.url))).json();
const buf = await (await fetch(new URL('./riders.bin', import.meta.url))).arrayBuffer();
const N = meta.verts, BASE = {}, base = (g) => (BASE[g] ??= Float32Array.from(new Int16Array(buf, meta[g].at, N * 3), (v) => v * meta.k));
/** P += k times one step (a figure step or a face); only the points that move are stored */
function add(P, e, k, part) { if (!k || !e?.n) return; const I = new Uint16Array(buf, e.i, e.n), D = new Int16Array(buf, e.d, e.n * 3), u = meta.u * k; for (let q = 0; q < e.n; q++) { const w = part ? part(I[q]) * u : u; if (w) for (let c = 0; c < 3; c++) P[I[q] * 3 + c] += D[q * 3 + c] * w; } }

export { SLIDERS, PAGES, PRESETS, shapeOf } from './shape.js';
/** The faces, in menu order. Women: the ones of Brawl Girls: Modeling. Men: MakeHuman's own. Names and colours are in base/people.js. */
export const FACES = { f: ['natural', 'noelle', 'anna', 'alina', 'walking', 'kira', 'amara'], m: ['plain', 'h1', 'h2', 'h3', 'h4', 'h5'] };

/** The natural body, same vertices: clothes are cut along ITS lines, so hems stay clean on any figure. */
let ref = null;
export function reference() { return (ref ??= registerBody('ref:f', base('f').slice(), meta.f.J, 0, 70)); }
/** The body men's clothes are cut on: an average one, then carried over to the rider (transfer.js). */
export function cutBody() { const id = 'rider:cut-m'; if (!bodyOf(id)) makeBody(id, 'm', {}, 0); return id; }
/** The middle of each side of the chest: the pole of the mesh there (its finest spot), the same vertex on every body. */
const { NO, NL } = scalp;
let tips = null;
export function tipsOf() {
  if (tips) return tips; const { P, J } = reference();
  return (tips = [1, -1].map((s) => { let m = 9, b = 0; for (let i = 0; i < N; i++) { const q = i * 3; if (scalp.KIND[i] !== 1 || scalp.armW[i] > 0.2 || P[q] * s < 0.04 || P[q + 2] < 0.1 || P[q + 1] < J.chest[1] - 0.12 || P[q + 1] > J.upperArmL[1]) continue; let l = 0; for (let e = NO[i]; e < NO[i + 1]; e++) { const j = NL[e] * 3; l += Math.hypot(P[j] - P[q], P[j + 1] - P[q + 1], P[j + 2] - P[q + 2]); } l /= NO[i + 1] - NO[i]; if (l < m) { m = l; b = i; } } return b; }));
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
const S01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Cloth never shows the small relief of the chest: inside a hand's width around its middle the surface becomes one smooth curve through its surroundings. */
function calm(P, r0 = 0.03, r1 = 0.058) {
  for (const t of tipsOf()) {
    const c = [P[t * 3], P[t * 3 + 1], P[t * 3 + 2]], A = Array.from({ length: 4 }, () => new Float64Array(5)), on = []; for (let i = 0; i < N; i++) { if (scalp.KIND[i] !== 1 || scalp.armW[i] > 0.3) continue; const x = P[i * 3] - c[0], y = P[i * 3 + 1] - c[1], z = P[i * 3 + 2] - c[2], r = Math.hypot(x, y); if (r > r1 || Math.abs(z) > 0.07) continue; on.push([i, r]); if (r < r0 * 0.9) continue; const b = [1, x, y, r * r]; for (let u = 0; u < 4; u++) { for (let v = 0; v < 4; v++) A[u][v] += b[u] * b[v]; A[u][4] += b[u] * z; } }
    for (let u = 0; u < 4; u++) { let m = u; for (let v = u + 1; v < 4; v++) if (Math.abs(A[v][u]) > Math.abs(A[m][u])) m = v; [A[u], A[m]] = [A[m], A[u]]; if (Math.abs(A[u][u]) < 1e-12) return; for (let v = 0; v < 4; v++) if (v !== u) { const f = A[v][u] / A[u][u]; for (let w = u; w < 5; w++) A[v][w] -= f * A[u][w]; } }
    const k = A.map((r, u) => r[4] / r[u]); for (const [i, r] of on) { const x = P[i * 3] - c[0], y = P[i * 3 + 1] - c[1], to = c[2] + k[0] + k[1] * x + k[2] * y + k[3] * r * r; P[i * 3 + 2] += (to - P[i * 3 + 2]) * S01(r1, r0, r); }
  }
}
/** A top is one piece of cloth: across the chest it runs from the fullest point of one side straight to the other, as a stitched top does, instead of following each side. */
function bridge(P, J, k = 1) {
  const t = tipsOf(), my = (P[t[0] * 3 + 1] + P[t[1] * 3 + 1]) / 2, ax = Math.abs(P[t[0] * 3]), y0 = my - 0.16, y1 = my + 0.1, n = 26, h = (y1 - y0) / n, F = new Float32Array(n + 1).fill(-9), own = [];
  for (let i = 0; i < N; i++) { const q = i * 3, y = P[q + 1]; if (scalp.KIND[i] !== 1 || scalp.armW[i] > 0.3 || P[q + 2] < 0 || y < y0 - 0.02 || y > y1 + 0.02) continue; own.push(i); for (let e = 0; e <= n; e++) if (Math.abs(y - y0 - e * h) < 0.012 && Math.abs(P[q]) < ax + 0.03) F[e] = Math.max(F[e], P[q + 2]); }
  let pk = 0; for (let e = 0; e <= n; e++) if (F[e] > F[pk]) pk = e; const foot = F[Math.round(0.03 / h)]; for (let e = 0; e < pk; e++) F[e] = Math.max(F[e], F[pk] + (foot + 0.3 * (F[pk] - foot) - F[pk]) * Math.min(1, (pk - e) * h / 0.115) ** 1.3);   // below it falls towards the hem
  const at = (y) => { const v = Math.min(n - 0.001, Math.max(0, (y - y0) / h)), e = Math.floor(v); return F[e] + (F[e + 1] - F[e]) * (v - e); };
  for (const i of own) { const q = i * 3, x = Math.abs(P[q]), y = P[q + 1], e = S01(y0, y0 + 0.06, y) * S01(my + 0.095, my + 0.04, y), to = at(y) * (1 - 0.03 * (1 - (x / ax) ** 2)) - 0.002; if (x < ax * 1.25 && to > P[q + 2]) P[q + 2] += (to - P[q + 2]) * k * e * S01(ax * 1.25, ax * 0.95, x); }
  const soft = own.map((i) => [i, 0.55 * S01(y0, y0 + 0.05, P[i * 3 + 1]) * S01(my + 0.1, my + 0.05, P[i * 3 + 1]) * S01(0.2, 0.1, Math.abs(P[i * 3])) * S01(0, 0.05, P[i * 3 + 2])]).filter((v) => v[1] > 0);
  for (let it = 0; it < 26; it++) { const nx = soft.map(([i, w]) => { let s = 0; for (let e = NO[i]; e < NO[i + 1]; e++) s += P[NL[e] * 3 + 2]; return (s / (NO[i + 1] - NO[i]) - P[i * 3 + 2]) * w; }); soft.forEach(([i], j) => { P[i * 3 + 2] += nx[j]; }); }
}
/** Men's shirts: the front of the torso under the cloth, evened out */
function even(P, J) {
  const y0 = J.hips[1] + 0.02, y1 = J.upperArmL[1] - 0.02, soft = []; for (let i = 0; i < N; i++) { const q = i * 3, y = P[q + 1]; if (scalp.KIND[i] !== 1 || scalp.armW[i] > 0.3 || P[q + 2] < 0 || y < y0 || y > y1) continue; soft.push([i, 0.6 * S01(y0, y0 + 0.05, y) * S01(y1, y1 - 0.06, y) * (1 - scalp.armW[i] / 0.3) * S01(0, 0.05, P[q + 2])]); }
  for (let it = 0; it < 30; it++) { const nx = soft.map(([i, w]) => [0, 1, 2].map((c) => { let s = 0; for (let e = NO[i]; e < NO[i + 1]; e++) s += P[NL[e] * 3 + c]; return (s / (NO[i + 1] - NO[i]) - P[i * 3 + c]) * w; })); soft.forEach(([i], j) => { for (let c = 0; c < 3; c++) P[i * 3 + c] += nx[j][c]; }); }
}
/** Women's tops hang like real riding shirts. The torso is never bare here, so the shape for that is given to the body under the cloth:
    the cloth spans the chest in one calm curve and falls from there to the hem; the waist stays. */
function sporty(P, J) {
  const y0 = J.hips[1] - 0.06, y1 = J.upperArmL[1] + 0.02, n = 48, h = (y1 - y0) / n, at = (l, y) => { const t = Math.min(n - 0.001, Math.max(0, (y - y0) / h)), k = Math.floor(t); return l[k] + (l[k + 1] - l[k]) * (t - k); };
  const own = []; for (let i = 0; i < N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.3 && P[i * 3 + 1] > y0 - 0.03 && P[i * 3 + 1] < y1 + 0.03) own.push(i);
  const F = [], W = []; for (let k = 0; k <= n; k++) { const y = y0 + k * h; let f = 0.02, w = 0.05; for (const i of own) if (Math.abs(P[i * 3 + 1] - y) < 0.016) { if (Math.abs(P[i * 3]) < 0.13) f = Math.max(f, P[i * 3 + 2]); if (scalp.armW[i] < 0.05) w = Math.max(w, Math.abs(P[i * 3])); } F.push(f); W.push(w); }
  const lo = Math.round(n * 0.25); let pk = lo; for (let k = lo; k <= n * 0.9; k++) if (F[k] > F[pk]) pk = k; const up = Math.min(n, pk + Math.round(0.17 / h)), wa = W.indexOf(Math.min(...W.slice(4, pk))), rib = pk, hip = 2;
  const L = F.map((f, k) => (k > up ? f : F[wa] + (F[up] - F[wa]) * Math.max(0, (k - wa) / (up - wa)))), G = F.map((f, k) => (k > wa ? Math.min(f, L[k]) + Math.max(0, f - L[k]) * 0.9 : f)), top = G[pk], end = Math.max(F[hip], F[wa]) + 0.004;
  const H = G.map((g, k) => (k < pk ? Math.max(g, end + (top - end) * Math.max(0, (k - hip) / (pk - hip)) * 0.3) : g)), V = W.map((w, k) => (k < rib && k > hip ? w + 0.1 * Math.max(0, W[hip] + (W[rib] - W[hip]) * (k - hip) / (rib - hip) - w) : w));
  for (const i of own) {
    const q = i * 3, y = P[q + 1], e = Math.min(1, Math.max(0, (y - y0) / 0.05)) * Math.min(1, Math.max(0, (y1 - y) / 0.05)) * (1 - scalp.armW[i] / 0.3); if (e <= 0) continue;
    const w = at(W, y), x = P[q], z = P[q + 2], c = Math.sqrt(Math.max(0, 1 - (x / (w * 1.02)) ** 2)), l = at(L, y) * c; P[q] += x * (at(V, y) / w - 1) * e;
    if (z > 0) { const a = z > l ? l + (z - l) * 0.9 : z, b = at(H, y) * c, d = a - b, s = 0.012, m = (a + b + Math.sqrt(d * d + s * s)) / 2 - s * 0.35; P[q + 2] += (m - z) * e * Math.min(1, z / 0.03); }
  }
  const soft = own.map((i) => [i, 0.6 * Math.min(1, Math.max(0, (P[i * 3 + 1] - y0) / 0.08)) * Math.min(1, Math.max(0, (y1 - 0.04 - P[i * 3 + 1]) / 0.06)) * (1 - scalp.armW[i] / 0.3) * Math.min(1, Math.max(0, P[i * 3 + 2] / 0.04))]).filter((v) => v[1] > 0);
  for (let it = 0; it < 45; it++) { const nx = soft.map(([i, w]) => { let s = 0; for (let e = NO[i]; e < NO[i + 1]; e++) s += P[NL[e] * 3 + 2]; return (s / (NO[i + 1] - NO[i]) - P[i * 3 + 2]) * w; }); soft.forEach(([i], k) => { P[i * 3 + 2] += nx[k]; }); }   // one calm surface, like cloth
}

/** Riding shorts span the seat in one piece: it gets one even, flatter curve from the waist down to where the legs part. */
function seat(P, J) {
  let far = 0, xp = 0; for (let i = 0; i < N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.05 && Math.abs(P[i * 3 + 1] - J.thighL[1]) < 0.14 && P[i * 3 + 2] < far) { far = P[i * 3 + 2]; xp = Math.abs(P[i * 3]); }
  const big = Math.min(1, Math.max(0, (-far - 0.15) / 0.06)), R = Math.max(0.1, 0.1 + (xp + 0.015 - 0.1) * big), top = J.hips[1] + 0.1 + 0.05 * big, low = J.thighL[1] - 0.16, own = []; for (let i = 0; i < N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.05 && P[i * 3 + 1] > low - 0.03 && P[i * 3 + 1] < top + 0.03) own.push(i);
  let fork = 9; for (const i of own) if (Math.abs(P[i * 3]) < 0.006 && P[i * 3 + 1] < fork) fork = P[i * 3 + 1];
  const n = 40, h = (top - low) / n, B = [], at = (y) => { const t = Math.min(n - 0.001, Math.max(0, (y - low) / h)), k = Math.floor(t); return B[k] + (B[k + 1] - B[k]) * (t - k); };
  for (let k = 0; k <= n; k++) { let b = 0.02; for (const i of own) if (Math.abs(P[i * 3 + 1] - low - k * h) < 0.014) b = Math.max(b, -P[i * 3 + 2]); B.push(b); }
  const a = B[0], z = B[n]; for (let k = 0; k <= n; k++) { const l = a + (z - a) * (k / n); B[k] = Math.min(B[k], l + (B[k] - l) * 0.93); }
  const s = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, e = (y) => s((y - low) / 0.05) * s((top - y) / (0.06 + 0.03 * big));
  const span = (dip, k) => { for (const i of own) {
    const q = i * 3, x = Math.abs(P[q]), y = P[q + 1], b = at(y); if (P[q + 2] > -0.01) continue;
    const fill = s((y - fork + 0.005) / 0.035) * s((R - x) / (R * 0.3)), d = Math.max(Math.min(-P[q + 2], b), fill * (b * (1 - 1.2 * (x / (2 * R)) ** 2) - dip)); P[q + 2] += (-d - P[q + 2]) * e(y) * k(y);
  } };
  span(0, () => 1);
  const soft = own.map((i) => [i, 0.6 * e(P[i * 3 + 1]) * s((-P[i * 3 + 2] - 0.02) / 0.04) * s((P[i * 3 + 1] - fork) / 0.03) * s((R * 0.9 - Math.abs(P[i * 3])) / (R * 0.5))]).filter((v) => v[1] > 0);
  for (let it = 0; it < 40; it++) { const nx = soft.map(([i, w]) => { let t = 0; for (let j = NO[i]; j < NO[i + 1]; j++) t += P[NL[j] * 3 + 2]; return (t / (NO[i + 1] - NO[i]) - P[i * 3 + 2]) * w; }); soft.forEach(([i], k) => { P[i * 3 + 2] += nx[k]; }); }
  span(0.006, (y) => Math.max(big, s((y - J.hips[1]) / 0.03)));   // what shows above any waistband is one plain back
  const calmB = own.map((i) => { const y = P[i * 3 + 1], x = Math.abs(P[i * 3]); return [i, 0.6 * s((-P[i * 3 + 2] - 0.02) / 0.03) * s((R * 1.3 - x) / (R * 0.5)) * s((y - J.hips[1] + 0.08 * big) / 0.03) * s((top + 0.03 - y) / 0.03)]; }).filter((v) => v[1] > 0);
  for (let it = 0; it < 30; it++) { const nx = calmB.map(([i, w]) => { let t = 0; for (let j = NO[i]; j < NO[i + 1]; j++) t += P[NL[j] * 3 + 2]; return (t / (NO[i + 1] - NO[i]) - P[i * 3 + 2]) * w; }); calmB.forEach(([i], k) => { P[i * 3 + 2] += nx[k]; }); }
  const mid = own.filter((i) => Math.abs(P[i * 3]) < 0.035 && P[i * 3 + 2] < -0.02 && P[i * 3 + 1] > J.hips[1] - 0.03 - 0.05 * big), ring = own.filter((i) => Math.abs(P[i * 3]) > 0.03 && Math.abs(P[i * 3]) < 0.085 && P[i * 3 + 2] < -0.02);   // the middle line keeps level with both sides of it
  const level = mid.map((i) => { let t = 0, w = 0; for (const j of ring) { const d = (P[j * 3 + 1] - P[i * 3 + 1]) / 0.016, k = Math.exp(-d * d); t += P[j * 3 + 2] * k; w += k; } return w > 0.3 ? t / w : null; });
  mid.forEach((i, k) => { if (level[k] !== null) P[i * 3 + 2] += (level[k] + 0.002 - P[i * 3 + 2]) * s((0.035 - Math.abs(P[i * 3])) / 0.02) * s((P[i * 3 + 1] - J.hips[1] + 0.03 + 0.05 * big) / 0.03) * s((top + 0.02 - P[i * 3 + 1]) / 0.05); });
  if (big > 0) {   // large figures: the points of the middle line lie folded over each other there; let them spread out like a stretched sheet between their neighbours
    const Q = base('f'), hp = meta.f.J.hips[1], S = []; for (let i = 0; i < N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.05 && Math.abs(Q[i * 3]) < 0.06 && Q[i * 3 + 2] < -0.02 && Q[i * 3 + 1] > hp - 0.085 && Q[i * 3 + 1] < hp + 0.11) S.push(i);
    const W = new Map(S.map((i) => [i, [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]]));
    for (let it = 0; it < 160; it++) for (const i of S) for (let c = 0; c < 3; c++) { let t = 0; for (let e = NO[i]; e < NO[i + 1]; e++) { const n = W.get(NL[e]); t += n ? n[c] : P[NL[e] * 3 + c]; } W.get(i)[c] = t / (NO[i + 1] - NO[i]); }
    const k = Math.min(1, big * 3); for (const [i, v] of W) for (let c = 0; c < 3; c++) P[i * 3 + c] += (v[c] - P[i * 3 + c]) * k;
  }
}

/** men's legs were baked as one step: here the part above the knee or the one below it */
const half = (B, y, below) => (i) => { const t = Math.min(1, Math.max(0, (B[i * 3 + 1] - y + 0.05) / 0.1)), w = t * t * (3 - 2 * t); return below ? 1 - w : w; };
/** Build the body for a look and register it under `id`. close: the rider wears a top that fits closely or leaves the midriff bare, so the torso keeps its own line. */
export function makeBody(id, g, shape, face, close = false) {
  const S = meta[g], B = base(g), P = B.slice(), J = {}, sl = shapeOf(g, shape), { steps: w, sculpt } = amounts(g, sl), F = S.faces[FACES[g][face]] ?? S.faces[FACES[g][0]]; for (const k in S.J) J[k] = S.J[k].slice();
  for (const k in w) { const leg = g === 'm' && (k === 'thighs' || k === 'calves'), e = leg ? S.steps.legs : S.steps[k] ?? S.steps[k + (w[k] < 0 ? '-' : '+')], two = !leg && !S.steps[k]; add(P, e, two ? Math.abs(w[k]) : w[k], leg && half(B, S.J.shinL[1], k === 'calves')); for (const j in e?.J) for (let c = 0; c < 3; c++) J[j][c] += e.J[j][c] * w[k]; }
  add(P, F, 1); for (let c = 0; c < 3; c++) { J.eyeL[c] += F.eye[c]; J.eyeR[c] += F.eye[c] * (c ? 1 : -1); }
  const was = P.slice(); figure(P, J, sculpt, g === 'f' ? tipsOf() : null);
  for (let i = 0; i < N; i++) { const q = i * 3, a = was[q], b = P[q]; if (scalp.armW[i] < 0.05 && Math.abs(a) < 0.03 && a * b <= 0) P[q] = a * 0.5; }   // nothing crosses the middle
  const look = features(P, J, sl);
  if (g === 'f') { calm(P); bridge(P, J, 1); if (!close) sporty(P, J); seat(P, J); calm(P, 0.045, 0.075); calm(P, 0.04, 0.07); } else { calm(P, 0.035, 0.07); even(P, J); calm(P, 0.03, 0.06); }
  const r = registerBody(id, P, J, 0, g === 'f' ? 70 : 24); r.look = look; r.s = sl; return g === 'f' ? evenCloth(r) : r;
}
