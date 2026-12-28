// Rider bodies: a natural, sporty body and four sliders that stay within everyday proportions, for women and men alike.
import { bodyOf, registerBody, scalp } from './base/realbody.js';
import { STEPS, shapeOf } from './shape.js';

const meta = await (await fetch(new URL('./riders.json', import.meta.url))).json();
const buf = await (await fetch(new URL('./riders.bin', import.meta.url))).arrayBuffer();
const N = meta.verts, BASE = {}, base = (g) => (BASE[g] ??= Float32Array.from(new Int16Array(buf, meta[g].at, N * 3), (v) => v * meta.k));
/** P += k times one step (a figure step or a face); only the points that move are stored */
function add(P, e, k) { if (!k || !e.n) return; const I = new Uint16Array(buf, e.i, e.n), D = new Int16Array(buf, e.d, e.n * 3), u = meta.u * k; for (let q = 0; q < e.n; q++) for (let c = 0; c < 3; c++) P[I[q] * 3 + c] += D[q * 3 + c] * u; }

export { SLIDERS, PRESETS, shapeOf } from './shape.js';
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
/** Women's tops hang like real riding shirts. The torso is never bare here, so the shape for that is given to the body under the cloth:
    the cloth spans the chest in one calm curve and falls from there to the hem; the waist stays. */
function sporty(P, J) {
  const y0 = J.hips[1] - 0.06, y1 = J.upperArmL[1] + 0.02, n = 48, h = (y1 - y0) / n, at = (l, y) => { const t = Math.min(n - 0.001, Math.max(0, (y - y0) / h)), k = Math.floor(t); return l[k] + (l[k + 1] - l[k]) * (t - k); };
  const own = []; for (let i = 0; i < N; i++) if (scalp.KIND[i] === 1 && scalp.armW[i] < 0.3 && P[i * 3 + 1] > y0 - 0.03 && P[i * 3 + 1] < y1 + 0.03) own.push(i);
  const F = [], W = []; for (let k = 0; k <= n; k++) { const y = y0 + k * h; let f = 0.02, w = 0.05; for (const i of own) if (Math.abs(P[i * 3 + 1] - y) < 0.016) { if (Math.abs(P[i * 3]) < 0.13) f = Math.max(f, P[i * 3 + 2]); if (scalp.armW[i] < 0.05) w = Math.max(w, Math.abs(P[i * 3])); } F.push(f); W.push(w); }
  const lo = Math.round(n * 0.25); let pk = lo; for (let k = lo; k <= n * 0.9; k++) if (F[k] > F[pk]) pk = k; const up = Math.min(n, pk + Math.round(0.17 / h)), wa = W.indexOf(Math.min(...W.slice(4, pk))), rib = pk, hip = 2;
  const L = F.map((f, k) => (k > up ? f : F[wa] + (F[up] - F[wa]) * Math.max(0, (k - wa) / (up - wa)))), G = F.map((f, k) => (k > wa ? Math.min(f, L[k]) + Math.max(0, f - L[k]) * 0.9 : f)), top = G[pk], end = Math.max(F[hip], F[wa]) + 0.004;
  const H = G.map((g, k) => (k < pk ? Math.max(g, end + (top - end) * Math.max(0, (k - hip) / (pk - hip)) * 0.5) : g)), V = W.map((w, k) => (k < rib && k > hip ? w + 0.15 * Math.max(0, W[hip] + (W[rib] - W[hip]) * (k - hip) / (rib - hip) - w) : w));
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

/** Build the body for a look and register it under `id`. close: she wears a top that fits closely or leaves the midriff bare, so the torso keeps its own line. */
export function makeBody(id, g, shape, face, close = false) {
  const S = meta[g], P = base(g).slice(), J = {}, w = STEPS[g](shapeOf(g, shape)), F = S.faces[FACES[g][face]] ?? S.faces[FACES[g][0]]; for (const k in S.J) J[k] = S.J[k].slice();
  for (const k in w) { const e = S.steps[k] ?? S.steps[k + (w[k] < 0 ? '-' : '+')]; add(P, e, S.steps[k] ? w[k] : Math.abs(w[k])); for (const j in e.J) for (let c = 0; c < 3; c++) J[j][c] += e.J[j][c] * w[k]; }
  add(P, F, 1); for (let c = 0; c < 3; c++) { J.eyeL[c] += F.eye[c]; J.eyeR[c] += F.eye[c] * (c ? 1 : -1); }
  if (g === 'f') { if (!close) sporty(P, J); seat(P, J); }
  const r = registerBody(id, P, J, 0, g === 'f' ? 70 : 24); return g === 'f' ? evenCloth(r) : r;
}
