// How riders celebrate next to their bikes, and how they stand in the menu. Every gesture is a set of places in metres, seen with the bike on the rider's right:
// where the hands and feet are and how hips, chest and head turn. The solver in rider.js does the joints, so feet stay planted and hands stay outside any body.
const S = Math.sin, C = Math.cos, up = (v) => Math.max(0, v), PI = Math.PI;
const e01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, lp = (a, b, t) => a + (b - a) * t, mixv = (a, b, t) => a.map((v, i) => lp(v, b[i], t));
/** the numbers of a pose, in order. hip: shift [x, y, z]; hips / chest / head: turns; L, R: hands; fL, fR: feet [x, z]; rest / restR: that hand lies on the hip; hold: right hand on the handlebar;
    up*: foot off the ground; turn: the whole rider about the vertical; tw*: turn of a foot against the body; sign: V with the left hand; palm / palmR: open hand upright, palm to the front; cross: folded arms; lean: hips against the bike; heel*: heel off the ground; self: open hand upright with the palm to the face, give: and then held out, palm up */
const KEYS = ['x', 'y', 'hx', 'hy', 'hz', 'cx', 'cy', 'cz', 'ax', 'ay', 'az', 'lx', 'ly', 'lz', 'rx', 'ry', 'rz', 'flx', 'flz', 'frx', 'frz', 'rest', 'hold', 'z', 'upL', 'upR', 'turn', 'twL', 'twR', 'sign', 'palm', 'palmR', 'cross', 'lean', 'heelL', 'heelR', 'restR', 'self', 'give'];
export const AT = Object.fromEntries(KEYS.map((k, i) => [k, i]));
const pose = (o) => { const hip = o.hip ?? [0, 0], R = o.R ?? [-0.3, 0.84, 0.06], L = o.L ?? [0.3, 0.84, 0.06]; return [hip[0], hip[1], ...(o.hips ?? [0, 0, 0]), ...(o.chest ?? [0, 0, 0]), ...(o.head ?? [0, 0, 0]), ...L, ...R, ...(o.fL ?? [0.09, 0.06]), ...(o.fR ?? [-0.09, -0.02]), o.rest ?? 0, o.hold ?? (o.R || o.restR ? 0 : 1), hip[2] ?? 0, o.upL ?? 0, o.upR ?? 0, o.turn ?? 0, o.twL ?? 0, o.twR ?? 0, o.sign ?? 0, o.palm ?? 0, o.palmR ?? 0, o.cross ?? 0, o.lean ?? 0, o.heelL ?? 0, o.heelR ?? 0, o.restR ?? 0, o.self ?? 0, o.give ?? 0]; };
const HIP = [0.225, 1.1, 0.02], HIPR = [-0.225, 1.1, 0.02];

/** side step and close, left and right, four beats a round: where the feet, the weight and the free leg are. w = width of the step */
function steps(b, w, n = 0.085) {
  const p = ((b % 4) + 4) % 4, mv = (a) => e01(a + 0.08, a + 0.8, p), air = (a) => S(PI * Math.min(1, Math.max(0, (p - a - 0.08) / 0.72))), l = n + w * (mv(0) - mv(3)), r = -n + w * (mv(1) - mv(2));
  return { l, r, x: (l + r) / 2, upL: 0.045 * (air(0) + air(3)), upR: 0.045 * (air(1) + air(2)), k: p };
}
/** one turn on the spot with small steps: each foot stands while the body turns over it and is then set ahead. u = 0..1 */
function spin(u, n = 0.085) {
  const a = PI * 2 * e01(0, 1, u), st = PI / 2, foot = (sd, off) => { const f = ((a / st + off) % 1 + 1) % 1, on = f < 0.6 ? 0.47 - 0.94 * f / 0.6 : -0.47 + 0.94 * e01(0.6, 1, f), k = Math.min(1, u * 6, (1 - u) * 6), t = on * k; return [sd * n * C(t), -sd * n * S(t) + 0.02, t, f < 0.6 ? 0 : 0.04 * S(PI * (f - 0.6) / 0.4) * k]; };
  const l = foot(1, 0), r = foot(-1, 0.5); return { turn: a > PI ? a - PI * 2 : a, fL: [l[0], l[1]], fR: [r[0], r[1]], twL: l[2], twR: r[2], upL: l[3], upR: r[3] };
}

const F = {   // weight on one leg, hips and shoulders tilt against each other, soft wrists
  cheer: (t) => { const b = Math.abs(S(t * 6)), s = S(t * 6); return pose({ hip: [0.03 * s, 0.014 * b - 0.012], hips: [0, 0.08 * s, 0.07 * s], chest: [-0.09, -0.05 * s, -0.08 * s], head: [-0.16, 0.12 * s, 0.07 * s], L: [0.25 + 0.03 * s, 1.84 + 0.05 * b, 0.1], R: [-0.25 + 0.03 * s, 1.84 + 0.05 * b, 0.1], fL: [0.085, 0.05], fR: [-0.085, -0.03], heelL: 0.25 * up(-s), heelR: 0.25 * up(s), palm: 0.7, palmR: 0.7 }); },
  wave: (t) => { const s = S(t * 1.7); return pose({ hip: [-0.035 + 0.008 * s, -0.012], hips: [0, -0.06, 0.1], chest: [-0.05, 0.05, -0.13], head: [-0.05, 0.16 + 0.08 * s, 0.13], L: [0.4 + 0.075 * S(t * 8.5), 1.74 + 0.012 * C(t * 17), 0.2], palm: 1, fL: [0.075, 0.15], fR: [-0.075, -0.04], heelL: 0.2 }); },
  hip: (t) => { const s = S(t * 1.5); return pose({ hip: [-0.05 + 0.012 * s, -0.014], hips: [0, 0.1, 0.12 + 0.015 * s], chest: [-0.07, -0.12, -0.15], head: [-0.05, 0.14 * S(t * 0.8), 0.1], L: HIP, rest: 1, fL: [0.07, 0.17], fR: [-0.07, -0.05], heelL: 0.22 }); },
  /** shifts from one hip to the other, a hand on each, and looks round at the crowd */
  sway: (t) => { const k = C(t * 2.1), s = Math.sign(k) * Math.min(1, Math.abs(k) * 1.6); return pose({ hip: [-0.05 * s, -0.014], hips: [0, 0.08 * s, 0.11 * s], chest: [-0.07, -0.1 * s, -0.14 * s], head: [-0.06, -0.26 * s, 0.09 * s], L: HIP, R: HIPR, rest: 1, restR: 1, fL: [0.09, 0.05 + 0.08 * up(s)], fR: [-0.09, 0.05 + 0.08 * up(-s)], heelL: 0.25 * up(s), heelR: 0.25 * up(-s) }); },
  /** one hand sends the hair back over the shoulder */
  hair: (t) => { const k = e01(0.25, 0.75, t) - e01(1.0, 1.35, t), a = e01(0.8, 1.1, t) - e01(1.25, 1.8, t), o = e01(1, 1.5, t); return pose({ hip: [-0.045, -0.012], hips: [0, 0.06, 0.11], chest: [-0.06, 0.02, -0.13], head: [0.1 * k - 0.2 * a - 0.05, 0.3 * k - 0.42 * a + 0.08, 0.2 * k - 0.1 * a + 0.04], L: [0.2 + 0.3 * o, lp(lp(1.2, 1.6, e01(0, 0.5, t)), 1.5, o), lp(0.1, -0.02, k) - 0.06 * a], palm: 0.3, fL: [0.075, 0.15], fR: [-0.075, -0.04], heelL: 0.22 }); },
  /** both hands gather the hair, the head drops to one side and comes up again: the hair flies */
  toss: (t) => { const d = e01(0.35, 0.85, t) - e01(0.95, 1.25, t), a = e01(1, 1.28, t) - e01(1.45, 2.1, t), h = 1 - e01(1.05, 1.5, t); return pose({ hip: [0.04 * d, -0.02 - 0.02 * d], hips: [0.1 * d, 0, -0.05 * d], chest: [0.28 * d - 0.12 * a, 0.16 * d, -0.1 * d], head: [0.5 * d - 0.3 * a - 0.03, 0.15 * d - 0.16 * a, -0.34 * d + 0.12 * a], L: mixv([0.33, 1.3, 0.12], [0.16, 1.62 - 0.16 * d, -0.02 + 0.14 * d], h * e01(0, 0.4, t)), R: mixv([-0.33, 1.3, 0.12], [-0.13, 1.62 - 0.16 * d, -0.02 + 0.14 * d], h * e01(0, 0.4, t)), fL: [0.1, 0.1], fR: [-0.09, -0.03], heelL: 0.15 }); },
  /** step, touch, step, touch, arms swinging, a clap on the touch */
  dance: (t) => { const b = t * 2.15, q = steps(b, 0.17), d = S(b * PI / 2 - 0.5), c = Math.pow(Math.abs(C(b * PI / 2)), 6), bob = Math.abs(S(b * PI)); return pose({ hip: [q.x + 0.02 * d, -0.03 + 0.016 * bob], hips: [0, 0.12 * d, -0.06 * d], chest: [-0.04, -0.2 * d, 0.07 * d], head: [-0.06 + 0.04 * bob, 0.14 * d, -0.06 * d], L: mixv([0.4 + 0.07 * d, 1.18 + 0.22 * up(d), 0.24], [0.03, 1.56, 0.42], c), R: mixv([-0.4 + 0.07 * d, 1.18 + 0.22 * up(-d), 0.24], [-0.03, 1.56, 0.42], c), fL: [q.l, 0.04], fR: [q.r, 0.02], upL: q.upL, upR: q.upR, heelL: 0.2 * up(-d), heelR: 0.2 * up(d) }); },
  /** a turn on the spot, one arm up, and a wave out of it */
  spin: (t) => { const u = Math.min(1, t / 1.5), q = spin(u), w = e01(1.35, 1.8, t), m = S(PI * u); return pose({ hip: [-0.02 * w, -0.012 + 0.012 * m], hips: [0, 0, 0.07 * w], chest: [-0.07, 0.14 * m, -0.1 * w], head: [-0.07, 0.32 * S(PI * 2 * Math.min(1, u * 1.1)) + 0.1 * w, 0.1 * w], L: mixv([0.17, 1.86, 0.06], [0.38 + 0.07 * S(t * 8.5), 1.72, 0.2], w), palm: 0.5 + 0.5 * w, R: [-0.36 + 0.05 * w, 1.26 - 0.16 * w, 0.14], ...q, heelL: 0.3 * m, heelR: 0.3 * m }); },
  /** blows a kiss to the crowd */
  kiss: (t) => { const a = e01(0, 0.55, t), o = e01(1.05, 1.65, t), b = e01(2.5, 3, t); return pose({ hip: [-0.04 + 0.02 * o, -0.012], hips: [0, 0.05 * o, 0.1], chest: [-0.03 - 0.05 * o, 0.12 * o, -0.12], head: [0.05 * a - 0.14 * o, 0.04 + 0.1 * o, 0.07 + 0.07 * o], L: mixv(mixv([0.24, 1.25, 0.18], [0.06, 1.435, 0.215], a), [0.3, 1.45 - 0.25 * b, 0.47 - 0.25 * b], o), self: a * (1 - b), give: o, fL: [0.075, 0.13 + 0.03 * o], fR: [-0.075, -0.04], heelR: 0.18 * o }); },
  /** against the bike, arms folded, ankles crossed, sure of herself */
  lean: (t) => { const n = up(S(t * 1.7 - 0.6)) ** 4; return pose({ lean: 1, hip: [0, -0.035], hips: [-0.03, 0.14, 0.05], chest: [-0.03, -0.08, 0.02], head: [-0.05 + 0.09 * n, 0.22 * S(t * 0.9) - 0.05, -0.05], cross: 1, L: [-0.085, 1.265, 0.2], R: [0.075, 1.215, 0.235], fL: [-0.13, 0.27], fR: [-0.2, 0.12], twL: 0.15 }); },
  /** V for victory beside the face, a small bounce in the knees */
  vee: (t) => { const b = Math.abs(S(t * 3.2)), s = S(t * 1.6); return pose({ hip: [-0.045, -0.03 + 0.02 * b], hips: [0, 0.05, 0.11], chest: [-0.05, 0.04, -0.14], head: [-0.05, 0.08 * s, 0.17], L: [0.24 + 0.01 * s, 1.6 + 0.015 * b, 0.24], sign: 1, palm: 1, fL: [0.075, 0.16], fR: [-0.075, -0.04], heelL: 0.3 }); },
};
const M = {   // square stance, broad shoulders, short strong moves
  pump: (t) => { const k = up(S(t * 7.4)) ** 0.7, l = 1 - k; return pose({ hip: [0, -0.03 + 0.024 * k], hips: [0, 0.1, 0], chest: [-0.06 - 0.05 * k, 0.16, 0.03 * k], head: [-0.12 * k, -0.1, 0], L: [0.3, 1.14 + 0.05 * l, 0.2], R: [-0.27 - 0.03 * l, 1.5 + 0.4 * k, 0.16], fL: [0.19, 0.06], fR: [-0.19, -0.05] }); },
  flex: (t) => { const k = 0.5 + 0.5 * S(t * 3.4); return pose({ hip: [0, -0.024 + 0.006 * k], hips: [0, 0.12 * S(t * 0.9), 0], chest: [-0.13 - 0.03 * k, 0.12 * S(t * 0.9), 0], head: [-0.03, 0.22 * S(t * 0.9 + 0.5), 0], L: [0.35 - 0.045 * k, 1.7 - 0.03 * k, 0.05], R: [-0.35 + 0.045 * k, 1.7 - 0.03 * k, 0.05], fL: [0.2, 0.04], fR: [-0.2, -0.02] }); },
  stand: (t) => { const b = S(t * 1.8); return pose({ hip: [0, -0.012 + 0.003 * b], hips: [0, 0.05, 0], chest: [-0.08 - 0.012 * b, 0.04, 0], head: [-0.03 + 0.05 * up(S(t * 1.3)) ** 6, 0.16 * S(t * 0.7), 0], L: [0.26, 1.1, 0.05], rest: 1, fL: [0.2, 0.05], fR: [-0.17, -0.03] }); },
  point: (t) => { const k = up(S(t * 4.2)); return pose({ hip: [0, -0.02], hips: [0, -0.08, 0], chest: [-0.08, -0.1, -0.02], head: [-0.07, 0.16, 0], L: [0.34, 1.68 + 0.05 * k, 0.32 + 0.03 * k], fL: [0.2, 0.08], fR: [-0.17, -0.05] }); },
  /** arms folded against the bike, a nod */
  lean: (t) => { const n = up(S(t * 1.9 - 0.4)) ** 4; return pose({ lean: 1, hip: [0, -0.035], hips: [-0.02, 0.1, 0.05], chest: [-0.05, -0.06, 0.01], head: [-0.04 + 0.12 * n, 0.16 * S(t * 0.8), -0.02], cross: 1, L: [-0.11, 1.28, 0.22], R: [0.1, 1.225, 0.26], fL: [0.0, 0.24], fR: [-0.2, 0.1] }); },
  /** two fingers to the brow and away */
  salute: (t) => { const a = e01(0, 0.45, t), o = e01(0.95, 1.2, t), b = e01(1.7, 2.2, t); return pose({ hip: [0, -0.014], hips: [0, 0.06, 0], chest: [-0.09, 0.05, -0.02], head: [0.04 * a - 0.1 * o, 0.06, 0.05 * a], L: mixv(mixv([0.3, 1.1, 0.2], [0.2, 1.6, 0.14], a), [0.4, 1.66 - 0.4 * b, 0.4 - 0.2 * b], o), palm: 0.75, fL: [0.18, 0.05], fR: [-0.17, -0.03] }); },
  /** big claps over the head with the crowd */
  clapup: (t) => { const k = Math.abs(S(t * 5.2)), b = Math.abs(C(t * 5.2)); return pose({ hip: [0, -0.034 + 0.02 * b], hips: [0, 0, 0.02 * S(t * 2.6)], chest: [-0.1, 0, -0.02 * S(t * 2.6)], head: [-0.14, 0.14 * S(t * 1.3), 0], L: [0.03 + 0.24 * k, 1.9 - 0.08 * k, 0.14], R: [-0.03 - 0.24 * k, 1.9 - 0.08 * k, 0.14], palm: 0.8, palmR: 0.8, fL: [0.17, 0.05], fR: [-0.17, 0] }); },
  /** a wide two-step, elbows out */
  dance: (t) => { const b = t * 1.95, q = steps(b, 0.15, 0.13), d = S(b * PI / 2 - 0.5), bob = Math.abs(S(b * PI)); return pose({ hip: [q.x, -0.05 + 0.03 * bob], hips: [0, 0.1 * d, 0], chest: [0.02, -0.16 * d, 0.05 * d], head: [0.05 * bob - 0.04, 0.12 * d, 0], L: [0.33, 1.2 + 0.14 * up(d), 0.24 + 0.06 * d], R: [-0.33, 1.2 + 0.14 * up(-d), 0.24 - 0.06 * d], fL: [q.l, 0.04], fR: [q.r, 0.02], upL: q.upL, upR: q.upR }); },
};
/** second and third place applaud, then wait by their bikes */
const clap = (f) => (t) => { const k = Math.abs(S(t * 8.5)), w = f ? 0.07 : 0.17; return pose({ hip: [f ? -0.03 : 0, -0.014], hips: [0, 0, f ? 0.07 : 0], chest: [0.02, 0, f ? -0.09 : 0], head: [0, 0.1 * S(t * 0.9), f ? 0.07 : 0], L: [0.028 + 0.1 * k, 1.27, 0.31], R: [-0.028 - 0.1 * k, 1.27, 0.31], fL: [w, f ? 0.12 : 0.04], fR: [-w, -0.03] }); };
/** whole celebrations: [seconds, gesture] one after the other; after the last it goes on from the second */
const PLAN = {
  f: [[[1.9, F.cheer], [2.3, F.wave], [2.6, F.hip], [2.4, F.hair]], [[3.72, F.dance], [2.7, F.spin], [2.6, F.hip], [2.4, F.wave]], [[1.5, F.cheer], [3.0, F.kiss], [2.4, F.vee], [2.6, F.hip]], [[2.6, F.toss], [3.0, F.sway], [2.3, F.wave], [2.4, F.hair]],
    [[2.7, F.spin], [3.0, F.kiss], [2.4, F.hair], [2.8, F.sway]], [[1.3, F.cheer], [3.6, F.lean], [2.4, F.vee], [2.4, F.hair]]],
  m: [[[1.9, M.pump], [2.5, M.flex], [2.2, M.stand], [1.9, M.point]], [[2.4, M.clapup], [2.2, M.salute], [2.2, M.stand], [1.9, M.point]], [[1.5, M.pump], [3.6, M.lean], [2.2, M.salute], [2.4, M.flex]], [[4.1, M.dance], [2.5, M.flex], [1.9, M.point], [2.2, M.stand]], [[1.9, M.pump], [2.4, M.clapup], [3.4, M.lean], [2, M.point]]],
  f2: [[[2.8, clap(1)], [2.8, F.hip]]], m2: [[[2.8, clap(0)], [2.8, M.stand]]],
};
export const ROUTINES = { f: PLAN.f.length, m: PLAN.m.length };
/** single gestures by name, for the bench */
export const GESTURES = { f: F, m: M };
/** the gesture at t seconds, one flowing into the next. pick: which celebration. The opening is only shown once. */
export function gesture(kind, t, pick = 0) {
  const one = kind.split(':'); if (one[1]) return (one[0] === 'm' ? M : F)[one[1]](t);
  const l = PLAN[kind][pick % PLAN[kind].length]; let i = 0, a = t, last = null; while (a > l[i][0]) { a -= l[i][0]; last = l[i]; i++; if (i === l.length) i = 1; }
  const now = l[i][1](a); if (!last || a > 0.5) return now; const was = last[1](last[0] + a), k = a / 0.5, e = k * k * (3 - 2 * k); return now.map((v, j) => was[j] + (v - was[j]) * e);
}
/** in the menu, without a bike to hold */
export const idle = (f, t) => { const s = S(t * 0.8), b = S(t * 2.1); return f ? pose({ hip: [-0.04 + 0.006 * s, -0.013 + 0.002 * b], hips: [0, 0.03, 0.09 + 0.01 * s], chest: [-0.04 + 0.012 * b, -0.06, -0.11], head: [-0.03 + 0.02 * S(t * 0.9), 0.12 * S(t * 0.37), 0.06], R: HIPR, restR: 1, L: [0.25, 0.87, 0.07], fL: [0.13, 0.1], fR: [-0.1, -0.02], twL: 0.12 })
  : pose({ hip: [-0.01 + 0.006 * s, -0.012 + 0.002 * b], hips: [0, 0.02, 0.02], chest: [-0.05 + 0.012 * b, -0.04, -0.02], head: [-0.03 + 0.02 * S(t * 0.9), 0.12 * S(t * 0.37), 0.02], L: [0.29, 0.85, 0.08], R: [-0.29, 0.85, 0.05], fL: [0.16, 0.06], fR: [-0.15, -0.02] }); };
