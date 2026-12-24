// Women's hair for the riders: a fitted hairline plus continuous, softly ridged surfaces (loose hair, combed-back hair, tails, braids).
import * as THREE from 'three';
import { scalp } from '../../archer/characters/realbody.js';
import { tint, mix } from '../../archer/characters/parts.js';

const cl = (v) => Math.min(1, Math.max(0, v)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, noise = (x) => { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)); };
const through = (list, x) => { for (let i = 1; i < list.length; i++) if (x >= list[i][0]) { const [a, p] = list[i - 1], [b, q] = list[i]; return lerp(q, p, sm(b, a, x)); } return list[list.length - 1][1]; };
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const slerp = (a, b, t) => { const d = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), o = Math.acos(d), s = Math.sin(o); if (s < 1e-3) return b; const p = Math.sin((1 - t) * o) / s, q = Math.sin(t * o) / s; return a.map((v, k) => v * p + b[k] * q); };

/** the head as a distance in every direction from its middle; put(dir, h) = the point h above the skin there */
function skull(ctx) {
  const { P, H } = ctx.real, c = [0, H.cy + 0.02, H.cz - 0.01], L = []; for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && scalp.headW[i] > 0.5) { const x = P[i * 3], y = P[i * 3 + 1] - c[1], z = P[i * 3 + 2] - c[2]; if ((y < 0.03 && z > -0.05) || y < -0.09) continue; const l = Math.hypot(x, y, z); L.push([x / l, y / l, z / l, l]); }
  const R = (d) => { let s = 0, t = 0; for (const p of L) { const k = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; if (k > 0.9) { const w = Math.exp((k - 1) * 90); s += w * p[3]; t += w; } } return t > 1e-6 ? s / t : 0.11; };
  return { c, put: (d, h) => { const r = R(d) + h; return [c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r]; }, top: H.top - c[1] };
}
/** scalp hair with a soft natural hairline: high at the forehead, in at the temple, a short sideburn, round the ear, down to the nape */
const LINE = [[1.2, 0.66], [0.85, 0.63], [0.55, 0.44], [0.32, 0.2], [0.16, 0.07], [-0.08, 0.14], [-0.3, -0.3], [-0.6, -0.72], [-2, -0.78]];
export function hairline(ctx, inf = 0.011) {
  const { P, H } = ctx.real, h = H.top - H.cy, col = mix(ctx.C.hair, ctx.C.hair2, 0.25);
  ctx.garment((i) => { if (scalp.headW[i] < 0.5) return -1; const v = (P[i * 3 + 1] - H.cy) / h, w = (P[i * 3 + 2] - H.cz) / H.hd; return Math.min((v - through(LINE, w)) * h, Math.max(H.hw * 0.99 - Math.abs(P[i * 3]), (v - 0.12) * h)); }, inf, col, { smooth: 2, rough: 0.42, kind: 4, outline: 0, coverAt: 0.032 });
}

/** One surface of hair. cols: a list of point lists (root to tip), next to each other. o: th thickness, amp depth of the ridges, clump their width, loop = closed tube. */
export function sheet(ctx, cols, o = {}) {
  const { C } = ctx, J = ctx.real.J, nv = o.nv ?? 24, seed = o.seed ?? 1, loop = o.loop, axis = o.axis ?? (() => [0, ctx.real.H.cz]), G = cols.map((p) => new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))).getSpacedPoints(nv)), nu = G.length;
  const at = (i, k) => G[loop ? (i + nu) % nu : Math.min(nu - 1, Math.max(0, i))][Math.min(nv, Math.max(0, k))], mid = Math.floor(nv * 0.5), arc = [0]; for (let i = 1; i <= nu; i++) arc.push(arc[i - 1] + Math.max(0.002, at(i, mid).distanceTo(at(i - 1, mid))));
  const pos = [], idx = [], fx = [], si = [], sw = [], hue = [], W = o.clump ?? 0.02, amp = o.amp ?? 0.004, th = o.th ?? 0.012, a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), layers = loop ? 1 : 2, NR = []; let turn = 0; const U = loop ? nu + 1 : nu, len = loop ? arc[nu] : 1;
  // ridges run along the hair; on a closed tube they meet up at the seam
  const ridge = (i, k) => { const x = arc[i] / W, q = (y) => { const f = y - Math.floor(y); return Math.sin(Math.PI * f) ** 0.7 * (0.55 + 0.45 * hash(Math.floor(y) + seed)); }; return loop ? q((arc[i] / len) * Math.max(3, Math.round(len / W))) : q(x + 0.35 * noise(k * 0.18 + seed)); };
  for (let i = 0; i < U; i++) for (let k = 0; k <= nv; k++) { const p = at(i, k); a.subVectors(at(i + 1, k), at(i - 1, k)); b.subVectors(at(i, k + 1), at(i, k - 1)); n.crossVectors(a, b).normalize(); const [cx, cz] = axis(p.y, k / nv); turn += Math.sign(n.x * (p.x - cx) + n.z * (p.z - cz) + n.y * (o.up ?? 0) * (p.y - ctx.real.H.cy)); NR.push(n.clone()); }
  if (turn < 0) for (const q of NR) q.negate();
  for (let L = 0; L < layers; L++) for (let i = 0; i < U; i++) for (let k = 0; k <= nv; k++) {
    const t = k / nv, p = at(i, k); n.copy(NR[i * (nv + 1) + k]);
    const r = ridge(i, k), edge = loop ? 1 : sm(0, 0.02, Math.min(arc[i], arc[nu - 1] - arc[i])), end = 1 - sm(0.8, 1, t) * 0.92, root = sm(0, 0.12, t), h = L ? -th * 0.5 * edge * end : (th * 0.5 * edge + amp * (0.35 + 0.65 * t) * (r - 0.4)) * end * (0.4 + 0.6 * root);
    pos.push(p.x + n.x * h, p.y + n.y * h, p.z + n.z * h); fx.push(4 + 0.45 * Math.max(loop ? 0 : 1 - sm(0, 0.011, Math.min(arc[i], arc[nu - 1] - arc[i])), 0.62 * sm(0.86, 1, t)), arc[i] / 0.07 + seed); const hw = o.bind === 'head' ? 0 : sm(J.neck[1] + 0.12, J.neck[1] - 0.12, p.y); si.push(5, 3, 0, 0); sw.push(1 - hw, hw, 0, 0);
    hue.push(tint(mix(C.hair, C.hair2, cl(0.15 + 0.5 * noise(arc[i] / (W * 1.7) + seed * 3) + 0.2 * t)), (L ? 0.85 : 0.72 + 0.36 * r) * (0.86 + 0.14 * root)));
  }
  // fx: 4 = hair, the fraction = how loose the strands are here
  const M = nv + 1, quad = (p, q, r, s, f) => (f ? idx.push(p, q, r, q, s, r) : idx.push(p, r, q, q, r, s));
  const flip = turn > 0;   // which way round the first layer faces
  for (let L = 0; L < layers; L++) for (let i = 0; i < U - 1; i++) for (let k = 0; k < nv; k++) { const q = (L * U + i) * M + k; quad(q, q + M, q + 1, q + M + 1, flip !== !!L); }
  if (!loop) for (const i of [0, U - 1]) for (let k = 0; k < nv; k++) { const q = i * M + k, r = (U + i) * M + k; quad(q, r, q + 1, r + 1, flip === !!i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const nor = g.attributes.normal.array;
  if (loop) for (let k = 0; k <= nv; k++) for (let e = 0; e < 3; e++) { const p = k * 3 + e, q = (U - 1) * M * 3 + p; nor[p] = nor[q] = (nor[p] + nor[q]) / 2; }
  let c = 0; ctx.rig.addSkinned({ pos, nor, idx, si, sw }, () => hue[c++], { rough: 0.36, fx: new Float32Array(fx), out: new Float32Array(pos.length / 3) });
}

/** Loose hair from a parting. len below the middle of the head, part = side offset, open = where the face opening ends (degrees from the front),
    behind = falls behind the shoulders, vol = fullness, wave / turns = waves, turn = ends curled in. */
export function loose(ctx, o) {
  const K = skull(ctx), { H, rows } = ctx.real, back = (y) => { let b = 0; for (const r of rows) if (Math.abs(r[0] - y) < 0.05) b = Math.min(b, r[3] - r[2]); return b || -0.09; }, vol = o.vol ?? 0.02, open = (o.open ?? 58) * Math.PI / 180, nu = 40;
  for (const s of [1, -1]) {
    const cols = []; for (let i = 0; i < nu; i++) {
      const u = i / (nu - 1), a = open + (Math.PI + 0.06 - open) * u, sn = Math.sin(a) * s, cs = Math.cos(a), from = unit([(o.part ?? 0) + s * 0.004, 0.95, lerp(1.12, -0.6, u ** 0.8)]), to = unit([sn, -0.04, cs]), pts = [];
      for (let k = 0; k <= 5; k++) { const t = k / 5; pts.push(K.put(slerp(from, to, t), 0.0125 + vol * sm(0, 0.8, t) + 0.006 * Math.sin(Math.PI * t))); }
      const e = pts[5], tip = o.len * (0.95 + 0.07 * noise(u * 9 + s * 4 + o.seed)) * (1 - (o.layer ?? 0) * (1 - sm(0, 0.45, u))), ph = 1.3 * noise(u * 3 + o.seed) + s * (1 - u), n = Math.max(4, Math.round(tip / 0.055));
      for (let k = 1; k <= n; k++) {
        const d = tip * k / n, t = k / n, y = e[1] - d, puff = vol * 0.7 * Math.sin(Math.PI * Math.min(1, t * 1.1)), inn = 1 - (o.turn ?? 0) * sm(0.55, 1, t); let x = e[0] * inn + sn * puff, z = K.c[2] + (e[2] - K.c[2]) * inn + cs * puff;
        if (o.behind) { const m = sm(0.05, 0.19, d), w = lerp(0.135, 0.105, t) + vol * 0.9; x = lerp(x, s * w * (1 - u) ** 0.8, m); z = lerp(z, back(y) - 0.028 - vol * 0.5 - 0.02 * Math.sin(Math.PI * u), m); }
        const w = (o.wave ?? 0) * sm(0.02, 0.14, d), f = ph * 2 + d * (o.turns ?? 40); pts.push([x + w * Math.sin(f) * (0.4 + 0.6 * Math.abs(cs)) * (1 - 0.6 * u ** 4), y, z + w * 0.8 * Math.cos(f)]);
      }
      for (let it = 0; it < 3; it++) for (let k = 3; k < 9 && k < pts.length - 1; k++) for (let e = 0; e < 3; e++) pts[k][e] = pts[k][e] * 0.5 + (pts[k - 1][e] + pts[k + 1][e]) * 0.25;
      cols.push(pts);
    }
    sheet(ctx, cols, { nv: o.nv ?? 30, th: 0.016 + vol * 0.3, amp: o.amp ?? 0.005, clump: o.clump ?? 0.022, seed: o.seed + (s > 0 ? 0 : 7), up: 1 });
  }
}
/** Swept fringe on one side: from the parting over the forehead to beside the eye. */
export function swept(ctx, o) {
  const K = skull(ctx), cols = [], s = o.side, nu = 18;
  for (let i = 0; i < nu; i++) {
    const u = i / (nu - 1), from = unit([o.part + s * 0.02, 0.95, lerp(1.1, 0.4, u)]), a = lerp(o.a ?? 40, 82, u) * Math.PI / 180, mid = unit([s * Math.sin(a * 0.62), lerp(0.62, 0.72, u), Math.cos(a * 0.62)]), to = unit([s * Math.sin(a), lerp(0.2, 0.0, u), Math.cos(a)]), pts = [];
    for (let k = 0; k < 4; k++) pts.push(K.put(slerp(from, mid, k / 4), 0.018 + 0.012 * k / 4)); for (let k = 0; k <= 4; k++) pts.push(K.put(slerp(mid, to, k / 4), 0.03 - 0.004 * k / 4));
    const e = pts[pts.length - 1], l = (o.len ?? 0.09) * (0.8 + 0.4 * u); for (let k = 1; k <= 3; k++) pts.push([e[0] + s * 0.012 * Math.sin(k), e[1] - l * k / 3, e[2] - 0.022 * k / 3 * k / 3]); cols.push(pts);
  }
  sheet(ctx, cols, { nv: 20, th: 0.012, amp: 0.004, clump: 0.016, seed: o.seed ?? 3, bind: 'head', up: 1 });
}
/** Hair combed from the hairline to one point, or (side = 1 / -1) one half of it to a point on that side. */
export function combed(ctx, root, side = 0, seed = 5) {
  const K = skull(ctx), { H } = ctx.real, hh = H.top - H.cy, cols = [], nu = side ? 34 : 60, rd = unit([root[0] - K.c[0], root[1] - K.c[1], root[2] - K.c[2]]);
  for (let i = 0; i < nu; i++) {
    const a = i / nu * Math.PI * 2, f = (0.72 + 3.0 * i / (nu - 1)), cs = Math.cos(a), v = through(LINE, cs) + 0.05, y = (v * hh + H.cy - K.c[1]) / 0.13, h = Math.max(-0.7, Math.min(0.8, y)), q = Math.sqrt(1 - h * h), from = side ? unit([side * 0.03, Math.sin(f), Math.cos(f)]) : [Math.sin(a) * q, h, cs * q], pts = [];
    for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push(K.put(unit(slerp(from, rd, t * 0.97)), (side ? 0.01 : 0.004) + 0.014 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7)); } cols.push(pts);
  }
  sheet(ctx, cols, { nv: 16, th: 0.01, amp: 0.0032, clump: 0.013, seed, loop: !side, bind: 'head', up: 1 });
}
/** A tail: one full body with a few looser strands around it. path: points from the tie down; r = thickness. */
export function tail(ctx, path, r, o = {}) {
  const put = (dx, dz, k, seed, cut) => {
    const cv = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))), nv = o.nv ?? 26, nu = 26, C = [], len = cv.getLength(); for (let j = 0; j <= 12; j++) { const t = j / 12 * cut, p = cv.getPoint(t), w = (o.wave ?? 0) * sm(0.08, 0.35, t), f = t * len * (o.turns ?? 34) + (o.seed ?? 2) + (seed % 3) * 0.25; C.push([p.x + dx * sm(0, 0.3, t) + w * Math.sin(f), p.y, p.z + dz * sm(0, 0.3, t) + w * 0.7 * Math.cos(f)]); }
    const cols = []; for (let i = 0; i < nu; i++) { const a = i / nu * Math.PI * 2, e = 1 - 0.1 * noise(i * 0.9 + seed); cols.push(C.map((p, j) => { const t = j / 12, R = r * k * (0.42 + 0.58 * sm(0, 0.22, t)) * (1 - 0.5 * sm(0.5, 0.95, t)) * (1 - 0.8 * sm(0.88, 1, t)); return [p[0] + Math.sin(a) * R * 1.15, j === 12 ? C[11][1] + (p[1] - C[11][1]) * e : p[1] + (j === 0 ? 0 : 0), p[2] + Math.cos(a) * R * 0.85]; })); }
    sheet(ctx, cols, { nv, loop: true, amp: 0.006 * k + 0.002, clump: 0.017, th: 0.004, seed, axis: (y, t) => { const j = Math.min(12, Math.max(0, t * 12)), a = C[Math.floor(j)], b = C[Math.ceil(j)], f = j - Math.floor(j); return [lerp(a[0], b[0], f), lerp(a[2], b[2], f)]; } });
  };
  put(0, 0, 1, o.seed ?? 2, 1); const q = r * 0.5; put(q, q * 0.3, 0.6, (o.seed ?? 2) + 3, 0.9); put(-q, 0, 0.6, (o.seed ?? 2) + 5, 0.86); put(q * 0.2, -q, 0.6, (o.seed ?? 2) + 8, 0.95);
}
/** Three strands plaited along a path. */
export function braid(ctx, path, r, turns) {
  const cv = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)));
  for (let k = 0; k < 3; k++) {
    const n = turns * 8, mid = []; for (let j = 0; j <= n; j++) { const t = j / n, p = cv.getPoint(t), a = t * turns * Math.PI * 2 + k * 2.094, w = r * (1 - 0.45 * t); mid.push([p.x + Math.sin(a) * w * 0.75, p.y, p.z + Math.sin(a * 2) * w * 0.4]); }
    const cols = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cols.push(mid.map((p, j) => { const t = j / n, w = r * 0.68 * (1 - 0.45 * t) * (j === 0 || j === n ? 0.3 : 1); return [p[0] + Math.sin(a) * w, p[1] + Math.cos(a) * w * 0.35, p[2] + Math.cos(a) * w * 0.8]; })); }
    sheet(ctx, cols, { nv: n * 2, loop: true, amp: 0.003, clump: 0.012, th: 0.003, seed: 11 + k * 4, axis: (y, t) => { const j = Math.round(t * n), p = mid[Math.min(n, j)]; return [p[0], p[2]]; } });
  }
  const e = cv.getPoint(1); return [e.x, e.y, e.z];
}
/** hair tie */
export function tie(ctx, p, r, rx = 0, rz = 0, w = 0.011) { const g = new THREE.TorusGeometry(r, w, 8, 18).rotateX(Math.PI / 2 + rx).rotateZ(rz).translate(...p), low = p[1] < ctx.real.J.neck[1]; ctx.rig.add(low ? 'chest' : 'head', g, 0x23263a, { rough: 0.7, outline: 0 }); }
