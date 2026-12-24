// How riders celebrate next to their bikes. Every gesture is a set of places in metres, seen with the bike on the rider's right:
// where the hands and feet are and how hips, chest and head turn. The solver in rider.js does the joints, so feet stay planted on any body.
const S = Math.sin, C = Math.cos, up = (v) => Math.max(0, v);
/** hip shift [x, y], turns of hips / chest / head, left hand, right hand (0 = on the handlebar), feet [x, z], left hand resting on the hip 0..1 */
const g = (p, hips, chest, head, L, R, fL, fR, rest = 0) => [...p, ...hips, ...chest, ...head, ...L, ...(R || [0, 0, 0]), ...fL, ...fR, rest, R ? 0 : 1];

const F = {   // weight on one leg, hips and shoulders tilt against each other, soft wrists
  cheer: (t) => { const b = Math.abs(S(t * 6)), s = S(t * 6); return g([0.03 * s, 0.014 * b - 0.012], [0, 0.08 * s, 0.07 * s], [-0.09, -0.05 * s, -0.08 * s], [-0.16, 0.12 * s, 0.07 * s], [0.25 + 0.03 * s, 1.84 + 0.05 * b, 0.1], [-0.25 + 0.03 * s, 1.84 + 0.05 * b, 0.1], [0.085, 0.05], [-0.085, -0.03]); },
  wave: (t) => { const s = S(t * 1.7); return g([-0.035 + 0.008 * s, -0.012], [0, -0.06, 0.1], [-0.05, 0.05, -0.13], [-0.05, 0.16 + 0.08 * s, 0.13], [0.4 + 0.075 * S(t * 8.5), 1.74 + 0.012 * C(t * 17), 0.2], 0, [0.075, 0.15], [-0.075, -0.04]); },
  hip: (t) => { const s = S(t * 1.5); return g([-0.05 + 0.012 * s, -0.014], [0, 0.1, 0.12 + 0.015 * s], [-0.07, -0.12, -0.15], [-0.05, 0.14 * S(t * 0.8), 0.1], [0.225, 1.1, 0.02], 0, [0.07, 0.17], [-0.07, -0.05], 1); },
  hair: (t) => { const k = 0.5 + 0.5 * S(t * 2.2 - 1.2); return g([-0.045, -0.012], [0, 0.06, 0.11], [-0.06, 0.02, -0.13], [-0.06, 0.28 - 0.2 * k, 0.16], [0.2 + 0.07 * k, 1.72 - 0.12 * k, -0.01 - 0.07 * k], 0, [0.075, 0.15], [-0.075, -0.04]); },
};
const M = {   // square stance, broad shoulders, short strong moves
  pump: (t) => { const k = up(S(t * 7.4)) ** 0.7, l = 1 - k; return g([0, -0.03 + 0.024 * k], [0, 0.1, 0], [-0.06 - 0.05 * k, 0.16, 0.03 * k], [-0.12 * k, -0.1, 0], [0.3, 1.14 + 0.05 * l, 0.2], [-0.27 - 0.03 * l, 1.5 + 0.4 * k, 0.16], [0.19, 0.06], [-0.19, -0.05]); },
  flex: (t) => { const k = 0.5 + 0.5 * S(t * 3.4); return g([0, -0.024 + 0.006 * k], [0, 0.12 * S(t * 0.9), 0], [-0.13 - 0.03 * k, 0.12 * S(t * 0.9), 0], [-0.03, 0.22 * S(t * 0.9 + 0.5), 0], [0.35 - 0.045 * k, 1.7 - 0.03 * k, 0.05], [-0.35 + 0.045 * k, 1.7 - 0.03 * k, 0.05], [0.2, 0.04], [-0.2, -0.02]); },
  stand: (t) => { const b = S(t * 1.8); return g([0, -0.012 + 0.003 * b], [0, 0.05, 0], [-0.08 - 0.012 * b, 0.04, 0], [-0.03 + 0.05 * up(S(t * 1.3)) ** 6, 0.16 * S(t * 0.7), 0], [0.26, 1.1, 0.05], 0, [0.2, 0.05], [-0.17, -0.03], 1); },
  point: (t) => { const k = up(S(t * 4.2)); return g([0, -0.02], [0, -0.08, 0], [-0.08, -0.1, -0.02], [-0.07, 0.16, 0], [0.34, 1.68 + 0.05 * k, 0.32 + 0.03 * k], 0, [0.2, 0.08], [-0.17, -0.05]); },
};
/** second and third place applaud, then wait by their bikes */
const clap = (f) => (t) => { const k = Math.abs(S(t * 8.5)), w = f ? 0.07 : 0.17; return g([f ? -0.03 : 0, -0.014], [0, 0, f ? 0.07 : 0], [0.02, 0, f ? -0.09 : 0], [0, 0.1 * S(t * 0.9), f ? 0.07 : 0], [0.028 + 0.1 * k, 1.27, 0.31], [-0.028 - 0.1 * k, 1.27, 0.31], [w, f ? 0.12 : 0.04], [-w, -0.03]); };
const PLAN = {
  f: [[1.9, F.cheer], [2.3, F.wave], [2.6, F.hip], [2.4, F.hair]], m: [[1.9, M.pump], [2.5, M.flex], [2.2, M.stand], [1.9, M.point]],
  f2: [[2.8, clap(1)], [2.8, F.hip]], m2: [[2.8, clap(0)], [2.8, M.stand]],
};
/** the gesture at t seconds: 25 numbers, one flowing into the next. The opening is only shown once. */
export function gesture(kind, t) {
  const l = PLAN[kind]; let i = 0, a = t, last = null; while (a > l[i][0]) { a -= l[i][0]; last = l[i]; i++; if (i === l.length) i = 1; }
  const now = l[i][1](a); if (!last || a > 0.45) return now; const was = last[1](last[0] + a), k = a / 0.45, e = k * k * (3 - 2 * k); return now.map((v, j) => was[j] + (v - was[j]) * e);
}
