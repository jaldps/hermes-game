// The bust slider of the realistic women above their own size. Not a stored step of the mesh stretched in a straight line, but a surface worked out for every
// point of skin and cloth: a rounded, supported form that grows out of the chest, so it stays round at any size and however few points the mesh has there.
// Cloth keeps its distance to the skin and spans the middle instead of sinking into it.
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const X0 = 0.088, Y0 = 1.6, UP = 0.165, DOWN = 0.135, IN = 0.086, OUT = 0.128, TURN = 1.62, H = 0.005, NX = 46, NY = 96, YB = 1.34;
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
export function bustOf(P, TRI, skip) {
  const Z = heights(P, TRI, skip);
  const read = (Z) => (x, y) => { const f = Math.min(NX - 1.001, x / H), g = Math.min(NY - 1.001, Math.max(0, (y - YB) / H)), i = Math.floor(f), j = Math.floor(g), a = f - i, b = g - j; return (Z[j * NX + i] * (1 - a) + Z[j * NX + i + 1] * a) * (1 - b) + (Z[(j + 1) * NX + i] * (1 - a) + Z[(j + 1) * NX + i + 1] * a) * b; };
  const at = read(Z);
  /** Move of one point for a slider value (own: the value of the plain body) into out; returns how much of the point this form decides, 0..1. */
  const grown = (g, drop) => Math.max(Math.min(1, drop), ss(0.45, 1, g)), move = (px, y, z, value, own, cloth, out, drop = 0, sx = px, sy = y, sz = z) => {
    const mid0 = Y0 - 0.045 * drop, up = UP + 0.045 * drop, down = DOWN + 0.03 * drop; out[0] = out[1] = out[2] = 0; const g = (value - own) / 0.8; if (g <= 0 || y < mid0 - down || y > mid0 + up) return 0; const s = px < 0 ? -1 : 1, x = Math.abs(px); if (x > X0 + OUT) return 0;
    // The two never cross or press flat against each other: past a certain size they only grow outwards, forwards and down, and the line between them stays.
    // big: every large bust is smooth, in any garment; side: and carries part of its volume outwards, so it shows a little past the back.
    const big = grown(g, drop), side = Math.max(drop * Math.min(1, g), 0.7 * ss(0.6, 1.3, g));
    const q0 = at(x, y); const xf = Math.max(0, x + (s * sx - x) * big), yf = y + (sy - y) * big, zf = z + (sz - z) * big;   // s*: its place with the fold smoothed out
    let a = xf < X0 ? (xf - X0) / IN : (xf - X0 + 0.62 * Math.max(0, 0.155 - zf) * ss(X0, X0 + 0.05, xf)) / OUT; const e = (yf - mid0) / (yf > mid0 ? up : down), mid = cloth && a < 0 ? Math.min(1, -a) : 0; const DIP = 0.41 + 0.23 * big; if (mid) a = -DIP * Math.sin(mid * Math.PI / 2); const u = Math.hypot(a, e); if (u >= 1) return 0;
    const dz = z - q0, w = (1 - ss(0.5 + 0.05 * big, 1, u)) * (ss(-0.13, -0.08, dz) * (1 - big) + ss(-0.035, 0.055, zf) * big) * ss(0, 0.22, g); if (w <= 0) return 0;
    const wide = side * ss(0, 0.5, a), cx = X0 + 0.012 * g + 0.012 * side, ax = a < 0 ? 0.082 + 0.031 * g + (Math.min(0.082 + 0.031 * g, cx - 0.007) - 0.082 - 0.031 * g) * big : 0.082 + 0.031 * g + 0.034 * wide, long = drop * Math.min(1, g), hi = ss(0, 0.75, e), ay = 0.086 + 0.032 * g + (0.02 + 0.075 * hi) * long, az = 0.095 + 0.076 * g, cy = Y0 + 0.009 * g - 0.092 * long, cz = 0.105 + 0.027 * g, f = TURN * u, sn = u > 1e-5 ? Math.sin(f) / u : TURN, U = a * sn, V = e * sn, W0 = Math.cos(f), W = W0 + (0.5 + 0.5 * Math.cos(Math.PI * u) - W0) * long * hi;
    let nx = U / ax * (1 - mid * mid), ny = V / ay, nz = W / az; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; const near = dz + (Math.min(0.016, Math.max(0.006, dz)) - dz) * big, off = cloth ? Math.max(0.004, 0.0125 + 0.3 * (near - 0.0125)) : Math.max(-0.01, dz) * (1 - big);   // cloth lies evenly on the new form: its old distance, kept whole, would push it out below as a frill and ripple it
    let qx = cx + ax * U + nx * off; if (mid) { qx -= mid ** 4 * (cx - ax * Math.sin(TURN * DIP)); } if (!cloth) qx = Math.max(0.001, qx);
    // Limit tangential stretch at the attachment. Large sizes otherwise fold
    // the lower edge of a fitted shirt back across the next row of vertices.
    // A long bust hangs like a drop: a long soft slope above (ay), its foremost point low (cy) and a tight round curve below it. No flat stretch anywhere.
    const support = 1 - (0.57 - 0.2 * long) * ss(0.15, 0.75, u);
    const t = Math.min(1, w * 4), kx = w * (support + (1 - support) * 0.85 * wide), bx = (xf - x) * t, by = (yf - y) * t, bz = (zf - z) * t;
    out[0] = s * (bx + (qx - x - bx) * kx) + s * (cloth ? 0.007 : -0.012) * wide * (1 - ss(0.88, 1, u)); out[1] = by + (cy + ay * V + ny * off - y - by) * w * support; out[2] = bz + (cz + az * W + nz * off - z - bz) * w + (cloth ? 0.011 : -0.009) * long * ss(0.05, 0.35, e) * (1 - ss(0.82, 1, u)); return w;   // above, straps and neckline lie clear of the skin
  };
  move.big = (value, own, drop = 0) => (value > own ? grown((value - own) / 0.8, drop) : 0); return move;
}
