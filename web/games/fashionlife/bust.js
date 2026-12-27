// The bust slider of the realistic women above their own size. Not a stored step of the mesh stretched in a straight line, but a surface worked out for every
// point of skin and cloth: a rounded, supported form that grows out of the chest, so it stays round at any size and however few points the mesh has there.
// Cloth keeps its distance to the skin and spans the middle instead of sinking into it.
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const X0 = 0.088, Y0 = 1.6, UP = 0.165, DOWN = 0.135, IN = 0.086, OUT = 0.128, H = 0.005, NX = 46, NY = 96, YB = 1.34;
// below the middle the form turns with the ribs (RIB)
const RIB = 0.2;
/** Depth of the plain chest seen from the front, evened out: P skin points, TRI triangles. */
function heights(P, TRI, skip) {
  const z = new Float32Array(NX * NY).fill(-9);
  for (let t = 0; t < TRI.length; t += 3) {
    const a = TRI[t], b = TRI[t + 1], c = TRI[t + 2]; if (skip(a) || skip(b) || skip(c)) continue; const v = [a, b, c].map((i) => [P[i * 3] / H, (P[i * 3 + 1] - YB) / H, P[i * 3 + 2]]); if (v.every((p) => p[1] < 0) || v.every((p) => p[1] > NY) || v.every((p) => p[2] < 0)) continue;
    const d = (v[1][1] - v[2][1]) * (v[0][0] - v[2][0]) + (v[2][0] - v[1][0]) * (v[0][1] - v[2][1]); if (Math.abs(d) < 1e-9) continue;
    for (let i = Math.max(0, Math.floor(Math.min(...v.map((p) => p[0])))); i <= Math.min(NX - 1, Math.ceil(Math.max(...v.map((p) => p[0])))); i++) for (let j = Math.max(0, Math.floor(Math.min(...v.map((p) => p[1])))); j <= Math.min(NY - 1, Math.ceil(Math.max(...v.map((p) => p[1])))); j++) {
      const e = ((v[1][1] - v[2][1]) * (i - v[2][0]) + (v[2][0] - v[1][0]) * (j - v[2][1])) / d, f = ((v[2][1] - v[0][1]) * (i - v[2][0]) + (v[0][0] - v[2][0]) * (j - v[2][1])) / d; if (e < -0.01 || f < -0.01 || e + f > 1.01) continue; z[j * NX + i] = Math.max(z[j * NX + i], e * v[0][2] + f * v[1][2] + (1 - e - f) * v[2][2]);
    }
  }
  for (let j = 0; j < NY; j++) for (let i = 1; i < NX; i++) if (z[j * NX + i] < -1) z[j * NX + i] = z[j * NX + i - 1];
  for (let k = 0; k < 3; k++) { const q = z.slice(); for (let j = 1; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const l = i ? i - 1 : 1; z[j * NX + i] = (q[j * NX + i] * 2 + q[j * NX + l] + q[j * NX + i + 1] + q[(j - 1) * NX + i] + q[(j + 1) * NX + i]) / 6; } }
  return z;
}
/** How far a layer lies off the breast: evened out, the order of the layers stays; laces and knots keep their own height (dm: the mean depth around the point, own1: how much of its own height a point keeps). */
const layer = (d) => d < 0.007 ? 0.005 + 0.002 * Math.exp((d - 0.007) / 0.006) : 0.007 + 0.0095 * (1 - Math.exp((0.007 - d) / 0.0095));
// ---- The body the breasts are: two full drops, each an egg turned a little outwards and, the longer it is, downwards, grown together with the rib cage by a soft fold.
// It has one distance for every place in space, so whatever is laid on it is round from every side; nothing is stretched from an edge to a tip.
const _p = [0, 0, 0], _n = [0, 0, 0], T0 = 1.34, TH = 0.05, FRONT = [0.127, 0.12, 0.117, 0.12, 0.124, 0.128, 0.128, 0.122, 0.108, 0.08, 0.055], HALF = [0.174, 0.15, 0.129, 0.128, 0.137, 0.149, 0.157, 0.159, 0.158, 0.165, 0.165], ZC = 0.015;   // the plain rib cage from y = T0 up in steps of TH: its front and half its width
const row = (l, y) => { const f = Math.min(l.length - 1.001, Math.max(0, (y - T0) / TH)), i = Math.floor(f), t = f - i, a = l[Math.max(0, i - 1)], b = l[i], c = l[i + 1], d = l[Math.min(l.length - 1, i + 2)]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
const join = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k / 4; };
export const chest = (x, y, z) => { const a = row(HALF, y), b = row(FRONT, y) - ZC, q = z - ZC, u = Math.abs(x / a), v = Math.abs(q / b), ur = u * Math.sqrt(u), vr = v * Math.sqrt(v), k = (ur * u + vr * v) ** 0.4; return k < 0.05 ? -b : (k - 1) * k * Math.sqrt(k) / Math.hypot(ur / a, vr / b); };   // a little squarer than an ellipse, as ribs are
let last = null, lastG = NaN, lastD = NaN;
function solid(g, drop) {
  if (g === lastG && drop === lastD) return last; lastG = g; lastD = drop;
  // Blend in the wider C profile above the base shape. Keep reductions
  // unchanged and use the same surface for skin, fabric and normals.
  const c = ss(0, 1.9, g);
  const p = Math.max(0, g), long = drop * Math.min(1, p / 0.9), far = Math.max(0, g - 1.375), yaw = 0.06 + (0.12 - 0.065 * c) * p + 0.06 * long, tilt = 0.04 + 0.05 * p + (0.3 - 0.062 * c) * long;
  const ax = 0.08 + (0.031 + 0.018 * c) * g, low = 0.083 + (0.035 + 0.008 * c) * g, high = 0.092 + 0.04 * g - 0.022 * far + 0.03 * long, az = 0.094 + (0.074 + 0.007 * c) * g, rear = 0.074 + (0.022 + 0.029 * c) * g, cy = Y0 - 0.004 + 0.006 * g - 0.05 * long, cz = 0.104 + 0.022 * g;
  const cw = Math.cos(yaw), sw = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt), gap = 0.005 + 0.004 * ss(0, 1, p) + 0.004 * long, cx = Math.hypot(ax * cw, az * sw) + gap;   // the line between them stays open at any size
  // axes: X outwards, Y up, Z to the tip
  const X = [cw, 0, -sw], Z = [sw * ct, -st, cw * ct], Y = [sw * st, ct, cw * st];
  const egg = (x, y, z) => { const a = x - cx, b = y - cy, c = z - cz, u = a * X[0] + c * X[2], v = a * Y[0] + b * Y[1] + c * Y[2], w = a * Z[0] + b * Z[1] + c * Z[2], h = v > 0 ? high : low, l = w > 0 ? az : rear, k0 = Math.hypot(u / ax, v / h, w / l), k1 = Math.hypot(u / (ax * ax), v / (h * h), w / (l * l)); return k1 < 1e-6 ? -ax : k0 * (k0 - 1) / k1; };
  const dist = (x, y, z, bridge) => { let d = egg(x, y, z); if (x < 0.12) d = join(d, egg(-x, y, z), bridge); return join(d, chest(x, y, z), 0.024 + 0.055 * ss(-0.03, 0.1, y - cy) + 0.05 * ss(cx - 0.02, cx + 0.07, x) * ss(-0.13, -0.02, y - cy)); };
  const E = 0.0012, up = (q, bridge) => { const [x, y, z] = q; let a = dist(x + E, y - E, z - E, bridge), b = dist(x - E, y - E, z + E, bridge), c = dist(x - E, y + E, z - E, bridge), d = dist(x + E, y + E, z + E, bridge); _n[0] = a - b - c + d; _n[1] = c + d - a - b; _n[2] = b + d - a - c; const l = Math.hypot(_n[0], _n[1], _n[2]) || 1; _n[0] /= l; _n[1] /= l; _n[2] /= l; return (a + b + c + d) / 4; };
  const land = (q, level, firm, bridge) => { if (firm <= 0) return; const x = q[0], y = q[1], z = q[2]; for (let i = 0; i < 5; i++) { const d = Math.min(0.03, Math.max(-0.03, level - up(q, bridge))); q[0] = Math.max(0, q[0] + d * _n[0]); q[1] += d * _n[1]; q[2] += d * _n[2]; if (Math.abs(d) < 2e-4) break; } q[0] = x + (q[0] - x) * firm; q[1] = y + (q[1] - y) * firm; q[2] = z + (q[2] - z) * firm; };
  const out = (a, b, c, q) => { const u = a * ax, v = b * (b > 0 ? high : low), w = c * (c > 0 ? az : rear); q[0] = cx + u * X[0] + v * Y[0] + w * Z[0]; q[1] = cy + v * Y[1] + w * Z[1]; q[2] = cz + u * X[2] + v * Y[2] + w * Z[2]; };
  return (last = { land, up, out, chest });
}
export function bustOf(P, TRI, skip) {
  const Z = heights(P, TRI, skip);
  const read = (Z) => (x, y) => { const f = Math.min(NX - 1.001, x / H), g = Math.min(NY - 1.001, Math.max(0, (y - YB) / H)), i = Math.floor(f), j = Math.floor(g), a = f - i, b = g - j; return (Z[j * NX + i] * (1 - a) + Z[j * NX + i + 1] * a) * (1 - b) + (Z[(j + 1) * NX + i] * (1 - a) + Z[(j + 1) * NX + i + 1] * a) * b; };
  const at = read(Z);
  /** Move of one point for a slider value (own: the value of the plain body) into out[0..2]; out[3], out[4]: the level it lies on and how firmly, see land(); out[5]: for cloth, the least level that keeps it over the skin. Returns how much of the point this form decides, 0..1. */
  const on = () => 1, move = (px, y, z, value, own, cloth, out, drop = 0, sx = px, sy = y, sz = z, dm = NaN, lift = 0, own1 = 1, normal = null, offset = 0, fitted = false) => {
    out[0] = out[1] = out[2] = out[3] = out[4] = out[5] = 0; const g = Math.max(-0.375, (value - own) / 0.8), S = solid(g, drop), full = ss(0, 1.2, g), far = Math.max(0, g - 1.375), up = UP + 0.045 * drop + 0.02 * full + 0.02 * far, down = DOWN + 0.03 * drop + 0.012 * full + 0.02 * far, side = OUT + 0.045 * full + 0.02 * far, mid0 = Y0 - 0.045 * drop;
    if (y < mid0 - down || y > mid0 + up) return 0; const s = px < 0 ? -1 : 1, x = Math.abs(px); if (x > X0 + side) return 0;
    const xf = Math.max(0, s * sx), yf = sy, zf = sz;   // its place with the folds of the cloth smoothed out
    const e = (yf - mid0) / (yf > mid0 ? up : down); let a = xf < X0 ? (xf - X0) / IN : (xf - X0 + (0.62 - RIB * ss(0, 0.6, -e)) * Math.max(0, 0.155 - zf) * ss(X0, X0 + 0.05, xf)) / side;
    // cloth spans the middle; stretch knits follow the cup further inward first
    const mid = cloth && a < 0 ? Math.min(1, -a) : 0, snug = cloth && fitted, DIP = snug ? 0.86 : 0.8; if (mid) a = snug ? -mid * (1 - (1 - DIP) * mid ** 3) : -DIP * Math.sin(mid * Math.PI / 2);
    const u = Math.hypot(a, e); if (u >= 1) return 0; const w = ss(0, 0.4, Math.abs(g)) * ss(-0.06, 0.01, zf) * (1 - ss(1.67, 1.78, yf) * ss(0.09, 0.165, xf)); if (w <= 0) return 0;   // the arm hole and its strap keep their place
    // where on the round: the point keeps its direction from the tip and wanders back past the widest part, so the far side is as round as the front
    const f = u * (1.72 + 0.34 * ss(0.2, 1, u)), sn = u > 1e-5 ? Math.sin(f) / u : 1.72, V = e * sn; S.out(a * sn, V, Math.cos(f), _p);
    const back = ss(0.7, 1, u); let qx = _p[0] * (1 - mid ** 4); qx += (xf - qx) * back; let qy = _p[1] + (yf - _p[1]) * back, qz = _p[2] + (zf - _p[2]) * back;
    // how far off the skin: cloth lies evenly on the new form; at the edge everything finds back to where it was on the plain body
    const dz = z - at(x, y), near = layer(dm === dm ? dm : dz) + (dm === dm ? own1 * Math.min(0.012, Math.max(-0.004, dz - dm)) : 0) + lift, off = !cloth ? 0 : snug ? Math.max(0.0035, 0.0055 + 0.32 * (near - 0.0125)) : Math.max(0.004, 0.0125 + 0.3 * (near - 0.0125));
    const was = Math.min(0.03, Math.max(-0.03, S.chest(xf, yf, zf))), level = Math.max(off + (was - off) * ss(0.62, 1, u), cloth ? 0.017 * ss(0.45, 0.7, u) * ss(0.1, 0.4, -e) + 0.012 * ss(0.35, 0.6, u) * ss(0, 0.3, e) : -1), firm = 1 - ss(0.9, 1, u), bridge = cloth ? (snug ? 0.026 : 0.034) : 0.02;
    _p[0] = qx; _p[1] = qy; _p[2] = qz; S.land(_p, level, firm, bridge); if (_p[0] < 0.0008) _p[0] = Math.min(xf, 0.0008);
    if (normal) { const k = firm * w * (1 - ss(0.7, 0.95, u)); S.up(_p, bridge); normal[offset] = s * _n[0] * k; normal[offset + 1] = _n[1] * k; normal[offset + 2] = _n[2] * k; }
    out[0] = (s * _p[0] - px) * w; out[1] = (_p[1] - y) * w; out[2] = (_p[2] - z) * w; out[3] = level; out[4] = firm * w; out[5] = cloth ? Math.max(0, Math.min(0.03, S.chest(x, y, at(x, y)))) * ss(0.62, 1, u) + 0.0065 * (1 - ss(0.8, 1, u)) : 0; return w * (1 - ss(0.78, 1, u));
  };
  /** Put a point that was smoothed since back on its level. */
  move.land = (p, value, own, drop, level, firm, cloth, fitted) => { const s = p[0] < 0 ? -1 : 1; _p[0] = Math.abs(p[0]); _p[1] = p[1]; _p[2] = p[2]; solid(Math.max(-0.375, (value - own) / 0.8), drop).land(_p, level, firm, cloth ? (fitted ? 0.026 : 0.034) : 0.02); p[0] = s * _p[0]; p[1] = _p[1]; p[2] = _p[2]; };
  move.up = (p, value, own, drop, fitted) => { const s = p[0] < 0 ? -1 : 1; _p[0] = Math.abs(p[0]); _p[1] = p[1]; _p[2] = p[2]; solid(Math.max(-0.375, (value - own) / 0.8), drop).up(_p, fitted ? 0.026 : 0.034); return [s * _n[0], _n[1], _n[2]]; };
  move.chest = (x, y, z) => chest(Math.abs(x), y, z);
  move.depth = (x, y, z) => z - at(Math.abs(x), y);
  move.on = (value, own) => on((value - own) / 0.8); return move;
}
