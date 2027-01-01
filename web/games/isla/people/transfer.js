// Clothes are cut on the body they were drawn for and then carried over to the rider's body, point by point:
// every cloth vertex keeps its place above the same spot of skin, so cut, edges and smoothness are the same on any figure.
import { scalp } from './base/realbody.js';
import { cupOf } from './body.js';

const N = scalp.N;
/** rotate vector v by the smallest turn that takes unit a to unit b */
function turn(a, b, v) {
  const c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; if (c < -0.9) return v; const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], d = (x * v[0] + y * v[1] + z * v[2]) / (1 + c);
  return [v[0] * c + y * v[2] - z * v[1] + x * d, v[1] * c + z * v[0] - x * v[2] + y * d, v[2] * c + x * v[1] - y * v[0] + z * d];
}
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const CELL = 0.04, key = (a, b, c) => ((a + 64) * 256 + b + 64) * 256 + c + 64, cl = (v) => Math.floor(v / CELL);
function gridOf(R) { if (R.grid) return R.grid; const g = (R.grid = new Map()); for (let i = 0; i < N; i++) if (scalp.KIND[i] === 1) { const k = key(cl(R.P[i * 3]), cl(R.P[i * 3 + 1]), cl(R.P[i * 3 + 2])); const l = g.get(k); if (l) l.push(i); else g.set(k, [i]); } return g; }
/** skin around a free point, nearest weighing most: [[vertex, weight], ...] */
function around(R, x, y, z) {
  const g = gridOf(R), P = R.P, X = cl(x), Y = cl(y), Z = cl(z), all = []; let m = 9, stop = 99;
  for (let r = 0; r <= Math.min(stop, 9); r++) {
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) { if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) !== r) continue; const l = g.get(key(X + a, Y + b, Z + c)); if (l) for (const i of l) { const d = Math.hypot(P[i * 3] - x, P[i * 3 + 1] - y, P[i * 3 + 2] - z); if (d < m) m = d; all.push([i, d]); } }
    if (m < 9) stop = Math.ceil((m * 1.5 + 0.04) / CELL);
  }
  const s = 0.012 + 0.25 * m, out = []; let t = 0; for (const [i, d] of all) if (d < m + 2 * s) { const w = Math.exp(-(((d - m) / s) ** 2)); out.push([i, w]); t += w; } for (const o of out) o[1] /= t; return out;
}
/** where a point p above the skin spots `src` of body A ends up on body B, and how the surface turned there */
function carry(A, B, src, p) {
  const a = [0, 0, 0], b = [0, 0, 0], na = [0, 0, 0], nb = [0, 0, 0]; for (const [i, w] of src) for (let e = 0; e < 3; e++) { a[e] += A.P[i * 3 + e] * w; b[e] += B.P[i * 3 + e] * w; na[e] += A.N[i * 3 + e] * w; nb[e] += B.N[i * 3 + e] * w; }
  const u = unit(na), v = unit(nb), d = turn(u, v, [p[0] - a[0], p[1] - a[1], p[2] - a[2]]); return { b, h: (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1] + (p[2] - a[2]) * u[2], p: [b[0] + d[0], b[1] + d[1], b[2] + d[2]], u, v, d: [b[0] - a[0], b[1] - a[1], b[2] - a[2]] };
}
/** draw the open edges of a piece as smooth lines; real corners stay */
function trim(g, hem, rim) {
  const q = g.attributes.position.array, nb = new Map(), add = (a, b) => { const l = nb.get(a); if (l) { if (!l.includes(b)) l.push(b); } else nb.set(a, [b]); }; for (const [a, b] of hem) { add(a, b); add(b, a); }
  const walk = (i, j, n) => { while (--n > 0) { const l = nb.get(j); if (l.length !== 2) break; const k = l[0] === i ? l[1] : l[0]; i = j; j = k; } return j; }, P = (i) => [q[i * 3], q[i * 3 + 1], q[i * 3 + 2]], ids = [], was = new Map();
  for (const [i, l] of nb) { was.set(i, P(i)); if (l.length !== 2) continue; const p = P(i), a = P(walk(i, l[0], 4)), b = P(walk(i, l[1], 4)), u = unit([p[0] - a[0], p[1] - a[1], p[2] - a[2]]), v = unit([b[0] - p[0], b[1] - p[1], b[2] - p[2]]); if (u[0] * v[0] + u[1] * v[1] + u[2] * v[2] > 0.45) ids.push(i); }
  for (let it = 0; it < 24; it++) { const k = it % 2 ? -0.51 : 0.5, m = ids.map((i) => { const [a, b] = nb.get(i); return [0, 1, 2].map((e) => (q[a * 3 + e] + q[b * 3 + e]) / 2); }); ids.forEach((i, j) => { for (let e = 0; e < 3; e++) q[i * 3 + e] += (m[j][e] - q[i * 3 + e]) * k; }); }
  for (const i of ids) { const r = rim.get(i), w = was.get(i); if (r !== undefined) for (let e = 0; e < 3; e++) q[r * 3 + e] += q[i * 3 + e] - w[e]; }
}
/** how close each point of a piece is to its nearest edge (1 on it, 0 from 4 cm on): the shader sews hems and seams there */
function edge(g, hem, hems) {
  const q = g.attributes.position.array, fx = g.attributes.aFx.array, n = q.length / 3, R = 0.04, cells = new Map(), k3 = (x, y, z) => ((Math.floor(x / R) + 64) * 256 + Math.floor(y / R) + 64) * 256 + Math.floor(z / R) + 64;
  for (const s of hem) { const [a, b] = s, seen = new Set(); for (const t of [0, 0.5, 1]) seen.add(k3(q[a * 3] + (q[b * 3] - q[a * 3]) * t, q[a * 3 + 1] + (q[b * 3 + 1] - q[a * 3 + 1]) * t, q[a * 3 + 2] + (q[b * 3 + 2] - q[a * 3 + 2]) * t)); for (const k of seen) { const l = cells.get(k); if (l) l.push(s); else cells.set(k, [s]); } hems?.push([q[a * 3], q[a * 3 + 1], q[a * 3 + 2]]); }
  for (let i = 0; i < n; i++) {
    if (fx[i * 2] > 0.5) continue; const x = q[i * 3], y = q[i * 3 + 1], z = q[i * 3 + 2]; let m = R;
    for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) for (const [a, b] of cells.get(k3(x + u * R, y + v * R, z + w * R)) ?? []) {
      const ax = q[a * 3], ay = q[a * 3 + 1], az = q[a * 3 + 2], bx = q[b * 3] - ax, by = q[b * 3 + 1] - ay, bz = q[b * 3 + 2] - az, t = Math.min(1, Math.max(0, ((x - ax) * bx + (y - ay) * by + (z - az) * bz) / (bx * bx + by * by + bz * bz || 1))); m = Math.min(m, Math.hypot(x - ax - bx * t, y - ay - by * t, z - az - bz * t));
    }
    fx[i * 2 + 1] = 1 - m / R;
  }
}
/** move finished clothing parts from body A onto body B */
export function transfer(parts, A, B, fem, hems) {
  const cup = fem ? cupOf() : null;
  for (const g of parts) {
    const pa = g.attributes.position, q = pa.array, nn = g.attributes.normal.array, n = pa.count, src = g.userData.src, hem = g.userData.hem, rim = g.userData.rim; const line = g.userData.line; delete g.userData.line; delete g.userData.src; delete g.userData.hem; delete g.userData.rim;
    const on = [], inner = new Set(rim ? rim.values() : []); g.computeBoundingBox(); const bb = g.boundingBox, c = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2], small = !src && Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) < 0.09;
    const set = (i, p, u, v) => { const m = turn(u, v, [nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]]); for (let e = 0; e < 3; e++) { q[i * 3 + e] = p[e]; nn[i * 3 + e] = m[e]; } };
    if (small) { const s = around(A, ...c), k = carry(A, B, s, c); for (let i = 0; i < n; i++) { const o = turn(k.u, k.v, [q[i * 3] - c[0], q[i * 3 + 1] - c[1], q[i * 3 + 2] - c[2]]); set(i, [k.p[0] + o[0], k.p[1] + o[1], k.p[2] + o[2]], k.u, k.v); } }   // jewels, buckles: moved whole
    else for (let i = 0; i < n; i++) { const p = [q[i * 3], q[i * 3 + 1], q[i * 3 + 2]], k = carry(A, B, src ? src[i] : around(A, ...p), p); if (src) { set(i, k.p, k.u, k.v); if (cup && !inner.has(i)) { const w = src[i].reduce((s, [j, x]) => s + cup[j] * x, 0); if (w > 0) on.push([i, w, k]); } } else for (let e = 0; e < 3; e++) q[i * 3 + e] = p[e] + k.d[e]; }
    if (on.length) {   // over the cups cloth lies at one even distance from the body it is worn on, with that body's shading
      let s = 0, t = 0; for (const [, w, k] of on) { s += w * k.h; t += w; } const h = s / t;
      for (const [i, w, k] of on) { const m = [0, 1, 2].map((e) => nn[i * 3 + e] * (1 - w) + k.v[e] * w), l = Math.hypot(...m) || 1; for (let e = 0; e < 3; e++) { q[i * 3 + e] += (k.b[e] + k.v[e] * h - q[i * 3 + e]) * w; nn[i * 3 + e] = m[e] / l; } }
    }
    if (hem?.length) { trim(g, hem, rim); edge(g, hem, hems); } if (line) edge(g, line, hems); if (!src && !small) g.computeVertexNormals(); g.boundingBox = null; pa.needsUpdate = true;
  }
  return parts;
}
