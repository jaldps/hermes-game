// Heroine outfit pieces (owner: Characters specialist): bodices, slit skirts, tall boots, mantles.
// Every heroine outfit starts from shorts() so the hips are always covered, whatever the skirt does.
import * as THREE from 'three';
import { ball, blade, tube, torus, xf, tint } from '../parts.js';
import { sculptLimb } from '../body.js';
import { GOLD, METAL } from './kit.js';

/** Fitted shorts: torso part + CLOSED thigh caps, so no skin pokes through at the hip joint. leg = 0..1 of the thigh. */
export function shorts(ctx, color, leg = 0.2, o = {}) {
  const { B, J } = ctx, top = o.top ?? B.legLen + 0.11, rough = o.rough ?? 0.5;
  if (ctx.shorts) return ctx.shorts(color, leg, top, rough);
  ctx.torsoShell(B.torso[0][0], top, color, 0.01, { rough });
  for (const s of ['L', 'R']) {
    const p = J['thigh' + s], g = sculptLimb(B, 'thigh', B.thighLen + 0.04, 0, leg, 0.008);
    // flatten the rounded lower cap into a hem
    const a = g.attributes.position, yb = -leg * (B.thighLen + 0.04);
    for (let i = 0; i < a.count; i++) if (a.getY(i) < yb) a.setY(i, yb);
    g.computeVertexNormals(); g.translate(p[0], p[1] + 0.02, p[2]);
    ctx.add('thigh' + s, g, color, { rough });
  }
}

/** Solid cloth panel wrapped round the hips from angle a0 to a1 (0 = front, +90deg = her left): a skirt with slits. */
export function panel(ctx, y0, y1, r0, r1, a0, a1, color, o = {}) {
  const n = o.n ?? 10, m = o.seg ?? 16, th = o.thick ?? 0.012, pow = o.pow ?? 0.55, zo = o.zo ?? -0.02, pos = [], idx = [];
  const D = Math.PI / 180, row = m + 1, at = (l, i, j) => l * (n + 1) * row + i * row + j;
  for (let l = 0; l < 2; l++) for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const t = i / n, k = Math.pow(t, pow), a = (a0 + (a1 - a0) * (j / m)) * D, d = l ? -th : 0;
    const fold = (o.folds ?? 0.012) * t * Math.sin(a * 14);
    const y = y0 + (y1 - y0) * t + (o.slant ?? 0) * t * (j / m) + (o.point ?? 0) * t * (1 - Math.pow(2 * j / m - 1, 2)) * -1;
    pos.push(Math.sin(a) * (r0[0] + (r1[0] - r0[0]) * k + d + fold), y, Math.cos(a) * (r0[1] + (r1[1] - r0[1]) * k + d + fold) + zo - t * (o.back ?? 0));
  }
  const quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    quad(at(0, i, j), at(0, i + 1, j), at(0, i + 1, j + 1), at(0, i, j + 1));
    quad(at(1, i, j), at(1, i, j + 1), at(1, i + 1, j + 1), at(1, i + 1, j));
  }
  for (let i = 0; i < n; i++) { quad(at(0, i, 0), at(1, i, 0), at(1, i + 1, 0), at(0, i + 1, 0)); quad(at(0, i, m), at(0, i + 1, m), at(1, i + 1, m), at(1, i, m)); }
  for (let j = 0; j < m; j++) quad(at(0, n, j), at(1, n, j), at(1, n, j + 1), at(0, n, j + 1));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (o.hem) ctx.add("hips", tube(Array.from({ length: m + 1 }, (_, j) => pos.slice(at(0, n, j) * 3, at(0, n, j) * 3 + 3)), 0.0055, 0.0055, m * 2, 6), o.hem, { rough: 0.3, metal: 0.8, outline: 0 });   // fine cord along the lower edge
  return ctx.add('hips', g, color, { rough: o.rough ?? 0.6, metal: o.metal ?? 0, sheer: o.sheer });
}

/** Strapless fitted bodice with front lacing and trimmed edges. */
export function bodice(ctx, y0, y1, color, trim, o = {}) {
  const lace = o.lace ?? trim, inf = o.inf ?? 0.013;
  ctx.torsoShell(y0, y1, (x, y, z) => {
    if (z > 0.05 && o.lace !== false && Math.abs(x) < 0.026) return Math.abs(Math.abs(x) - (0.026 * Math.abs(((y * 22) % 2) - 1))) < 0.007 ? lace : tint(color, 0.6);
    return tint(color, 0.86 + 0.26 * Math.max(0, z) / 0.18);
  }, inf, { rough: o.rough ?? 0.42, metal: o.metal ?? 0, neck: o.neck, relax: o.relax, sub: o.sub, coverAt: o.coverAt, even: o.even, open: o.open });
  for (const y of [y0, y1 - 0.012]) ctx.torsoShell(y - (y === y0 ? o.trimDrop ?? 0 : 0), y + 0.012, trim, inf + (o.trimInf ?? 0.007), { ...(o.trimMat ?? { rough: 0.4 }), neck: y === y0 ? 0 : o.neck, band: true, open: o.open });
}

/** Two straps from the top of the bodice up round the neck. */
export function halter(ctx, y, color, r = 0.009) {
  const { B } = ctx, n = B.neckY;
  for (const s of [1, -1]) ctx.add('chest', tube([[s * 0.1, y - 0.01, 0.15], [s * 0.085, (y + n) / 2, 0.115], [s * 0.06, n + 0.01, 0.04], [s * 0.02, n + 0.02, -0.06]], r, r, 12, 6), color, { rough: 0.5 });
}

/** One fine cord: from one cup across the chest, round the back of the neck and across again to the other cup. y = top of the garment (design height). */
export function crossCord(ctx, y, color, r = 0.0035, ax = 0.1) {
  const { P, J } = ctx.real, n = P.length / 3, Y = ctx.mapY(y), yn = J.neck[1] + 0.03, ids = []; for (let i = 0; i < n; i++) if (ctx.armShare(i) < 0.2 && P[i * 3 + 1] > Y - 0.04 && P[i * 3 + 1] < yn + 0.05) ids.push(i);
  const skin = (x, h) => { let z = -9; for (const i of ids) if (Math.abs(P[i * 3] - x) < 0.014 && Math.abs(P[i * 3 + 1] - h) < 0.014) z = Math.max(z, P[i * 3 + 2]); return z; };
  const ring = (h) => ids.filter((i) => Math.abs(P[i * 3 + 1] - h) < 0.014 && Math.abs(P[i * 3]) < 0.09), q0 = ring(yn).map((i) => P[i * 3 + 2]), zc = (Math.max(...q0) + Math.min(...q0)) / 2;
  const neck = (deg) => { const a = deg * Math.PI / 180, h = yn + 0.018 * (Math.abs(deg) - 70) / 110, s = Math.sin(a), c = Math.cos(a); let m = 0; for (const i of ring(h)) m = Math.max(m, P[i * 3] * s + (P[i * 3 + 2] - zc) * c); return [s * (m + r), h, zc + c * (m + r)]; };   // on the outline of the neck; 0 = front
  const run = (sg, up) => { const a = [sg * ax, Y - 0.004, skin(sg * ax, Y - 0.004) + 0.02], b = neck(-sg * 70), o = []; for (let k = 0; k < 14; k++) { const t = k / 14, x = a[0] + (b[0] - a[0]) * t, h = a[1] + (b[1] - a[1]) * t; o.push([x, h, Math.max(a[2] + (b[2] - a[2]) * t, skin(x, h) + r) + up * 2.2 * r * Math.exp(-((x / 0.02) ** 2))]); } return o; };
  const back = []; for (let d = -70; d >= -290; d -= 20) back.push(neck(d < -180 ? d + 360 : d));
  ctx.rig.add('chest', tube([...run(1, 1), ...back, ...run(-1, 0).reverse()], r, r, 160, 8), color, { metal: 0.8, rough: 0.3, outline: 0 });
}

/** One fine cord round the back at height y, from one side edge of a front panel (edge = the panel's `front`) to the other. */
export function backCord(ctx, y, color, edge, r = 0.0035) {
  const { P } = ctx.real, n = P.length / 3, Y = ctx.mapY(y), q = [], K = 72; for (let i = 0; i < n; i++) if (ctx.armShare(i) < 0.2 && Math.abs(P[i * 3 + 1] - Y) < 0.012) q.push(i);
  const zs = q.map((i) => P[i * 3 + 2]), zc = (Math.max(...zs) + Math.min(...zs)) / 2, dir = (a) => [Math.sin(a / K * 2 * Math.PI), Math.cos(a / K * 2 * Math.PI)], sup = [];
  for (let b = 0; b < K; b++) { const [s, c] = dir(b); let m = 0; for (const i of q) m = Math.max(m, P[i * 3] * s + (P[i * 3 + 2] - zc) * c); sup.push(m); }
  const pts = []; for (let a = 0; a <= K; a++) { let m = 9; for (let b = 0; b < K; b++) { const c = Math.cos((a - b) / K * 2 * Math.PI); if (c > 0.2) m = Math.min(m, sup[b] / c); } const [s, c] = dir(a), p = [s * (m + r), Y, zc + c * (m + r)]; if (p[2] < edge + 0.025) pts.push(p); }
  ctx.rig.add('chest', tube(pts, r, r, 120, 8), color, { metal: 0.8, rough: 0.3, outline: 0 });
}

/** Boots up over the knee with a turned cuff. */
export function tallBoots(ctx, color, cuff, from = 0.5) {
  ctx.limbShell('shin', 0, 1, color, 0.013, { rough: 0.38 });
  ctx.limbShell('thigh', from, 1.03, color, 0.013, { rough: 0.38 });
  ctx.limbShell('thigh', from - 0.02, from + 0.05, cuff, 0.021, { rough: 0.45 });
}

/** Fur mantle over one shoulder (s = -1 is the draw arm). */
export function furMantle(ctx, s, color) {
  const { B } = ctx, y = B.shoulderY + 0.045, w = B.shoulderW;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
    const a = (i / 8 - 0.5) * 3.6, d = 0.035 + r * 0.03;
    ctx.add('chest', xf(blade(0.12, 0.045, 0.03, 0.1), [s * (w * 0.72 + Math.cos(a) * d), y - r * 0.012, Math.sin(a) * (d + 0.045)], [Math.PI - Math.sin(a) * 0.7, 0, s * (0.35 + 0.35 * Math.cos(a))]), tint(color, 0.8 + 0.12 * ((i + r) % 3)), { rough: 0.95 });
  }
  ctx.add('chest', xf(ball(0.085, 0.04, 0.095, 12), [s * w * 0.74, y, 0]), color, { rough: 0.95 });
}

/** Braided circlet across the forehead. */
export function circlet(ctx, a, b, k = 0.5) {
  const { B } = ctx, [hx, hy, hz] = ctx.headPos(), R = B.headR;
  ctx.add('head', xf(torus(R * 1.05, R * 0.06, 40, 8), [hx, hy + R * k, hz], [Math.PI / 2 - 0.22, 0, 0]), (x, y, z) => (Math.sin(Math.atan2(x, z) * 26 + y * 90) > 0 ? a : b), { rough: 0.55 });
}
export function armRing(ctx, seg, t, color = GOLD) { ctx.limbShell(seg, t, t + 0.05, color, 0.012, METAL); }

/** Two halves of a top held together over an open front: gold edge piping, eyelets and a criss-cross cord. */
export function laceUp(ctx, color, gap, o = {}) {
  const { P, J } = ctx.real, y1 = J.upperArmL[1] - (o.from ?? 0.15), half = gap + (ctx.wider ?? 0) + 0.013;
  const front = (x, y) => { let z = -9; for (let i = 0; i < P.length / 3; i++) if (Math.abs(P[i * 3] - x) < 0.028 && Math.abs(P[i * 3 + 1] - y) < 0.024 && ctx.armShare(i) < 0.2) z = Math.max(z, P[i * 3 + 2]); return z + 0.024; };
  for (const [hi, lo, n] of o.rows ?? [[0, 0.145, 4], [0.19, 0.225, 1]]) {   // over the bust, then on the midriff below it
    const at = (s, i) => { const y = y1 - hi - (lo - hi) * i / n; return [s * half, y, front(s * half, y)]; };
    for (let i = 0; i < n; i++) for (const s of [1, -1]) {
      const a = at(s, i), b = at(-s, i + 1), m = [0, (a[1] + b[1]) / 2, Math.max(a[2], b[2]) + (s > 0 ? 0.004 : 0.001)];
      ctx.rig.add('chest', tube([a, m, b], 0.0042, 0.0042, 8, 6), color, { rough: 0.6, outline: 0 });
    }
    for (let i = 0; i <= n; i++) for (const s of [1, -1]) ctx.rig.add('chest', xf(torus(0.007, 0.0026, 10, 6), at(s, i), [0, 0, 0]), GOLD, { metal: 0.9, rough: 0.25, outline: 0 });
  }
}

/** Plain bikini held together by fine gold chains: scoop top in two halves with a rounded opening between them (a chain above and one below it), thin shoulder straps,
 *  low briefs with a small front and a covered seat, joined over the hips by a chain. o.open = half the width of the opening. */
export function chainBikini(ctx, color, metal, o = {}) {
  const { P, J } = ctx.real, N = P.length / 3, H = J.hips[1], x = (i) => P[i * 3], y = (i) => P[i * 3 + 1], z = (i) => P[i * 3 + 2], ab = (i) => Math.abs(x(i)), ss = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
  const cloth = { rough: 0.62, relax: 45, sub: 1, even: 0.045, coverAt: 0.004 }, M = { metal: 0.9, rough: 0.22, outline: 0 }, open = o.open ?? 0.036;
  // top
  const lo = H + 0.262, up = H + 0.408, arm = (i) => (0.45 - ctx.armShare(i)) * 0.12, front = (i) => ss((z(i) + 0.05) / 0.17);
  const hi = (i) => H + 0.325 + front(i) * (0.083 + 0.026 * ss((ab(i) - 0.03) / 0.08)), gap = (Y) => open * (0.62 + 0.38 * Math.sqrt(Math.max(0, 1 - ((Y - (lo + up) / 2) / ((up - lo) / 2)) ** 2)));
  ctx.garment([(i) => y(i) - lo, (i) => hi(i) - y(i), (i) => (z(i) > 0 ? ab(i) - gap(y(i)) : 0.1), arm], 0.012, color, { ...cloth, relax: 60, rough: 0.68, open: 1, even: 0, dome: [0.135, 0.37, 0.07] });
  ctx.garment([(i) => ab(i) - 0.1172, (i) => 0.1268 - ab(i), (i) => y(i) - hi(i) + 0.012, arm], 0.011, color, { rough: 0.62, coverAt: 9, outline: 0 });
  for (const Y of [up - 0.012, lo + 0.012]) ctx.cupChain(metal, gap(Y) - 0.004, Y - H, 0.003);
  // briefs: a flat low top edge in front, cut higher at the back
  const low = H - 0.175, tf = H - 0.052, tb = H - 0.012, wf = 0.08, f = (i) => ss((z(i) + 0.03) / 0.09), top = (i) => tb + (tf - tb) * f(i), cut = (i) => 0.92 + ((tf - low) / (wf - 0.035) - 0.92) * f(i), hip = (i) => 0.05 - ctx.armShare(i);
  ctx.garment([(i) => y(i) - low - cut(i) * Math.max(0, ab(i) - 0.035), (i) => top(i) - y(i), hip], 0.009, color, { rough: 0.62, coverAt: 0.002, relax: 12, outline: 0, sub: 1 });
  // hip chains: from the front corners up over the hip bones to the corners of the seat
  const ids = []; for (let i = 0; i < N; i++) if (ctx.armShare(i) < 0.05 && x(i) > 0 && Math.abs(y(i) - H) < 0.12) ids.push(i);
  const zs = ids.map(z), zc = (Math.max(...zs) + Math.min(...zs)) / 2, ang = (i) => Math.atan2(x(i), z(i) - zc);
  const corner = (X, Y, back) => { let b = ids[0], m = 9; for (const i of ids) if ((z(i) < zc) === back) { const d = Math.abs(x(i) - X) + Math.abs(y(i) - Y); if (d < m) { m = d; b = i; } } return ang(b); };
  const a0 = corner(wf - 0.004, tf - 0.004, false), a1 = corner(0.035 + (tb - low) / 0.92 - 0.01, tb - 0.006, true), K = 40, path = [];
  for (let k = 0; k <= K; k++) {
    const t = k / K, a = a0 + (a1 - a0) * t, Y = tf - 0.005 + (tb - tf) * t + 0.075 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.9; let r = 0;
    for (const i of ids) if (Math.abs(y(i) - Y) < 0.013 && Math.abs(ang(i) - a) < 0.13) r = Math.max(r, Math.hypot(x(i), z(i) - zc) * Math.cos(ang(i) - a));
    path.push([a, Y, r]);
  }
  for (let it = 0; it < 4; it++) for (let k = 1; k < K; k++) path[k][2] = Math.max(path[k][2], (path[k - 1][2] + path[k + 1][2]) / 2);
  const pts = path.map(([a, Y, r]) => [Math.sin(a) * (r + 0.006), Y, zc + Math.cos(a) * (r + 0.006)]);
  let left = 0, n = 0; const step = 0.0105;
  for (let k = 0; k < K; k++) {
    const p = pts[k], q = pts[k + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); let s = left;
    for (; s < d; s += step, n++) { const t = s / d, m = p.map((v, e) => v + (q[e] - v) * t), yaw = Math.atan2(-(q[2] - p[2]), q[0] - p[0]), pitch = Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2]));
      for (const sg of [1, -1]) { const g = torus(step * 0.64, 0.0018, 12, 6); g.scale(1, 0.62, 1).rotateX(n % 2 ? 1.25 : 0.25).rotateZ(pitch).rotateY(yaw).translate(...m); if (sg < 0) { g.rotateY(0); g.scale(-1, 1, 1); const ix = g.index.array; for (let c = 0; c < ix.length; c += 3) { const v = ix[c]; ix[c] = ix[c + 1]; ix[c + 1] = v; } g.computeVertexNormals(); } ctx.rig.add('hips', g, metal, M); } }
    left = s - d;
  }
  for (const c of [pts[0], pts[K]]) for (const sg of [1, -1]) ctx.rig.add('hips', ball(0.006, 0.006, 0.006, 10).translate(sg * c[0], c[1], c[2]), metal, M);
}
