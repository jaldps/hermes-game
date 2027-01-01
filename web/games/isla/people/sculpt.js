// Figure and face beyond the baked steps: smooth pushes and stretches around landmarks of the body (joints, eyes, lips), each fading out with distance,
// so nothing tears and eyes, lashes, clothes and hair stay where they belong. Every amount is 0 for the rider as first met.
import { scalp } from './base/realbody.js';

const { N, KIND, LIP, headW, armW, NO, NL } = scalp;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, bell = (...d) => Math.exp(-d.reduce((s, v) => s + v * v, 0));
/** arm share of each point, evened out: no step at the armpit */
const arm = (() => { let a = armW.slice(); for (let k = 0; k < 10; k++) { const b = a.slice(); for (let i = 0; i < N; i++) { let s = 0; for (let e = NO[i]; e < NO[i + 1]; e++) s += a[NL[e]]; b[i] = (a[i] + s / Math.max(1, NO[i + 1] - NO[i])) / 2; } a = b; } return a; })();
/** keeps the two sides of the body apart: a point that would cross the middle stops just before it */
const apart = (x, m = 0.003, r = 0.01) => (x < m + r ? m + r * Math.exp((x - m - r) / r) : x);

/** a: amounts of shape.js (sculpt), tips: the middle of each side of the chest */
export function figure(P, J, a, tips) {
  const yH = J.hips[1], yW = J.chest[1] + 0.02, yS = J.upperArmL[1], T = J.thighL, K = J.shinL, A = J.footL, U = J.upperArmL, HA = J.handL, out = Math.max(0, a.thighs ?? 0) * 0.05 + Math.max(0, a.hips ?? 0) * 0.04, dx = a.shoulders ?? 0;
  const gap = 0.003 + 0.01 * Math.min(1, out / 0.02), c0 = tips && a.bust ? tips.map((t) => [P[t * 3], P[t * 3 + 1], P[t * 3 + 2]]) : null;
  for (let i = 0; i < N; i++) {
    if (KIND[i] !== 1 || headW[i] > 0.9) continue;
    const q = i * 3, s = P[q] < 0 ? -1 : 1; let x = Math.abs(P[q]), y = P[q + 1], z = P[q + 2]; const w = arm[i], body = 1 - sm(0.15, 0.6, w);
    if (body > 0 && y > K[1] + 0.1) {
      if (a.chest) { const g = body * bell((y - yS + 0.13) / 0.15); x *= 1 + a.chest * 0.75 * g; z += (z + 0.02) * a.chest * (z > 0 ? 1.15 : 0.7) * g; }
      if (a.waist) { const g = body * bell((y - yW) / (a.waist > 0 ? 0.13 : 0.1)); x *= 1 + a.waist * g; z += (z + 0.015) * a.waist * (z > 0 && a.waist > 0 ? 1.5 : 0.75) * g; }
      if (a.hips) { const d = y - yH + 0.06, g = body * bell(d / (d > 0 ? 0.13 : 0.3)); x *= 1 + a.hips * g * sm(0, 0.1, x); z += (z + 0.01) * a.hips * 0.25 * g; }
      if (a.glutes) { const g = body * sm(0.03, -0.05, z) * bell((x - 0.08) / 0.085, (y - yH + 0.02) / 0.1); z -= a.glutes * g; y += a.glutes * 0.2 * g; x += a.glutes * 0.1 * g * sm(0.03, 0.14, x); }
      if (c0) { const c = c0[s > 0 ? 0 : 1], X = x - Math.abs(c[0]), Yy = y - c[1], Zz = z - c[2] + 0.075, d = Math.hypot(X, Yy, Zz) || 1, g = body * bell(X / 0.085, Yy / 0.085) * sm(-0.02, 0.07, z), k = a.bust * g; x = apart(x + k * 0.85 * X / d, 0.002, 0.012); y += k * (0.85 * Yy / d + 0.1); z += k * 1.15 * Math.max(0, Zz / d); }
    }
    if (w < 0.5 && y < T[1] + 0.1) {
      if (a.thighs && y > K[1] - 0.03) { const t = (T[1] - y) / (T[1] - K[1]), g = a.thighs * sm(-0.12, 0.16, t) * sm(1.04, 0.62, t); x += (x - T[0]) * g; z += (z - T[2] - 0.005) * g; }
      if (a.calves && y < K[1] + 0.05) { const t = (K[1] - y) / (K[1] - A[1]), g = a.calves * (sm(-0.1, 0.3, t) * sm(1, 0.3, t) + 0.35 * sm(0.3, 0.6, t) * sm(1.02, 0.85, t)); x += (x - K[0]) * g; z += (z + 0.012) * g * (z < 0 ? 1.15 : 0.7); }
      if (out) x += out * sm(T[1] + 0.09, T[1] - 0.1, y) * sm(0, 0.05, x); if (y > K[1] - 0.2) x = Math.abs(P[q]) < 0.0015 ? Math.abs(P[q]) : apart(x, gap);
    }
    if (w > 0.02) {
      if (a.arms) { const t = (U[1] - y) / (U[1] - HA[1]), g = a.arms * w * sm(-0.06, 0.2, t) * sm(1, 0.72, t) * (1 - 0.3 * bell((t - 0.53) / 0.09)); x += (x - U[0]) * g; z += (z - U[2]) * g; }
    }
    if (dx) x += dx * Math.max(w, body * sm(0.03, U[0], x) * sm(yS - 0.2, yS - 0.03, y) * sm(yS + 0.12, yS + 0.02, y));
    P[q] = s * x; P[q + 1] = y; P[q + 2] = z;
  }
  const move = (k, d) => { if (J[k + 'L'] && d) { J[k + 'L'][0] += d; J[k + 'R'][0] -= d; } };
  for (const k of ['upperArm', 'foreArm', 'hand', 'palm', 'tip1', 'tip2', 'tip3', 'tip4', 'tip5']) move(k, dx); for (const k of ['thigh', 'shin', 'foot']) move(k, out);
}

/** s: slider values. Returns what the shader has to know: how much bigger the eyes are and how far the brows moved. */
export function features(P, J, s) {
  const v = (k) => (s[k] - 0.5) * 2, E = J.eyeL, a = { w: v('faceW'), jaw: v('jaw'), chin: v('chin'), ck: v('cheek'), n: v('nose'), nw: v('noseW'), e: v('eyes'), b: v('brow'), mw: v('mouthW'), u: v('lipU'), l: v('lipL') }; if (!Object.values(a).some((x) => x)) return { eye: 1, brow: 0 };
  // landmarks: middle and corner of the mouth, where the lips meet, the tip and wings of the nose, the lowest point of the chin
  let mx = 0, my = 0, mz = -9, n = 0, ny = 0, nz = -9, cy = 9; for (let i = 0; i < N; i++) if (LIP[i] > 120) { const x = Math.abs(P[i * 3]); if (x > mx) { mx = x; my = P[i * 3 + 1]; } mz = Math.max(mz, P[i * 3 + 2]); n++; }
  for (let i = 0; i < N; i++) if (KIND[i] === 1 && headW[i] > 0.5 && Math.abs(P[i * 3]) < 0.012) { const y = P[i * 3 + 1], z = P[i * 3 + 2]; if (y > my + 0.012 && y < E[1] - 0.008 && z > nz) { nz = z; ny = y; } if (z > mz - 0.035 && y < cy && y > my - 0.07) cy = y; }
  const eye = a.e > 0 ? 1 + 0.32 * a.e : 1 + 0.2 * a.e, brow = 0.0095 * a.b, kw = a.w * (a.w > 0 ? 0.16 : 0.12), zf = E[2];
  for (let i = 0; i < N; i++) {
    if (headW[i] < 0.02) continue; const q = i * 3, h = sm(0.02, 0.6, headW[i]), sg = P[q] < 0 ? -1 : 1; let x = Math.abs(P[q]), y = P[q + 1], z = P[q + 2]; const x0 = x, y0 = y, z0 = z, skin = KIND[i] === 1, front = sm(zf - 0.075, zf - 0.01, z);
    // eyes: lids, lashes and ball grow together around the middle of the eye
    if (a.e) { const d = Math.hypot((x0 - E[0]) / 1.25, y0 - E[1]), g = skin ? sm(0.034, 0.013, d) * sm(zf - 0.05, zf - 0.02, z) : 1, k = (eye - 1) * g; x += (x0 - E[0]) * k; y += (y0 - E[1]) * k; if (!skin) z += (z0 - E[2]) * k; else z += (eye - 1) * 0.012 * g; }
    if (skin) {
      if (a.w) { const g = h * sm(E[1] + 0.09, E[1] + 0.02, y0) * sm(cy - 0.05, cy + 0.02, y0) * sm(0.02, 0.06, x0); x += x0 * kw * g; }
      if (a.jaw) { const g = h * bell((y0 - (my - 0.012)) / 0.032) * sm(0.022, 0.06, x0) * sm(zf - 0.14, zf - 0.07, z0); x += a.jaw * 0.0125 * g; y -= Math.max(0, a.jaw) * 0.006 * g; }
      if (a.chin) { const g = h * bell((y0 - cy - 0.006) / 0.024, x0 / 0.03) * front; y -= a.chin * 0.0105 * g; z += a.chin * 0.0095 * g; }
      if (a.ck) { const g = front * bell((x0 - E[0] - 0.02) / 0.022, (y0 - E[1] + 0.03) / 0.019); x += a.ck * 0.0095 * g; z += a.ck * 0.009 * g; const d = bell((x0 - E[0] - 0.012) / 0.02, (y0 - my - 0.006) / 0.018) * front; z -= Math.max(0, a.ck) * 0.0075 * d; x -= Math.max(0, a.ck) * 0.0045 * d; }
      if (a.n || a.nw) { const g = sm(E[1] + 0.006, E[1] - 0.016, y0) * sm(my + 0.007, ny - 0.008, y0) * sm(0.046, 0.015, x0) * front, k = a.n * (a.n > 0 ? 0.42 : 0.22); z += (z0 - (nz - 0.03)) * k * 0.55 * g; y += (y0 - ny - 0.008) * k * 0.55 * g; x += x0 * (k * 0.55 + a.nw * (a.nw > 0 ? 0.42 : 0.24)) * g * sm(ny + 0.03, ny + 0.008, y0) + x0 * a.nw * 0.16 * g; }
      if (a.b) { const g = bell((y0 - E[1] - 0.027) / 0.0115, (x0 - E[0]) / 0.04) * front; y += brow * g; z -= a.b * 0.0014 * g; }
      if (a.mw || a.u || a.l) {
        const X = x0 / (mx || 1), g = bell((y0 - my) / 0.017) * sm(1.9, 1.05, X) * front; if (a.mw) { x += x0 * a.mw * (a.mw > 0 ? 0.34 : 0.26) * g; z -= Math.max(0, a.mw) * 0.004 * g * sm(0.5, 1, X); }
        const c = Math.cos(Math.min(1, X / 1.12) * Math.PI / 2), up = y0 - my; if (a.u) { const t = bell((up - 0.0048) / 0.0052) * sm(-0.0012, 0.0016, up) * c * front; y += a.u * (a.u > 0 ? 0.0075 : 0.0028) * t; z += a.u * (a.u > 0 ? 0.0085 : 0.0035) * t; } if (a.l) { const t = bell((up + 0.0062) / 0.006) * sm(0.0012, -0.0016, up) * c * front; y -= a.l * (a.l > 0 ? 0.0078 : 0.003) * t; z += a.l * (a.l > 0 ? 0.0088 : 0.0038) * t; }
      }
    }
    P[q] = sg * x; P[q + 1] = y; P[q + 2] = z;
  }
  return { eye, brow };
}
