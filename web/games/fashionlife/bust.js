// The bust slider of the realistic women above their own size. Not a stored step of the mesh stretched in a straight line, but a surface worked out for every
// point of skin and cloth: a rounded, slightly hanging form that grows out of the chest, so it stays round at any size and however few points the mesh has there.
// Cloth keeps its distance to the skin and spans the middle instead of sinking into it.
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const X0 = 0.088, Y0 = 1.6, UP = 0.165, DOWN = 0.135, IN = 0.086, OUT = 0.128, TURN = 1.62, H = 0.005, NX = 46, NY = 80, YB = 1.42;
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
  const Z = heights(P, TRI, skip), at = (x, y) => { const f = Math.min(NX - 1.001, x / H), g = Math.min(NY - 1.001, Math.max(0, (y - YB) / H)), i = Math.floor(f), j = Math.floor(g), a = f - i, b = g - j; return (Z[j * NX + i] * (1 - a) + Z[j * NX + i + 1] * a) * (1 - b) + (Z[(j + 1) * NX + i] * (1 - a) + Z[(j + 1) * NX + i + 1] * a) * b; };
  /** Move of one point for a slider value (own: the value of the plain body) into out; returns how much of the point this form decides, 0..1. */
  return (px, y, z, value, own, cloth, out) => {
    out[0] = out[1] = out[2] = 0; const g = (value - own) / 0.8; if (g <= 0 || y < Y0 - DOWN || y > Y0 + UP) return 0; const s = px < 0 ? -1 : 1, x = Math.abs(px); if (x > X0 + OUT) return 0;
    let a = x < X0 ? (x - X0) / IN : (x - X0 + 0.62 * Math.max(0, 0.155 - z) * ss(X0, X0 + 0.05, x)) / OUT; const e = (y - Y0) / (y > Y0 ? UP : DOWN), mid = cloth && a < 0 ? Math.min(1, -a) : 0; if (mid) a = -0.56 * Math.sin(mid * Math.PI / 2); const u = Math.hypot(a, e); if (u >= 1) return 0;
    const dz = z - at(x, y), w = (1 - ss(0.5, 1, u)) * ss(-0.13, -0.08, dz) * ss(0, 0.22, g); if (w <= 0) return 0;
    const ax = 0.082 + 0.043 * g, ay = 0.09 + 0.05 * g, az = 0.095 + 0.078 * g, cx = Math.max(X0, ax + 0.004), cy = Y0 - 0.004 - 0.04 * g, cz = 0.105 + 0.02 * g, f = TURN * u, sn = u > 1e-5 ? Math.sin(f) / u : TURN, U = a * sn, V = e * sn, W = Math.cos(f);
    let nx = U / ax * (1 - mid * mid), ny = V / ay, nz = W / az; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; const off = cloth ? Math.max(0.004, 0.0125 + 0.3 * (dz - 0.0125)) : Math.max(-0.01, dz);   // cloth lies evenly on the new form: its old distance, kept whole, would push it out below as a frill and ripple it
    let qx = cx + ax * U + nx * off; if (mid) { qx -= mid ** 4 * (cx - ax * Math.sin(TURN * 0.56)); } if (!cloth) qx = Math.max(0.001, qx);
    out[0] = s * (qx - x) * w; out[1] = (cy + ay * V + ny * off - y) * w; out[2] = (cz + az * W + nz * off - z) * w; return w;
  };
}
